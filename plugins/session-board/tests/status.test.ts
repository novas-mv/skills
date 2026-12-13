import { expect, test } from 'claude-code/testing'

import { buildTitle, isHub, parseTitle, settle, sortRows, toRow, withType } from '../hooks/lib'

test('parses a hub-written title into status, base and ask', async () => {
  expect(parseTitle('⚠️ 🎨 #229 ledger · pick scope A/B/C')).toEqual({
    status: 'needs',
    base: '🎨 #229 ledger',
    needs: 'pick scope A/B/C',
  })
  expect(parseTitle('🧭 Acme design PM hub')).toEqual({ base: '🧭 Acme design PM hub' })
  expect(parseTitle('Plain · title').base).toBe('Plain · title')
})

test('rebuilding keeps the base and swaps the icon', async () => {
  const { base } = parseTitle('✅ 🎨 #462 booking funnel · locked, #607/#608')
  expect(buildTitle('working', base)).toBe('◐ 🎨 #462 booking funnel')
  expect(buildTitle('needs', '🧭 hub', 'OK to post?')).toBe('▲ 🧭 hub · OK to post?')
})

test('a finished turn settles on the strongest signal', async () => {
  expect(settle({ declared: { status: 'done', needs: 'locked' }, wrapAsk: 'x', reason: 'answer', lastText: '' }))
    .toEqual({ status: 'done', needs: 'locked' })
  expect(settle({ wrapAsk: 'Which fix first?', reason: 'answer', lastText: '' }))
    .toEqual({ status: 'needs', needs: 'Which fix first?' })
  expect(settle({ reason: 'answer', lastText: 'Shall I go ahead?' }).status).toBe('needs')
  expect(settle({ reason: 'answer', lastText: 'Done.' })).toEqual({ status: 'idle' })
})

test('a running session counts as working unless it asked a question', async () => {
  expect(toRow({ sessionId: 'a', title: '⚠️ x · confirm', isRunning: true }).status).toBe('needs')
  expect(toRow({ sessionId: 'b', title: '✅ y', isRunning: true }).status).toBe('working')
  expect(toRow({ sessionId: 'c', title: 'z', isRunning: false }).status).toBe('idle')
})

test('Now sorts first and Later last', async () => {
  const rows = ['a', 'b', 'c'].map(id => ({ id, base: id, status: 'needs' as const, lastActivityAt: '' }))
  expect(sortRows(rows, { a: 'later', c: 'now' }).map(r => r.id)).toEqual(['c', 'b', 'a'])
})

test('type icons are read from the base and added only when missing', async () => {
  expect(toRow({ sessionId: 'a', title: '⚠️ 🎨 #229 ledger · pick', isRunning: false }).type).toBe('design')
  expect(toRow({ sessionId: 'b', title: '🔄 🛠️ UI sweep #609', isRunning: true }).type).toBe('dev')
  expect(withType('Mod: board', 'tooling')).toBe('◈ Mod: board')
  expect(withType('🎨 #462 funnel', 'dev')).toBe('🎨 #462 funnel')
  expect(isHub('🧭 Acme design PM hub')).toBe(true)
})

test('new symbol titles parse like the old emoji ones', async () => {
  expect(parseTitle('▲ ✎ #229 ledger · pick')).toEqual({ status: 'needs', base: '✎ #229 ledger', needs: 'pick' })
  expect(toRow({ sessionId: 'a', title: '✓ ⟨⟩ UI sweep', isRunning: false })).toMatchObject({ status: 'done', type: 'dev' })
})
