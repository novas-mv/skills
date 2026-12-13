import type {
  SessionBoardType,
  SessionBoardPriority,
  SessionBoardRow,
  SessionBoardStatus,
} from '../types'

export const ICON: Record<SessionBoardStatus, string> = {
  needs: '▲',
  working: '◐',
  done: '✓',
  idle: '○',
}

export const LABEL: Record<SessionBoardStatus, string> = {
  needs: 'Needs you',
  working: 'Working',
  done: 'Done',
  idle: 'Idle',
}

export const TYPE_ICON: Record<SessionBoardType, string> = {
  design: '✎',
  dev: '⟨⟩',
  tooling: '◈',
}

export const TYPE_LABEL: Record<SessionBoardType, string> = {
  design: 'Design',
  dev: 'Dev',
  tooling: 'Tooling',
}

// Old emoji icons still parse, so titles written before the symbol switch keep working.
const TYPE_PREFIX = /^\s*(✎|⟨⟩|⚒|⌘|◈|🎨|🛠️|🛠|🧩)\uFE0F?\s*/u
const TYPE_BY_ICON: Record<string, SessionBoardType> = {
  '✎': 'design',
  '⟨⟩': 'dev',
  '⚒': 'dev',
  '⌘': 'dev',
  '◈': 'tooling',
  '🎨': 'design',
  '🛠️': 'dev',
  '🛠': 'dev',
  '🧩': 'tooling',
}

// The hub's own title (🧭) carries a role, not a status: the mod leaves it alone.
export const isHub = (title: string) => /^\s*🧭/u.test(title)

export function typeOf(base: string): SessionBoardType | undefined {
  const m = TYPE_PREFIX.exec(base)
  return m ? TYPE_BY_ICON[m[1] ?? ''] : undefined
}

// Puts the type icon in front of a base that has none yet; never replaces one.
export function withType(base: string, type?: SessionBoardType): string {
  if (!type || typeOf(base)) return base
  return `${TYPE_ICON[type]} ${base}`
}

export const ORDER: readonly SessionBoardStatus[] = ['needs', 'working', 'done', 'idle']

const SEP = ' · '
const PREFIX = /^\s*(▲|◐|✓|○|⚠️|⚠|🔄|✅|💤)️?\s*/u
const BY_ICON: Record<string, SessionBoardStatus> = {
  '▲': 'needs',
  '◐': 'working',
  '✓': 'done',
  '○': 'idle',
  '⚠️': 'needs',
  '⚠': 'needs',
  '🔄': 'working',
  '✅': 'done',
  '💤': 'idle',
}

export type ParsedTitle = { status?: SessionBoardStatus; base: string; needs?: string }

// A title we (or the hub) wrote is "<icon> <base> · <needs>". The " · " suffix
// is only split off when a status icon leads, so a plain title stays whole.
export function parseTitle(title: string): ParsedTitle {
  const m = PREFIX.exec(title)
  if (!m) return { base: title.trim() }
  const rest = title.slice(m[0].length)
  const at = rest.indexOf(SEP)
  return {
    status: BY_ICON[m[1] ?? ''],
    base: (at >= 0 ? rest.slice(0, at) : rest).trim(),
    needs: at >= 0 ? rest.slice(at + SEP.length).trim() || undefined : undefined,
  }
}

export function clip(text: string, max = 60): string {
  const one = text.replace(/\s+/g, ' ').trim()
  return one.length > max ? one.slice(0, max - 1).trimEnd() + '…' : one
}

export function buildTitle(status: SessionBoardStatus, base: string, needs?: string): string {
  const tail = needs ? SEP + clip(needs) : ''
  return `${ICON[status]} ${base}${tail}`
}

export type ListedSession = {
  sessionId: string
  title: string
  isRunning?: boolean
  isArchived?: boolean
  lastActivityAt?: string
}

export function toRow(s: ListedSession): SessionBoardRow {
  const parsed = parseTitle(s.title ?? '')
  // A live turn wins over whatever the title last said, except an open
  // question: a session waiting on AskUserQuestion still runs its turn.
  const status: SessionBoardStatus =
    parsed.status === 'needs' ? 'needs' : s.isRunning ? 'working' : parsed.status ?? 'idle'
  return {
    id: s.sessionId,
    base: parsed.base,
    type: typeOf(parsed.base),
    needs: parsed.needs,
    status,
    lastActivityAt: s.lastActivityAt ?? '',
  }
}

const RANK: Record<SessionBoardPriority | 'none', number> = { now: 0, next: 1, none: 2, later: 3 }

export function sortRows(
  rows: readonly SessionBoardRow[],
  priority: Readonly<Record<string, SessionBoardPriority>>,
): SessionBoardRow[] {
  return [...rows].sort((a, b) => {
    const pa = RANK[priority[a.id] ?? 'none']
    const pb = RANK[priority[b.id] ?? 'none']
    if (pa !== pb) return pa - pb
    return b.lastActivityAt.localeCompare(a.lastActivityAt)
  })
}

export function counts(rows: readonly SessionBoardRow[]): Record<SessionBoardStatus, number> {
  const out = { needs: 0, working: 0, done: 0, idle: 0 }
  for (const r of rows) out[r.status] += 1
  return out
}

export function ago(iso: string, now: number): string {
  const t = Date.parse(iso)
  if (!Number.isFinite(t)) return ''
  const m = Math.max(0, Math.round((now - t) / 60000))
  if (m < 1) return 'now'
  if (m < 60) return `${m}m`
  const h = Math.round(m / 60)
  return h < 48 ? `${h}h` : `${Math.round(h / 24)}d`
}

// What a finished turn leaves the title saying, strongest signal first.
export function settle(input: {
  declared?: { status: SessionBoardStatus; needs?: string }
  wrapAsk?: string
  reason: string
  lastText: string
}): { status: SessionBoardStatus; needs?: string } {
  if (input.declared) return input.declared
  if (input.wrapAsk) return { status: 'needs', needs: input.wrapAsk }
  if (input.reason === 'aborted') return { status: 'idle', needs: 'stopped' }
  if (input.reason === 'error') return { status: 'needs', needs: 'turn failed' }
  if (/\?\s*$/.test(input.lastText.trim())) return { status: 'needs', needs: 'reply needed' }
  return { status: 'idle' }
}

export function parseStatusInput(input: Record<string, unknown>): {
  status: SessionBoardStatus
  needs?: string
  type?: SessionBoardType
} {
  const raw = String(input.status ?? '')
  const status: SessionBoardStatus =
    raw === 'needs_you' || raw === 'needs' ? 'needs' : raw === 'done' ? 'done' : 'idle'
  const needs = typeof input.needs === 'string' && input.needs.trim() ? input.needs : undefined
  const type =
    input.type === 'design' || input.type === 'dev' || input.type === 'tooling' ? input.type : undefined
  return { status, needs, type }
}
