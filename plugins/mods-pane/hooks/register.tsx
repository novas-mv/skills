import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Snapshot } from '../types'

const PANE = 'mods'
const SIZES = ['tiny', 'everyday', 'large', 'hardest']
const BLAST = 'blast-radius@claude-code-playground-mods'
const CACHE = 'cache-tax@claude-code-mods'
// Same default as the decision-queue mod, under the user's home folder.
const DECISIONS = 'Repos/agents-and-skills/state/decisions.json'

// Change the tag when the snapshot's fields change.
const snapshot = atom({ plugin: 'mods-pane', key: 'snapshot' } as const, null, { shape: 'snapshot-1' })

// Which cards the person folded shut; the tag changes with the value's shape.
const collapsed = atom({ plugin: 'mods-pane', key: 'collapsed' } as const, [], { shape: 'collapsed-1' })

const ICON_PATHS: Record<string, string> = {
  router:
    '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  blast:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  cache:
    '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  queue:
    '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  board: '<path d="M6 5v11"/><path d="M12 5v6"/><path d="M18 5v14"/>',
}

const iconSvg = (id: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 36 36"><rect width="36" height="36" rx="10" fill="#808080" fill-opacity=".16"/><g transform="translate(7.8 7.8) scale(.85)" fill="none" stroke="#a8a8a8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[id]}</g></svg>`

const BORDER = '#3d3d3d'
const NBSP = '\u00a0'

const pillSvg = (isOn: boolean) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="18" viewBox="0 0 40 24"><rect width="40" height="24" rx="12" fill="${isOn ? '#3b78f0' : '#3a3a3a'}"/><circle cx="${isOn ? 28 : 12}" cy="12" r="9" fill="#ffffff"/></svg>`

type Api = Parameters<Parameters<Register>[1]>[0]
type Router = Snapshot['router']
const NO_ROUTER: Router = { enabled: false, counts: {}, cost: 0, errors: 0 }

async function home($: Api) {
  return (await $.env.get('HOME')) ?? ''
}

async function loadRouter($: Api): Promise<Router> {
  try {
    const text = await $.fs.read(`${await home($)}/.claude/model-router/state.json`)
    return { ...NO_ROUTER, ...JSON.parse(text) }
  } catch {
    return NO_ROUTER
  }
}

async function loadPlugins($: Api): Promise<Record<string, boolean>> {
  try {
    const s = JSON.parse(await $.fs.read(`${await home($)}/.claude/settings.json`))
    return s.enabledPlugins ?? {}
  } catch {
    return {}
  }
}

async function loadWaiting($: Api): Promise<number> {
  try {
    const items = JSON.parse(await $.fs.read(`${(await $.env.get('HOME')) ?? ''}/${DECISIONS}`)).items ?? []
    return items.filter((i: { status?: string }) => i.status === 'needs_you').length
  } catch {
    return 0
  }
}

async function refresh($: Api) {
  const router = await loadRouter($)
  const next: Snapshot = { router, plugins: await loadPlugins($), waiting: await loadWaiting($) }
  await update($, snapshot, () => next)
  const routed = SIZES.reduce((n, size) => n + (router.counts[size] ?? 0), 0)
  $.ui.status(router.enabled ? `Router ON · ${routed} routed · $${router.cost.toFixed(5)}` : 'Router OFF')
}

async function setRouter($: Api, enabled: boolean) {
  const router = { ...(await loadRouter($)), enabled }
  await $.fs.write(`${await home($)}/.claude/model-router/state.json`, JSON.stringify(router, null, 2))
  await refresh($)
  $.ui.toast(enabled ? 'Router ON: messages go to OpenRouter' : 'Router OFF')
}

// Turns a whole plugin on or off in the user's settings; it applies when sessions restart.
async function setPlugin($: Api, key: string, enabled: boolean) {
  const path = `${await home($)}/.claude/settings.json`
  try {
    const s = JSON.parse(await $.fs.read(path))
    s.enabledPlugins = { ...(s.enabledPlugins ?? {}), [key]: enabled }
    await $.fs.write(path, JSON.stringify(s, null, 2) + '\n')
    await refresh($)
    $.ui.toast(`${key.split('@')[0]} ${enabled ? 'on' : 'off'}. Restart sessions to apply.`)
  } catch {
    $.ui.toast('Could not change settings. Nothing was changed.')
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'router', description: 'Model router: /router on | off | status' })
    await $.command.register({ name: 'mods', description: 'Open the Mods pane' })
    await refresh($)
    void $.ui.open({ id: PANE, title: 'Mods' })

    return next(e)
  })

  on('command.run', { command: 'mods' }, async $ => {
    await $.ui.open({ id: PANE, title: 'Mods' })

    return { text: 'Mods pane opened.' }
  })

  on('command.run', { command: 'router' }, async ($, e) => {
    const arg = e.args.trim()
    if (arg === 'on' || arg === 'off') await setRouter($, arg === 'on')
    const r = await loadRouter($)
    const rows = SIZES.map(size => `${size} ${r.counts[size] ?? 0}`).join(' · ')

    return {
      text: `Router ${r.enabled ? 'ON (messages go to OpenRouter)' : 'OFF'}\n${rows} · main chat ${r.counts.self ?? 0}\nJev cost $${r.cost.toFixed(6)}`,
    }
  })

  on('turn.complete', async ($, e, next) => {
    await refresh($)

    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Svg, Text } = $.ui.resolve(e)
    const s = await read($, snapshot)
    if (s === null) return <Text dimColor>Loading…</Text>

    const folded = await read($, collapsed)
    const r = s.router
    const blast = s.plugins[BLAST] !== false
    const cache = s.plugins[CACHE] !== false
    const fold = (id: string) =>
      update($, collapsed, list => (list.includes(id) ? list.filter(x => x !== id) : [...list, id]))

    // One rounded card per mod, drawn like the app's own rail cards: an icon, the mod's name with
    // one short line under it, and the switch on the right. Detail rows sit under the header.
    const Card = (p: { id: string; title: string; sub: string; right?: unknown; children?: unknown }) => (
      <Box flexDirection="column" borderStyle="round" borderColor={BORDER} paddingX={2} paddingY={1} marginBottom={1} gap={1}>
        <Box flexDirection="row" alignItems="center" gap={2}>
          {Svg ? <Svg source={iconSvg(p.id)} alt={p.title} width={32} height={32} /> : null}
          <Box flexDirection="column" flexGrow={1} flexShrink={1}>
            <Text weight="medium">{p.title}</Text>
            <Text dimColor size="footnote" wrap="truncate">{p.sub}</Text>
          </Box>
          {p.right}
        </Box>
        {p.children}
      </Box>
    )

    // A pill drawn as a picture, with an unseen press button laid over it, since only a Button takes a press.
    const Switch = (p: { id: string; isOn: boolean; onFlip: () => void }) =>
      Svg ? (
        <Box position="relative" flexShrink={0}>
          <Svg source={pillSvg(p.isOn)} alt={p.isOn ? 'On' : 'Off'} width={30} height={18} />
          <Box position="absolute" top={0} left={0}>
            <Button key={p.id} plain onPress={p.onFlip}>
              {NBSP.repeat(7)}
            </Button>
          </Box>
        </Box>
      ) : (
        <Button key={p.id} label={p.isOn ? 'On' : 'Off'} onPress={p.onFlip} />
      )

    const Line = (p: { label: string; value: string }) => (
      <Box flexDirection="row" justifyContent="space-between">
        <Text dimColor size="footnote">{p.label}</Text>
        <Text size="footnote">{p.value}</Text>
      </Box>
    )

    return (
      <Box flexDirection="column" padding={1}>
        <Card
          id="router"
          title="Model router"
          sub={r.enabled ? 'On' : 'Off'}
          right={<Switch id="router" isOn={r.enabled} onFlip={() => setRouter($, !r.enabled)} />}
        >
          {SIZES.map(size => (
            <Line label={size[0].toUpperCase() + size.slice(1)} value={String(r.counts[size] ?? 0)} />
          ))}
          <Line label="Kept in main chat" value={String(r.counts.self ?? 0)} />
          <Line label="Jev cost" value={`$${r.cost.toFixed(6)}`} />
          {r.enabled && <Text color="warning" size="footnote" wrap="wrap">Messages pass through OpenRouter to TypeSafe.</Text>}
        </Card>

        <Card
          id="blast"
          title="Blast radius"
          sub={blast ? 'Guarding Bash' : 'Off'}
          right={<Switch id="blast" isOn={blast} onFlip={() => setPlugin($, BLAST, !blast)} />}
        />

        <Card
          id="cache"
          title="Cache tax"
          sub={cache ? 'Warm on breaks' : 'Off'}
          right={<Switch id="cache" isOn={cache} onFlip={() => setPlugin($, CACHE, !cache)} />}
        />

        <Card id="queue" title="Decision queue" sub={s.waiting === 0 ? 'Nothing waiting' : `${s.waiting} waiting on you`} />

        <Card id="board" title="Session board" sub="Open with /board" />
      </Box>
    )
  })
}
