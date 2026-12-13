import { expect, mock, test } from 'claude-code/testing'

const HUB = 'local_00000000-0000-4000-8000-000000000001'
const QF = 'local_00000000-0000-4000-8000-000000000002'

const FILE = {
  version: 1,
  updated_at: '2026-10-25T15:10:00+05:00',
  hub_session: HUB,
  items: [
    {
      id: 'dos-656-r2',
      product: 'Acme',
      mr: 'acme-app !656',
      title: 'Quick fixes round 2',
      round: 2,
      needed_now: 'Sticky save (A) or after the last field (B)?',
      options: ['A', 'B'],
      feedback: [{ said: 'Ledger chip too loud', status: 'done', changed: 'Chip is now grey' }],
      status: 'needs_you',
      answer_in: `session ${QF}`,
    },
    { id: 'l1', title: 'Guest requests: A', status: 'locked' },
  ],
}

const PANE = {
  plugin: 'decision-queue',
  component: 'Pane',
  requestId: 'decision-queue',
  props: { title: 'Decisions', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const

test('the pane shows the ask, the round and the comments; an option sends the answer', async ($, on) => {
  let text = JSON.stringify(FILE)
  const sent: { session_id?: string; message?: string }[] = []
  mock.env(on, { HOME: '/Users/test' })
  mock.store(on)
  mock.clock(on, { now: Date.parse('2026-10-25T10:20:00Z') })
  on('fs.stat', () => ({ value: { kind: 'file', size: text.length, mtimeMs: 1000, isLink: false } }))
  on('fs.exists', () => ({ value: true }))
  on('fs.read', () => ({ value: text }))
  on('fs.write', (_, e) => {
    text = (e as unknown as { text: string }).text
    return { value: undefined }
  })
  on('tool.register', () => ({ value: { tool: 'mcp__decision-queue__decision' } }))
  on('command.register', () => ({ value: { command: 'decisions' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.toast', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', (_, e) => {
    const call = e as unknown as { tool: string; session_id?: string; message?: string }
    if (call.tool === 'mcp__ccd_session_mgmt__get_session') return { result: {}, text: JSON.stringify({ sessionId: 'local_self' }) }
    if (call.tool === 'mcp__ccd_session_mgmt__send_message') {
      sent.push({ session_id: call.session_id, message: call.message })
      return { result: {}, text: 'delivered' }
    }
    return { result: {} }
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /1 needs you/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Needed now: Sticky save/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /You said \(round 1\)/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Ledger chip too loud/ })).toBeDefined()

  await ui.press({ key: 'o-dos-656-r2-A' })
  expect(sent.length).toBe(1)
  expect(sent[0]?.session_id).toBe(QF)
  expect(sent[0]?.message).toContain('Answer: A')
  expect(JSON.parse(text).items[0].answered.option).toBe('A')
  expect(await ui.find({ type: 'Text', text: /Sent “A”/ })).toBeDefined()
  await ui.unmount()
})

test('the decision tool records a reask in the file', async ($, on) => {
  let text = JSON.stringify(FILE)
  mock.env(on, { HOME: '/Users/test' })
  mock.store(on)
  mock.clock(on, { now: Date.parse('2026-10-25T10:20:00Z') })
  on('fs.stat', () => ({ value: { kind: 'file', size: text.length, mtimeMs: 1000, isLink: false } }))
  on('fs.exists', () => ({ value: true }))
  on('fs.read', () => ({ value: text }))
  on('fs.write', (_, e) => {
    text = (e as unknown as { text: string }).text
    return { value: undefined }
  })
  on('tool.register', () => ({ value: { tool: 'mcp__decision-queue__decision' } }))
  on('command.register', () => ({ value: { command: 'decisions' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {}, text: JSON.stringify({ sessionId: QF }) }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const out = await $.tool.call({
    tool: 'mcp__decision-queue__decision',
    action: 'reask',
    id: 'dos-656-r2',
    needed_now: 'Confirm the grey chip',
    feedback: [{ said: 'Sticky save', status: 'done' }],
  } as never)
  expect(String((out as { result?: unknown }).result)).toContain('round 3')
  const item = JSON.parse(text).items.find((i: { id: string }) => i.id === 'dos-656-r2')
  expect(item.round).toBe(3)
  expect(item.needed_now).toBe('Confirm the grey chip')
})

test('band, /pm section and every surface draw', async ($, on) => {
  const text = JSON.stringify(FILE)
  mock.env(on, { HOME: '/Users/test' })
  mock.store(on)
  mock.clock(on, { now: Date.parse('2026-10-25T10:20:00Z') })
  on('fs.stat', () => ({ value: { kind: 'file', size: text.length, mtimeMs: 1000, isLink: false } }))
  on('fs.exists', () => ({ value: true }))
  on('fs.read', () => ({ value: text }))
  on('tool.register', () => ({ value: { tool: 'mcp__decision-queue__decision' } }))
  on('command.register', () => ({ value: { command: 'decisions' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {}, text: '{}' }))
  // Stands for session-board's board and the engine's own band.
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>{e.component === 'CommandOutput' ? 'sessions board' : 'beneath'}</Text>
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ type: 'Text', text: /Needed now/ })).toBeDefined()
    await ui.unmount()
  }

  const band = await $.ui.mount({
    plugin: 'decision-queue',
    component: 'AbovePrompt',
    requestId: 'band',
    surface: 'desktop',
    props: { bodyColumns: 80, view: {}, hasSurvey: false },
  } as never)
  expect(await band.find({ type: 'Text', text: /1 decision needs you/ })).toBeDefined()
  expect(await band.find({ type: 'Text', text: /beneath/ })).toBeDefined()
  await band.unmount()

  const pm = await $.ui.mount({
    plugin: 'decision-queue',
    component: 'CommandOutput',
    requestId: 'pm-row',
    surface: 'desktop',
    props: { command: 'pm', args: '', text: '', isErrored: false },
  } as never)
  expect(await pm.find({ type: 'Text', text: /Needed now/ })).toBeDefined()
  expect(await pm.find({ type: 'Text', text: /sessions board/ })).toBeDefined()
  await pm.unmount()
})

test('Refresh re-reads the file and says whether anything changed', async ($, on) => {
  let text = JSON.stringify(FILE)
  let mtimeMs = 1000
  const toasts: string[] = []
  mock.env(on, { HOME: '/Users/test' })
  mock.store(on)
  mock.clock(on, { now: Date.parse('2026-10-25T10:20:00Z') })
  on('fs.stat', () => ({ value: { kind: 'file', size: text.length, mtimeMs, isLink: false } }))
  on('fs.exists', () => ({ value: true }))
  on('fs.read', () => ({ value: text }))
  on('tool.register', () => ({ value: { tool: 'mcp__decision-queue__decision' } }))
  on('command.register', () => ({ value: { command: 'decisions' } }))
  on('ui.toast', (_, e) => {
    toasts.push(String((e as unknown as { text?: string }).text ?? JSON.stringify(e)))
    return { value: undefined }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {}, text: '{}' }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })

  await ui.press({ key: 'refresh' })
  expect(toasts.at(-1)).toContain('Already up to date')

  text = JSON.stringify({ ...FILE, items: [...FILE.items, { id: 'n2', title: 'Pick a colour', status: 'needs_you' }] })
  mtimeMs = 2000
  await ui.press({ key: 'refresh' })
  expect(toasts.at(-1)).toContain('Decisions updated')
  expect(await ui.find({ type: 'Text', text: /2 need you/ })).toBeDefined()
  await ui.unmount()
})

test('an open card shows its pictures with a way to the full-size file', async ($, on) => {
  const withPics = {
    ...FILE,
    items: [{ ...FILE.items[0], images: [{ label: 'A sheet 1440', path: '/shots/a.png' }] }],
  }
  const text = JSON.stringify(withPics)
  const opened: string[][] = []
  mock.env(on, { HOME: '/Users/test' })
  mock.store(on)
  const clock = mock.clock(on, { now: Date.parse('2026-10-25T10:20:00Z') })
  on('fs.stat', () => ({ value: { kind: 'file', size: text.length, mtimeMs: 1000, isLink: false } }))
  on('fs.exists', () => ({ value: true }))
  on('fs.read', (_, e) => ((e as unknown as { options?: { as?: string } }).options?.as === 'bytes' ? { value: { base64: 'AAAA' } } : { value: text }))
  on('process.run', (_, e) => {
    const argv = (e as unknown as { argv: string[] }).argv
    opened.push(argv)
    return { value: { exitCode: 0, stdout: argv[0] === 'sips' && argv[1] === '-g' ? 'pixelWidth: 900\n  pixelHeight: 600' : '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  on('tool.register', () => ({ value: { tool: 'mcp__decision-queue__decision' } }))
  on('command.register', () => ({ value: { command: 'decisions' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {}, text: '{}' }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'x-dos-656-r2' })
  await clock.advance?.(10)
  expect(await ui.find({ type: 'Text', text: /A sheet 1440/ })).toBeDefined()
  await ui.press({ key: 'im-dos-656-r2-0-open' })
  expect(opened.some(a => a[0] === 'open' && a[1] === '/shots/a.png')).toBe(true)
  await ui.unmount()
})
