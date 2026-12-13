import { expect, test } from 'claude-code/testing'

import { answerMessage, answerTarget, applyAction, askOf, byStatus, isNew, localPath, markAnswered, parseFile, picturesOf } from '../hooks/lib'

const HUB = 'local_00000000-0000-4000-8000-000000000001'
const QF = 'local_00000000-0000-4000-8000-000000000002'

// The shape the hub writes today (v1): no round, feedback or needed_now.
const V1 = JSON.stringify({
  version: 1,
  updated_at: '2026-10-25T15:10:00+05:00',
  owner: `hub session ${HUB} (Acme PM hub)`,
  items: [
    {
      id: 'dos-656-tweaks',
      product: 'Acme',
      mr: 'acme-app !656',
      title: '3 extra tweaks on !656',
      decision: 'Build the three tweaks as mocked?',
      options: ['Build as mocked', 'Change something (comment)'],
      status: 'needs_you',
      links: [{ label: 'Session', session: QF }, { label: 'broken' }],
      answer_in: `session ${QF} or the hub`,
    },
    { id: 'review-ops638', title: 'Review crew profile', decision: 'Approve, or comment', status: 'needs_you', answer_in: 'comments on the canvas' },
    { id: 'r2', title: 'Round 2', status: 'in_progress' },
    { id: 'l1', title: 'Guest requests: A', status: 'locked' },
    { nope: true },
  ],
})

test('reads the v1 file as written', () => {
  const f = parseFile(V1)
  expect(f.items.length).toBe(4)
  const g = byStatus(f)
  expect(g.needs_you.map(i => i.id)).toEqual(['dos-656-tweaks', 'review-ops638'])
  expect(g.in_progress.length).toBe(1)
  expect(g.locked.length).toBe(1)
  // A link with neither url nor session is dropped.
  expect(f.items[0]?.links?.length).toBe(1)
  expect(askOf(f.items[0]!)).toBe('Build the three tweaks as mocked?')
})

test('answers go to the item session, else the hub', () => {
  const f = parseFile(V1)
  expect(answerTarget(f.items[0]!, f)).toBe(QF)
  expect(answerTarget(f.items[1]!, f)).toBe(HUB)
  expect(answerMessage(f.items[0]!, 'Build as mocked')).toContain('Answer: Build as mocked')
})

test('a reask bumps the round, keeps the feedback and clears the answer', () => {
  let f = parseFile(V1)
  f = markAnswered(f, 'dos-656-tweaks', 'Change something (comment)', QF, '2026-10-25T16:00:00Z')
  expect(f.items[0]?.answered?.option).toBe('Change something (comment)')
  expect(f.updated_at).toBe('2026-10-25T15:10:00+05:00')
  const { file, receipt } = applyAction(
    f,
    {
      action: 'reask',
      id: 'dos-656-tweaks',
      needed_now: 'Sticky save (A) or after the last field (B)?',
      options: ['A', 'B'],
      feedback: [
        { said: 'Ledger chip too loud', status: 'done', before: '/tmp/a.png', after: 'file:///tmp/b%20c.png' },
        { said: 'Stack forms on phone', status: 'open' },
      ],
    },
    '2026-10-25T17:00:00Z',
    QF,
  )
  const item = file.items.find(i => i.id === 'dos-656-tweaks')!
  expect(item.round).toBe(2)
  expect(item.answered).toBeUndefined()
  expect(item.feedback?.length).toBe(2)
  expect(item.options).toEqual(['A', 'B'])
  expect(receipt).toContain('round 2')
  expect(picturesOf(item)).toEqual(['/tmp/a.png', 'file:///tmp/b%20c.png'])
  expect(localPath('file:///tmp/b%20c.png')).toBe('/tmp/b c.png')
  expect(isNew(item, { 'dos-656-tweaks': 1 })).toBe(true)
  expect(isNew(item, { 'dos-656-tweaks': 2 })).toBe(false)
})

test('add records the caller as where answers go; lock files it away', () => {
  const empty = { version: 1, items: [] }
  const added = applyAction(empty, { action: 'add', id: 'x', title: 'Pick a colour', options: ['Blue', 'Green'] }, 'T1', QF).file
  expect(added.items[0]?.answer_in).toBe(`session ${QF}`)
  expect(added.items[0]?.status).toBe('needs_you')
  const locked = applyAction(added, { action: 'lock', id: 'x', outcome: 'Blue' }, 'T2').file
  expect(locked.items[0]?.status).toBe('locked')
  expect(locked.items[0]?.outcome).toBe('Blue')
  expect(() => applyAction(added, { action: 'update', id: 'nope' }, 'T3')).toThrow()
})
