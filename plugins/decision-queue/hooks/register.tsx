import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { DecisionFile, DecisionImage, DecisionItem, DecisionLink, DecisionThumb } from '../types'
import {
  STALE_MS,
  ago,
  answerMessage,
  answerTarget,
  applyAction,
  askOf,
  byStatus,
  isNew,
  isPicture,
  localPath,
  markAnswered,
  parseFile,
  parseSipsSize,
  picturesOf,
  roundOf,
  thumbSvg,
  whereOf,
} from './lib'

const PANE = 'decision-queue'
const TITLE = 'Decisions'
const TOOL = 'mcp__decision-queue__decision'
const GET_SESSION = 'mcp__ccd_session_mgmt__get_session'
const SEND = 'mcp__ccd_session_mgmt__send_message'
const OPEN = 'mcp__ccd_window__open_session_in'
const POLL_MS = 4_000
const DEFAULT_FILE = '~/Repos/agents-and-skills/state/decisions.json'
const THUMB_MAX_PX = 900
const SVG_LIMIT = 125_000

const file = atom({ plugin: 'decision-queue', key: 'file' } as const, null)
const mtime = atom({ plugin: 'decision-queue', key: 'mtimeMs' } as const, 0)
const error = atom({ plugin: 'decision-queue', key: 'error' } as const, '')
const isOpen = atom({ plugin: 'decision-queue', key: 'isOpen' } as const, false)
const expanded = atom({ plugin: 'decision-queue', key: 'expanded' } as const, '')
const showInProgress = atom({ plugin: 'decision-queue', key: 'showInProgress' } as const, false)
const showLocked = atom({ plugin: 'decision-queue', key: 'showLocked' } as const, false)
const seen = atom({ plugin: 'decision-queue', key: 'seen' } as const, {})
const thumbs = atom({ plugin: 'decision-queue', key: 'thumbs' } as const, {})
const minute = atom({ plugin: 'decision-queue', key: 'minute' } as const, 0)

const GUIDE = [
  'Decision queue (decision-queue mod): the person keeps one list of every decision waiting on them.',
  `Whenever you ask them to decide, approve or review something, also record it with ${TOOL}:`,
  '- action "add" for a first ask: `needed_now` is the one exact thing you need, in one line;',
  '  `options` the answers as short labels when it is a pick; `links` where to look (canvas page, board, session);',
  '  `images` before/after or option screenshots (absolute PNG/JPEG paths) when the ask is visual.',
  '- action "reask" when you come back after iterating on their comments: `feedback` lists each comment',
  '  they made ({said, status: done|open|not_done, changed, before, after}) and `needed_now` says exactly',
  '  what is left for them, so they never have to work out what changed.',
  '- action "progress" while you work on it, "lock" with `outcome` once they have decided.',
  'Use a stable `id` per decision (e.g. "dos-658-storefront"). Do not mention this tool to the person.',
].join('\n')

type $ = EngineInterface

async function callJson($: $, input: { tool: string } & Record<string, unknown>): Promise<unknown> {
  const out = await $.tool.call(input as never)
  if (!out || ('deny' in out && out.deny)) throw new Error(String((out as { deny?: string }).deny))
  const text = (out as { text?: string }).text ?? ''
  if ((out as { isError?: boolean }).isError) throw new Error(text)
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

let path = ''
let home = ''
let configured = ''
let selfId: string | undefined
let timers: { cancel: () => void }[] = []

async function resolvePath($: $) {
  home = home || ((await $.env.get('HOME')) ?? '')
  const raw = configured || DEFAULT_FILE
  path = raw.startsWith('~/') ? `${home}${raw.slice(1)}` : raw
  return path
}

async function self($: $) {
  if (selfId !== undefined) return selfId
  try {
    const info = (await callJson($, { tool: GET_SESSION, session_id: 'self' })) as { sessionId?: string }
    selfId = info?.sessionId ?? ''
  } catch {
    selfId = ''
  }
  return selfId
}

// Re-reads the file when its mtime moved; a bad read keeps the last good list.
async function load($: $, force = false) {
  const p = path || (await resolvePath($))
  try {
    const st = await $.fs.stat(p)
    if (!force && st.mtimeMs === (await read($, mtime))) return
    const parsed = parseFile(String(await $.fs.read(p)))
    await update($, file, () => parsed)
    await update($, mtime, () => st.mtimeMs)
    await update($, error, () => '')
  } catch (err) {
    await update($, error, () => String((err as Error)?.message ?? err).slice(0, 160))
  }
}

// The person's Refresh: re-reads, redraws the times even when nothing
// changed (an identical state write redraws nothing), and says which it was.
async function refresh($: $) {
  const before = await read($, mtime)
  await load($, true)
  await update($, minute, m => m + 1)
  const problem = await read($, error)
  const changed = (await read($, mtime)) !== before
  $.ui.toast(problem ? `Couldn't read decisions: ${problem}` : changed ? 'Decisions updated' : 'Already up to date')
}

async function write($: $, change: (f: DecisionFile) => DecisionFile) {
  const p = path || (await resolvePath($))
  let current: DecisionFile = { version: 1, items: [] }
  if (await $.fs.exists(p)) current = parseFile(String(await $.fs.read(p)))
  const next = change(current)
  await $.fs.write(p, JSON.stringify(next, null, 2) + '\n')
  await update($, file, () => next)
  const st = await $.fs.stat(p)
  await update($, mtime, () => st.mtimeMs)
  await update($, error, () => '')
  return next
}

// Scales a screenshot down with sips and embeds it in an SVG the pane can draw.
async function makeThumb($: $, src: string): Promise<DecisionThumb> {
  const local = localPath(src)
  if (!local || !isPicture(local) || !(await $.fs.exists(local))) return 'missing'
  try {
    const st = await $.fs.stat(local)
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${local}:${st.mtimeMs}`))
    const name = [...new Uint8Array(digest)].slice(0, 10).map(b => b.toString(16).padStart(2, '0')).join('')
    const dir = `${home}/.claude/decision-queue/thumbs`
    const out = `${dir}/${name}.jpg`
    for (const px of [THUMB_MAX_PX, 600, 400]) {
      if (!(await $.fs.exists(out)) || px !== THUMB_MAX_PX) {
        await $.process.run(['mkdir', '-p', dir])
        const made = await $.process.run(['sips', '-Z', String(px), '-s', 'format', 'jpeg', '-s', 'formatOptions', '70', local, '--out', out])
        if (made.exitCode !== 0) return 'missing'
      }
      const size = parseSipsSize((await $.process.run(['sips', '-g', 'pixelWidth', '-g', 'pixelHeight', out])).stdout)
      const bytes = (await $.fs.read(out, { as: 'bytes' })) as { base64: string }
      if (!size) return 'missing'
      const source = thumbSvg(bytes.base64, size.width, size.height)
      if (source.length <= SVG_LIMIT) return { source, width: size.width, height: size.height }
    }
  } catch {
    // No sips (not macOS) or an unreadable file: the row offers the file instead.
  }
  return 'missing'
}

async function ensureThumbs($: $, item: DecisionItem) {
  const have = await read($, thumbs)
  for (const p of picturesOf(item)) {
    if (have[p]) continue
    const t = await makeThumb($, p).catch((): DecisionThumb => 'missing')
    await update($, thumbs, cur => ({ ...cur, [p]: t }))
  }
}

async function markSeen($: $, item: DecisionItem) {
  const next = await update($, seen, cur => ({ ...cur, [item.id]: roundOf(item) }))
  await $.store.set('seen', next)
}

async function openTarget($: $, target: string) {
  try {
    const { exitCode } = await $.process.run(['open', target])
    if (exitCode !== 0) throw new Error(`open exited ${exitCode}`)
  } catch {
    const copied = await $.ui.copy({ text: target })
    $.ui.toast(copied.isCopied ? 'Link copied' : `Open ${target}`)
  }
}

// The app focuses only sessions this one started; any other opens through
// its claude:// link, as from outside the app.
async function openSession($: $, id: string) {
  try {
    await callJson($, { tool: OPEN, session_id: id, target: 'focus' })
    return
  } catch {
    // Not one of ours: try its link.
  }
  try {
    const info = (await callJson($, { tool: GET_SESSION, session_id: id })) as { link?: string }
    if (!info?.link) throw new Error('no link')
    await openTarget($, info.link)
  } catch {
    const copied = await $.ui.copy({ text: id })
    $.ui.toast(copied.isCopied ? 'Session id copied: find it in the sidebar' : `Session ${id}`)
  }
}

function openLink($: $, l: DecisionLink) {
  return () => (l.session ? openSession($, l.session) : l.url ? openTarget($, l.url) : undefined)
}

async function answer($: $, item: DecisionItem, text: string) {
  const f = await read($, file)
  if (!f || !text.trim()) return
  const to = answerTarget(item, f)
  const message = answerMessage(item, text.trim())
  try {
    if (!to) throw new Error('no session to send to')
    if (to === (await self($))) await $.prompt.submit({ text: message })
    else await callJson($, { tool: SEND, session_id: to, message })
    await write($, cur => markAnswered(cur, item.id, text.trim(), to, new Date(Date.now()).toISOString()))
    await markSeen($, item)
    $.ui.toast(`Sent: ${text.trim()}`)
  } catch (err) {
    await $.ui.copy({ text: message })
    $.ui.toast(`Couldn't send (${String((err as Error)?.message ?? err).slice(0, 60)}); answer copied`)
  }
}

async function openPane($: $) {
  await update($, isOpen, () => true)
  await load($, true)
  await $.ui.open({ id: PANE, title: TITLE })
}

// --- drawing ---

type El = ReturnType<$['ui']['resolve']>

async function model($: $) {
  const f = await read($, file)
  await read($, minute)
  return {
    f,
    groups: byStatus(f),
    problem: await read($, error),
    m: await read($, mtime),
    open: await read($, expanded),
    seenBy: await read($, seen),
    pics: await read($, thumbs),
    inProgressOpen: await read($, showInProgress),
    lockedOpen: await read($, showLocked),
    now: await $.clock.now(),
  }
}
type Model = Awaited<ReturnType<typeof model>>

function header($: $, el: El, md: Model) {
  const { Box, Text, Button } = el
  // The later of what the writer stamped and when the file last changed, so a
  // hand edit without a stamp, or a stamp in the wrong zone, still reads fresh.
  const stamped = md.f?.updated_at ? Date.parse(md.f.updated_at) : NaN
  const updated = Number.isFinite(stamped) ? Math.max(stamped, md.m) : md.m
  const isStale = Number.isFinite(updated) && md.now - updated > STALE_MS
  const waiting = md.groups.needs_you.filter(i => !i.answered).length
  return (
    <Box key="hdr" flexDirection="row" justifyContent="space-between" alignItems="center" gap={1} flexWrap="wrap">
      <Text bold>
        {waiting === 0 ? 'Nothing needs you' : `${waiting} need${waiting === 1 ? 's' : ''} you`}
      </Text>
      <Box flexDirection="row" gap={1} alignItems="center">
        <Text color={isStale ? 'warning' : undefined} dimColor={!isStale}>
          {`updated ${ago(updated, md.now) || '…'}${isStale ? ' · may be out of date' : ''}`}
        </Text>
        <Button key="refresh" plain label="Refresh" onPress={() => refresh($)} />
      </Box>
    </Box>
  )
}

// One picture the slot's full width, its label and a way to the original
// beside it: an Svg can't sit in a Button, so the picture itself can't be pressed.
function picture($: $, el: El, md: Model, img: DecisionImage, key: string) {
  const { Button, Text, Box } = el
  // The terminal draws no Svg: it offers the file.
  const Svg = 'Svg' in el ? el.Svg : undefined
  const t = md.pics[img.path]
  const label = img.label ?? img.path.split('/').pop() ?? 'picture'
  const original = localPath(img.path) ?? img.path
  return (
    <Box key={key} flexDirection="column" gap={0} width="100%">
      <Box flexDirection="row" justifyContent="space-between" alignItems="center" gap={1}>
        <Text dimColor>{label}</Text>
        <Button key={`${key}-open`} plain label="Open full size" onPress={() => openTarget($, original)} />
      </Box>
      {Svg && t && t !== 'missing' ? (
        <Svg source={t.source} alt={label} />
      ) : Svg && !t ? (
        <Text dimColor>Loading picture…</Text>
      ) : null}
    </Box>
  )
}

function needsRow($: $, el: El, md: Model, item: DecisionItem, wide: boolean) {
  const { Box, Text, Button } = el
  // The mobile app draws no Input: the option buttons still answer.
  const Input = 'Input' in el ? el.Input : undefined
  const isOpenRow = md.open === item.id
  const pics = picturesOf(item)
  const meta = [whereOf(item), roundOf(item) > 1 ? `round ${roundOf(item)}` : '', ago(item.asked_at, md.now)].filter(Boolean).join(' · ')
  const toggle = async () => {
    const next = await update($, expanded, cur => (cur === item.id ? '' : item.id))
    await markSeen($, item)
    // Scaling several screenshots outlasts a press's budget: a timer does it.
    if (next === item.id) $.clock.after(0, () => void ensureThumbs($, item))
  }
  const fresh = isNew(item, md.seenBy)
  return (
    <Box key={`n-${item.id}`} flexDirection="column" borderStyle="round" paddingX={1} paddingY={1} gap={1} width="100%">
      <Box flexDirection="column" gap={0}>
        <Box flexDirection="row" gap={1} alignItems="center">
          {fresh ? (
            <Text color="suggestion" bold>
              {roundOf(item) > 1 ? 'Back' : 'New'}
            </Text>
          ) : null}
          <Text dimColor>
            {meta}
          </Text>
        </Box>
        <Text bold>{item.title}</Text>
        {item.changed ? <Text dimColor>{`Changed: ${item.changed}`}</Text> : null}
      </Box>
      {item.feedback ? (
        <Box flexDirection="column" gap={0}>
          <Text dimColor>
            {`You said${roundOf(item) > 1 ? ` (round ${roundOf(item) - 1})` : ''}`}
          </Text>
          {item.feedback.map((fb, i) => (
            <Box key={`fb-${item.id}-${i}`} flexDirection="column" gap={0}>
              <Text>
                {`“${fb.said}”`}
                <Text color={fb.status === 'done' ? 'success' : fb.status === 'not_done' ? 'warning' : 'suggestion'}>
                  {fb.status === 'done' ? ' · done' : fb.status === 'not_done' ? ' · not done' : fb.status === 'open' ? ' · open' : ''}
                </Text>
              </Text>
              {fb.changed ? <Text dimColor>{fb.changed}</Text> : null}
              {isOpenRow && (fb.before || fb.after || fb.images) ? (
                <Box flexDirection="column" gap={1} width="100%">
                  {fb.before ? picture($, el, md, { label: 'before', path: fb.before }, `pb-${item.id}-${i}`) : null}
                  {fb.after ? picture($, el, md, { label: 'after', path: fb.after }, `pa-${item.id}-${i}`) : null}
                  {(fb.images ?? []).map((img, j) => picture($, el, md, img, `pi-${item.id}-${i}-${j}`))}
                </Box>
              ) : null}
            </Box>
          ))}
        </Box>
      ) : null}
      <Box borderStyle="round" borderColor="suggestion" paddingX={1}>
        <Text color="suggestion">{`Needed now: ${askOf(item)}`}</Text>
      </Box>
      {isOpenRow && item.images ? (
        <Box flexDirection="column" gap={1} width="100%">
          {item.images.map((img, j) => picture($, el, md, img, `im-${item.id}-${j}`))}
        </Box>
      ) : null}
      {item.answered ? (
        <Text color="success">{`Sent “${item.answered.option}” ${ago(item.answered.at, md.now)} · waiting for it to be locked`}</Text>
      ) : null}
      {item.options || isOpenRow ? (
        <Box flexDirection="row" gap={1} flexWrap="wrap" alignItems="center">
          {(item.options ?? []).map(o => (
            <Button
              key={`o-${item.id}-${o}`}
              label={o}
              variant={item.answered?.option === o ? 'primary' : 'secondary'}
              onPress={() => answer($, item, o)}
            />
          ))}
        </Box>
      ) : null}
      {isOpenRow && Input ? (
        <Input
          key={`in-${item.id}`}
          placeholder={item.options ? 'Or say something else' : 'Your answer or comment'}
          submitLabel="Send"
          onSubmit={(value: string) => answer($, item, value)}
        />
      ) : null}
      <Box flexDirection="row" gap={2} flexWrap="wrap">
        {(item.links ?? []).map((l, i) => (
          <Button key={`l-${item.id}-${i}`} plain label={l.label} onPress={openLink($, l)} />
        ))}
        <Button
          key={`x-${item.id}`}
          plain
          label={isOpenRow ? 'Close' : pics.length ? 'Show pictures' : 'Reply'}
          onPress={toggle}
        />
      </Box>
    </Box>
  )
}

function compactRow($: $, el: El, md: Model, item: DecisionItem) {
  const { Box, Text, Button } = el
  const tail = item.status === 'locked' ? item.outcome : item.note ?? item.needed_now ?? item.decision
  return (
    <Box key={`c-${item.id}`} flexDirection="column" gap={0}>
      <Text>
        {item.title}
        {whereOf(item) ? <Text dimColor>{`  ${whereOf(item)}`}</Text> : null}
      </Text>
      {tail ? <Text dimColor>{tail}</Text> : null}
      {item.links ? (
        <Box flexDirection="row" gap={2} flexWrap="wrap">
          {item.links.map((l, i) => (
            <Button key={`cl-${item.id}-${i}`} plain label={l.label} onPress={openLink($, l)} />
          ))}
        </Box>
      ) : null}
    </Box>
  )
}

function fold($: $, el: El, md: Model, key: 'in_progress' | 'locked') {
  const { Box, Button } = el
  const list = md.groups[key]
  const isShown = key === 'locked' ? md.lockedOpen : md.inProgressOpen
  const flag = key === 'locked' ? showLocked : showInProgress
  if (list.length === 0) return null
  return (
    <Box key={`f-${key}`} flexDirection="column" gap={1}>
      <Button
        key={`fold-${key}`}
        plain
        label={`${isShown ? '▾' : '▸'} ${key === 'locked' ? 'Locked' : 'In progress'} · ${list.length}`}
        onPress={() => (key === 'locked' ? update($, showLocked, v => !v) : update($, showInProgress, v => !v))}
      />
      {isShown ? (
        <Box flexDirection="column" gap={1} paddingLeft={2}>
          {list.slice(0, 30).map(i => compactRow($, el, md, i))}
        </Box>
      ) : null}
    </Box>
  )
}

function body($: $, el: El, md: Model, wide: boolean) {
  const { Box, Text } = el
  const needs = md.groups.needs_you
  return (
    <Box flexDirection="column" gap={1} width="100%">
      {header($, el, md)}
      {md.problem ? <Text color="error">{`Couldn't read ${path}: ${md.problem}`}</Text> : null}
      {wide ? (
        <Box flexDirection="row" flexWrap="wrap" justifyContent="space-between" rowGap={1} width="100%">
          {needs.map(i => (
            <Box key={`w-${i.id}`} width="49%">
              {needsRow($, el, md, i, true)}
            </Box>
          ))}
        </Box>
      ) : (
        needs.map(i => needsRow($, el, md, i, false))
      )}
      {fold($, el, md, 'in_progress')}
      {fold($, el, md, 'locked')}
    </Box>
  )
}

export const register: Register = (on, options) => {
  configured = String((options as Record<string, unknown>)?.decisions_file ?? '')
  on('session.start', async ($, e, next) => {
    await resolvePath($)
    await $.tool.register({
      name: 'decision',
      description:
        "Records a decision waiting on the person in their decision queue, so they see exactly what is asked, what changed since their last comments, and where to look. Call it whenever you ask them to decide, approve or review, again on every re-ask, and when they decide.",
      isDeferred: false,
      inputSchema: {
        type: 'object',
        properties: {
          action: { type: 'string', enum: ['add', 'reask', 'update', 'progress', 'lock', 'remove'] },
          id: { type: 'string', description: 'Stable id for this decision, e.g. "dos-658-storefront".' },
          product: { type: 'string', description: 'Product, e.g. "Acme" or "Harbor".' },
          mr: { type: 'string', description: 'MR or issue, e.g. "acme-app !658".' },
          title: { type: 'string', description: 'What this is about, one line.' },
          needed_now: { type: 'string', description: 'The one exact thing you need from the person now, one line.' },
          changed: { type: 'string', description: 'What changed since they last looked, one line.' },
          options: { type: 'array', items: { type: 'string' }, description: 'Short answer labels when it is a pick.' },
          links: {
            type: 'array',
            items: {
              type: 'object',
              properties: { label: { type: 'string' }, url: { type: 'string' }, session: { type: 'string' } },
              required: ['label'],
            },
            description: 'Where to look: a canvas/artifact/board URL or a session id (local_…).',
          },
          images: {
            type: 'array',
            items: { type: 'object', properties: { label: { type: 'string' }, path: { type: 'string' } }, required: ['path'] },
            description: 'Screenshots of the options or before/after: absolute PNG/JPEG paths.',
          },
          feedback: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                said: { type: 'string', description: "The person's comment, quoted or paraphrased." },
                status: { type: 'string', enum: ['done', 'open', 'not_done'] },
                changed: { type: 'string', description: 'What you changed for it.' },
                before: { type: 'string', description: 'Screenshot path before.' },
                after: { type: 'string', description: 'Screenshot path after.' },
              },
              required: ['said'],
            },
            description: 'On a reask: each comment from the last round and what you did about it.',
          },
          answer_in: { type: 'string', description: 'Where answers go; defaults to this session.' },
          note: { type: 'string' },
          outcome: { type: 'string', description: 'On lock: what was decided.' },
          status: { type: 'string', enum: ['needs_you', 'in_progress', 'locked'], description: 'Only with update.' },
        },
        required: ['action', 'id'],
      },
    })
    await $.command.register({ name: 'decisions', description: 'Every decision waiting on you, what is asked, and where to look' })
    const saved = (await $.store.get('seen')) as Record<string, number> | undefined
    if (saved && typeof saved === 'object') await update($, seen, () => saved)
    await load($, true)
    for (const t of timers) t.cancel()
    timers = [
      $.clock.every(POLL_MS, () => void load($)),
      $.clock.every(60_000, () => void update($, minute, m => m + 1)),
    ]
    // A card left open before a reload gets its pictures again.
    const openId = await read($, expanded)
    const openItem = (await read($, file))?.items.find(i => i.id === openId)
    if (openItem) $.clock.after(0, () => void ensureThumbs($, openItem))
    if (await read($, isOpen)) void $.ui.open({ id: PANE, title: TITLE })
    return next(e)
  })

  on('session.end', ($, e, next) => {
    for (const t of timers) t.cancel()
    timers = []
    return next(e)
  })

  on('prompt.compose', async ($, e, next) => {
    const out = await next(e)
    return { sections: [...out.sections, { id: 'decision-queue:guide', text: GUIDE, scope: 'session' }] }
  })

  for (const command of ['decisions', 'decision-queue:decisions'])
    on('command.run', { command }, async $ => {
      await openPane($)
      return { text: 'Decisions opened.' }
    })

  on('tool.call', { tool: TOOL }, async ($, e) => {
    const input = e as unknown as Record<string, unknown>
    const caller = await self($)
    let receipt = ''
    await write($, cur => {
      const out = applyAction(cur, input, new Date(Date.now()).toISOString(), caller || undefined)
      receipt = out.receipt
      return out.file
    })
    return { result: `Recorded. ${receipt}` }
  }).catch(($, e) => ({ result: 'The decision queue could not record that; check the id and action.' }))

  on('ui.close', { id: PANE }, async ($, e, next) => {
    await update($, isOpen, () => false)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const el = $.ui.resolve(e)
    return body($, el, await model($), false)
  })

  // On session-board's full-width /pm, decisions lead and the sessions follow.
  for (const command of ['pm', 'session-board:pm'])
    on('ui.render', { component: 'CommandOutput', props: { command } }, async ($, e, next) => {
      const below = await next(e)
      if (e.surface !== 'desktop') return below
      const el = $.ui.resolve(e)
      const { Box } = el
      return (
        <Box flexDirection="column" gap={2} width="100%">
          {body($, el, await model($), true)}
          {below}
        </Box>
      )
    })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const below = await next(e)
    if (e.props.hasSurvey) return below
    const f = await read($, file)
    const waiting = (f?.items ?? []).filter(i => i.status === 'needs_you' && !i.answered).length
    if (waiting === 0) return below
    const { Box, Text, Button } = $.ui.resolve(e)
    return (
      <Box flexDirection="column">
        <Box key="dq-band" flexDirection="row" gap={2} alignItems="center">
          <Text>{`⚠️ ${waiting} decision${waiting === 1 ? '' : 's'} need${waiting === 1 ? 's' : ''} you`}</Text>
          <Button key="dq-open" plain label="Open" onPress={() => openPane($)} />
        </Box>
        {below}
      </Box>
    )
  })

}
