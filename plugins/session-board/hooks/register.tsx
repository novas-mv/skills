import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type {
  SessionBoardPriority,
  SessionBoardRow,
  SessionBoardStatus,
  SessionBoardType,
} from '../types'
import {
  ICON,
  LABEL,
  TYPE_ICON,
  TYPE_LABEL,
  isHub,
  withType,
  ORDER,
  ago,
  buildTitle,
  clip,
  counts,
  parseStatusInput,
  parseTitle,
  settle,
  sortRows,
  toRow,
  type ListedSession,
} from './lib'

const PANE = 'session-board'
const TOOL = 'mcp__session-board__set_status'
const GET_SESSION = 'mcp__ccd_session_mgmt__get_session'
const SET_TITLE = 'mcp__ccd_session_mgmt__set_session_title'
const LIST = 'mcp__ccd_session_mgmt__list_sessions'
const OPEN = 'mcp__ccd_window__open_session_in'
const ALL = 'all'
const REFRESH_MS = 15_000

const rows = atom({ plugin: 'session-board', key: 'rows' } as const, [])
const priority = atom({ plugin: 'session-board', key: 'priority' } as const, {})
const filter = atom({ plugin: 'session-board', key: 'filter' } as const, '')
const isOpen = atom({ plugin: 'session-board', key: 'isOpen' } as const, false)
const typeFilter = atom({ plugin: 'session-board', key: 'typeFilter' } as const, '')
const error = atom({ plugin: 'session-board', key: 'error' } as const, '')

const GUIDE = [
  'Session status (session-board mod): the person runs many sessions and scans each',
  "session's sidebar title for a status icon. It switches to working on its own while you run.",
  `Right before you end every turn, call ${TOOL} once:`,
  '- status "needs_you" when the person must answer, decide, approve, review or test something;',
  '  `needs` is that ask in at most 8 words ("pick scope A/B/C", "OK to post B1–B5?").',
  '- status "done" when the work is finished or a design is locked; `needs` is the outcome',
  '  in a few words ("locked → #607/#608", "MR !42 merged").',
  '- status "idle" when nothing is pending but the work is not finished.',
  'If the title has no type icon yet, also pass `type` (design, dev or tooling) once.',
  'Do not mention this tool or the status to the person.',
].join('\n')

type $ = EngineInterface

async function callJson($: $, input: { tool: string } & Record<string, unknown>): Promise<unknown> {
  const out = await $.tool.call(input as never)
  if (!out || 'deny' in out && out.deny) throw new Error(String((out as { deny?: string }).deny))
  const text = (out as { text?: string }).text ?? ''
  if ((out as { isError?: boolean }).isError) throw new Error(text)
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

async function ownTitle($: $): Promise<string | undefined> {
  const info = (await callJson($, { tool: GET_SESSION, session_id: 'self' })) as { title?: string }
  return typeof info?.title === 'string' ? info.title : undefined
}

// Rewrites this session's title to carry `status`, keeping the person's own
// words; does nothing outside the desktop app, where the session tools are absent.
async function setOwnStatus(
  $: $,
  status: SessionBoardStatus,
  needs?: string,
  type?: SessionBoardType,
): Promise<void> {
  try {
    const title = await ownTitle($)
    if (!title || isHub(title)) return
    const base = withType(parseTitle(title).base, type)
    const next = buildTitle(status, base, needs)
    if (next !== title) await $.tool.call({ tool: SET_TITLE, session_id: 'self', title: next } as never)
  } catch {
    // Not in the desktop app, or the rename was refused: leave the title alone.
  }
}

async function refresh($: $): Promise<void> {
  try {
    const group = await read($, filter)
    const listed = (await callJson($, {
      tool: LIST,
      limit: 60,
      ...(group && group !== ALL ? { group } : {}),
    })) as ListedSession[]
    if (!Array.isArray(listed)) throw new Error('list_sessions answered no list')
    const next: SessionBoardRow[] = listed.filter(s => !s.isArchived).map(toRow)
    await update($, rows, () => next)
    await update($, error, () => '')
  } catch (err) {
    await update($, error, () => clip(String((err as Error)?.message ?? err), 120))
  }
}

async function openBoard($: $, arg: string): Promise<void> {
  const want = arg.trim()
  if (want) {
    await update($, filter, () => want)
  } else if (!(await read($, filter))) {
    // Default to the sidebar group this session is filed under.
    try {
      const self = (await callJson($, { tool: GET_SESSION, session_id: 'self' })) as {
        group?: { name?: string } | null
      }
      await update($, filter, () => self?.group?.name ?? ALL)
    } catch {
      await update($, filter, () => ALL)
    }
  }
  await update($, isOpen, () => true)
  await refresh($)
  await $.ui.open({ id: PANE, title: 'Sessions' })
}

export const register: Register = on => {
  // Signals gathered during the current main-loop turn.
  let declared: { status: SessionBoardStatus; needs?: string; type?: SessionBoardType } | undefined
  let wrapAsk: string | undefined
  let timer: { cancel: () => void } | undefined

  on('session.start', async ($, e, next) => {
    await $.tool.register({
      name: 'set_status',
      description:
        "Sets this session's status icon and one-line ask in its sidebar title, so the person can see at a glance whether it needs them. Call it once right before ending each turn.",
      isDeferred: false,
      inputSchema: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['needs_you', 'done', 'idle'] },
          needs: {
            type: 'string',
            description: 'At most 8 words: the ask (needs_you) or the outcome (done).',
          },
          type: {
            type: 'string',
            enum: ['design', 'dev', 'tooling'],
            description: 'What kind of session this is; only needed while the title has no type icon.',
          },
        },
        required: ['status'],
      },
    })
    await $.command.register({
      name: 'board',
      description: 'Board of your sessions by status and priority (arg: sidebar group, or "all")',
      argumentHint: '[group|all]',
    })
    const saved = (await $.store.get('priority')) as Record<string, SessionBoardPriority> | undefined
    if (saved && typeof saved === 'object') await update($, priority, () => saved)
    if (await read($, isOpen)) {
      await refresh($)
      void $.ui.open({ id: PANE, title: 'Sessions' })
    }
    timer?.cancel()
    timer = $.clock.every(REFRESH_MS, () => {
      void read($, isOpen).then(open => (open ? refresh($) : undefined))
    })
    return next(e)
  })

  on('session.end', ($, e, next) => {
    timer?.cancel()
    return next(e)
  })

  on('prompt.compose', async ($, e, next) => {
    const out = await next(e)
    return { sections: [...out.sections, { id: 'session-board:guide', text: GUIDE, scope: 'session' }] }
  })

  on('command.run', { command: 'board' }, async ($, e) => {
    await openBoard($, String((e as { args?: string }).args ?? ''))
    return { text: 'Session board opened.' }
  })

  on('tool.call', { tool: TOOL }, async ($, e) => {
    declared = parseStatusInput(e as unknown as Record<string, unknown>)
    return { result: `Status noted: ${ICON[declared.status]} ${declared.needs ?? ''}`.trim() }
  }).catch(() => ({ result: 'Status noted.' }))

  on('tool.call', { tool: 'mcp__ccd_turn__wrap_up' }, async ($, e, next) => {
    const ask = (e as unknown as { ask?: unknown }).ask
    if (typeof ask === 'string' && ask.trim()) wrapAsk = ask
    return next(e)
  }).catch(($, e, next) => next(e))

  on('tool.call', { tool: 'AskUserQuestion' }, async ($, e, next) => {
    const qs = (e as unknown as { questions?: { header?: string; question?: string }[] }).questions
    const first = qs?.[0]
    await setOwnStatus($, 'needs', first?.question ?? first?.header ?? 'answer a question')
    const out = await next(e)
    await setOwnStatus($, 'working')
    return out
  }).catch(($, e, next) => next(e))

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      declared = undefined
      wrapAsk = undefined
      void setOwnStatus($, 'working')
    }
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const out = await next(e)
    if ((e as { agentId?: string }).agentId !== undefined) return out
    let lastText = ''
    try {
      const msgs = await $.session.messages()
      const last = [...msgs].reverse().find(m => m.role === 'assistant' && m.text)
      lastText = last?.text ?? ''
    } catch {
      // No transcript to read: decide from the other signals.
    }
    const end = settle({ declared, wrapAsk, reason: e.reason, lastText })
    await setOwnStatus($, end.status, end.needs, declared?.type)
    if (await read($, isOpen)) void refresh($)
    return out
  })

  on('ui.close', { id: PANE }, async ($, e, next) => {
    await update($, isOpen, () => false)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const list = await read($, rows)
    const prio = await read($, priority)
    const group = await read($, filter)
    const kind = await read($, typeFilter)
    const problem = await read($, error)
    const now = await $.clock.now()
    const shown = kind ? list.filter(r => r.type === kind) : list
    const n = counts(shown)

    const setPrio = (id: string, p: SessionBoardPriority) => async () => {
      const nextPrio = await update($, priority, cur => {
        const copy = { ...cur }
        if (copy[id] === p) delete copy[id]
        else copy[id] = p
        return copy
      })
      await $.store.set('priority', nextPrio)
    }
    const open = (r: SessionBoardRow) => async () => {
      try {
        await callJson($, { tool: OPEN, session_id: r.id, target: 'focus' })
      } catch {
        $.ui.toast(`Open "${r.base}" from the sidebar`)
      }
    }

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" gap={2} flexWrap="wrap">
          {ORDER.map(s => (
            <Text key={`c-${s}`} dimColor={n[s] === 0}>
              {ICON[s]} {n[s]} {LABEL[s].toLowerCase()}
            </Text>
          ))}
          <Text dimColor>· {group && group !== ALL ? group : 'all sessions'}</Text>
          <Button key="refresh" plain label="Refresh" onPress={() => refresh($)} />
        </Box>
        <Box flexDirection="row" gap={1} flexWrap="wrap">
          <Button
            key="t-all"
            label="All types"
            variant={kind === '' ? 'primary' : 'secondary'}
            onPress={() => update($, typeFilter, () => '')}
          />
          {(['design', 'dev', 'tooling'] as const).map(t => (
            <Button
              key={`t-${t}`}
              label={`${TYPE_ICON[t]} ${TYPE_LABEL[t]}`}
              variant={kind === t ? 'primary' : 'secondary'}
              onPress={() => update($, typeFilter, cur => (cur === t ? '' : t))}
            />
          ))}
        </Box>
        {problem ? <Text color="error">Couldn't list sessions: {problem}</Text> : null}
        {ORDER.map(s => {
          const group = sortRows(
            shown.filter(r => r.status === s),
            prio,
          )
          if (group.length === 0) return null
          return (
            <Box key={`g-${s}`} flexDirection="column">
              <Text bold>
                {ICON[s]} {LABEL[s]}
              </Text>
              {group.map(r => {
                const p = prio[r.id]
                const isLater = p === 'later'
                return (
                  <Box key={`r-${r.id}`} flexDirection="row" justifyContent="space-between" gap={1}>
                    <Box flexDirection="column" flexShrink={1}>
                      <Text dimColor={isLater} wrap="truncate-end">
                        {r.base}
                      </Text>
                      <Text dimColor wrap="truncate-end">
                        {[r.needs, ago(r.lastActivityAt, now)].filter(Boolean).join(' · ')}
                      </Text>
                    </Box>
                    <Box flexDirection="row" gap={1} flexShrink={0}>
                      {(['now', 'next', 'later'] as const).map(q => (
                        <Button
                          key={`p-${q}-${r.id}`}
                          label={q === 'now' ? 'Now' : q === 'next' ? 'Next' : 'Later'}
                          variant={p === q ? 'primary' : 'secondary'}
                          onPress={setPrio(r.id, q)}
                        />
                      ))}
                      <Button key={`o-${r.id}`} label="Open" onPress={open(r)} />
                    </Box>
                  </Box>
                )
              })}
            </Box>
          )
        })}
        {shown.length === 0 && !problem ? <Text dimColor>No sessions match.</Text> : null}
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || !(await read($, isOpen))) return next(e)
    const list = await read($, rows)
    if (list.length === 0) return next(e)
    const { Box, Text, Button } = $.ui.resolve(e)
    const n = counts(list)
    return (
      <Box flexDirection="row" gap={2}>
        {ORDER.filter(s => n[s] > 0).map(s => (
          <Text key={`b-${s}`}>
            {ICON[s]} {n[s]} {LABEL[s].toLowerCase()}
          </Text>
        ))}
        <Button key="board" plain label="Board" onPress={() => $.ui.open({ id: PANE, title: 'Sessions' })} />
      </Box>
    )
  })
}
