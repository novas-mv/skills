import type {
  DecisionFeedback,
  DecisionFile,
  DecisionImage,
  DecisionItem,
  DecisionLink,
  DecisionStatus,
} from '../types'

export const STALE_MS = 30 * 60_000
const SESSION_ID = /local_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)

function status(v: unknown): DecisionStatus {
  return v === 'in_progress' || v === 'locked' ? v : 'needs_you'
}

function links(v: unknown): DecisionLink[] | undefined {
  if (!Array.isArray(v)) return undefined
  const out: DecisionLink[] = []
  for (const l of v) {
    if (!l || typeof l !== 'object') continue
    const o = l as Record<string, unknown>
    const url = str(o.url)
    const session = str(o.session)
    if (!url && !session) continue
    out.push({ label: str(o.label) ?? url ?? session ?? 'Open', ...(url ? { url } : {}), ...(session ? { session } : {}) })
  }
  return out.length ? out : undefined
}

function images(v: unknown): DecisionImage[] | undefined {
  if (!Array.isArray(v)) return undefined
  const out: DecisionImage[] = []
  for (const i of v) {
    if (typeof i === 'string' && i.trim()) out.push({ path: i.trim() })
    else if (i && typeof i === 'object') {
      const path = str((i as Record<string, unknown>).path)
      const label = str((i as Record<string, unknown>).label)
      if (path) out.push(label ? { label, path } : { path })
    }
  }
  return out.length ? out : undefined
}

function feedback(v: unknown): DecisionFeedback[] | undefined {
  if (!Array.isArray(v)) return undefined
  const out: DecisionFeedback[] = []
  for (const f of v) {
    if (typeof f === 'string' && f.trim()) {
      out.push({ said: f.trim() })
      continue
    }
    if (!f || typeof f !== 'object') continue
    const o = f as Record<string, unknown>
    const said = str(o.said)
    if (!said) continue
    const s = o.status === 'done' || o.status === 'open' || o.status === 'not_done' ? o.status : undefined
    const imgs = images(o.images)
    out.push({
      said,
      ...(s ? { status: s } : {}),
      ...(str(o.changed) ? { changed: str(o.changed) } : {}),
      ...(str(o.before) ? { before: str(o.before) } : {}),
      ...(str(o.after) ? { after: str(o.after) } : {}),
      ...(imgs ? { images: imgs } : {}),
    })
  }
  return out.length ? out : undefined
}

function strings(v: unknown): string[] | undefined {
  if (!Array.isArray(v)) return undefined
  const out = v.map(str).filter((s): s is string => !!s)
  return out.length ? out : undefined
}

// Reads one item leniently: unknown fields are dropped, missing ones left out,
// so a hand-edited file with a typo still draws.
export function normalizeItem(raw: unknown, index = 0): DecisionItem | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const o = raw as Record<string, unknown>
  const title = str(o.title) ?? str(o.decision) ?? str(o.needed_now)
  if (!title) return undefined
  const a = o.answered as Record<string, unknown> | undefined
  const answered = a && typeof a === 'object' && str(a.option) ? { option: str(a.option)!, at: str(a.at) ?? '', ...(str(a.to) ? { to: str(a.to) } : {}) } : undefined
  const item: DecisionItem = { id: str(o.id) ?? `item-${index}`, title, status: status(o.status) }
  const put = <K extends keyof DecisionItem>(k: K, v: DecisionItem[K] | undefined) => {
    if (v !== undefined) item[k] = v
  }
  put('product', str(o.product))
  put('mr', str(o.mr))
  put('decision', str(o.decision))
  put('needed_now', str(o.needed_now))
  put('changed', str(o.changed))
  put('round', num(o.round))
  put('asked_at', str(o.asked_at))
  put('options', strings(o.options))
  put('links', links(o.links))
  put('answer_in', str(o.answer_in))
  put('note', str(o.note))
  put('feedback', feedback(o.feedback))
  put('images', images(o.images))
  put('answered', answered)
  put('outcome', str(o.outcome))
  put('locked_at', str(o.locked_at))
  return item
}

export function parseFile(text: string): DecisionFile {
  const raw = JSON.parse(text) as Record<string, unknown>
  if (!raw || typeof raw !== 'object') throw new Error('not a JSON object')
  const list = Array.isArray(raw.items) ? raw.items : []
  const items = list.map((r, i) => normalizeItem(r, i)).filter((i): i is DecisionItem => !!i)
  return {
    version: num(raw.version) ?? 1,
    items,
    ...(str(raw.updated_at) ? { updated_at: str(raw.updated_at) } : {}),
    ...(str(raw.owner) ? { owner: str(raw.owner) } : {}),
    ...(str(raw.hub_session) ? { hub_session: str(raw.hub_session) } : {}),
  }
}

export function sessionIn(text: string | undefined): string | undefined {
  return text ? SESSION_ID.exec(text)?.[0] : undefined
}

export function hubOf(file: DecisionFile): string | undefined {
  return sessionIn(file.hub_session) ?? sessionIn(file.owner)
}

// Where an answer goes: the item's own session when answer_in names one, else the hub.
export function answerTarget(item: DecisionItem, file: DecisionFile): string | undefined {
  return sessionIn(item.answer_in) ?? hubOf(file)
}

// The one exact thing asked now.
export const askOf = (item: DecisionItem) => item.needed_now ?? item.decision ?? item.title

export const whereOf = (item: DecisionItem) => [item.product, item.mr].filter(Boolean).join(' · ')

export function answerMessage(item: DecisionItem, answer: string): string {
  const where = whereOf(item)
  return [
    `Decision from the designer (decision queue)${where ? ` · ${where}` : ''}: ${item.title}`,
    `Asked: ${askOf(item)}`,
    `Answer: ${answer}`,
    `(item ${item.id}${item.round ? `, round ${item.round}` : ''}: record the outcome with the decision tool, action "lock", or "reask" if you need more)`,
  ].join('\n')
}

export function byStatus(file: DecisionFile | null): Record<DecisionStatus, DecisionItem[]> {
  const out: Record<DecisionStatus, DecisionItem[]> = { needs_you: [], in_progress: [], locked: [] }
  for (const i of file?.items ?? []) out[i.status].push(i)
  // Waiting answers sink below the ones still unanswered; otherwise newest ask first.
  out.needs_you.sort((a, b) => {
    const wa = a.answered ? 1 : 0
    const wb = b.answered ? 1 : 0
    if (wa !== wb) return wa - wb
    return (b.asked_at ?? '').localeCompare(a.asked_at ?? '')
  })
  out.locked.sort((a, b) => (b.locked_at ?? '').localeCompare(a.locked_at ?? ''))
  return out
}

export function ago(iso: string | number | undefined, now: number): string {
  const t = typeof iso === 'number' ? iso : Date.parse(iso ?? '')
  if (!Number.isFinite(t) || t <= 0) return ''
  const m = Math.max(0, Math.round((now - t) / 60000))
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  return h < 48 ? `${h}h ago` : `${Math.round(h / 24)}d ago`
}

// A seen-marker is the round the person last looked at; 0 for a first ask.
export const roundOf = (item: DecisionItem) => item.round ?? 1
export const isNew = (item: DecisionItem, seen: Readonly<Record<string, number>>) =>
  item.status === 'needs_you' && (seen[item.id] ?? 0) < roundOf(item)

export function picturesOf(item: DecisionItem): string[] {
  const out: string[] = []
  for (const i of item.images ?? []) out.push(i.path)
  for (const f of item.feedback ?? []) {
    if (f.before) out.push(f.before)
    if (f.after) out.push(f.after)
    for (const i of f.images ?? []) out.push(i.path)
  }
  return [...new Set(out)]
}

// file:///a%20b.png and /a b.png name the same picture.
export function localPath(pathOrUrl: string): string | undefined {
  if (pathOrUrl.startsWith('file://')) {
    try {
      return decodeURIComponent(pathOrUrl.slice('file://'.length))
    } catch {
      return undefined
    }
  }
  return pathOrUrl.startsWith('/') ? pathOrUrl : undefined
}

export const isPicture = (path: string) => /\.(png|jpe?g|gif|webp|heic|tiff?)$/i.test(path)

export function thumbSvg(base64: string, width: number, height: number, mime = 'image/jpeg'): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><image href="data:${mime};base64,${base64}" width="${width}" height="${height}"/></svg>`
}

export function parseSipsSize(out: string): { width: number; height: number } | undefined {
  const w = /pixelWidth:\s*(\d+)/.exec(out)?.[1]
  const h = /pixelHeight:\s*(\d+)/.exec(out)?.[1]
  return w && h ? { width: Number(w), height: Number(h) } : undefined
}

// --- writes (the decision tool) ---

export type DecisionAction = 'add' | 'update' | 'reask' | 'progress' | 'lock' | 'remove'

const FIELDS = [
  'product', 'mr', 'title', 'decision', 'needed_now', 'changed', 'options', 'links',
  'answer_in', 'note', 'feedback', 'images', 'outcome',
] as const

// Applies one tool call to the file and returns the new file plus a short
// receipt; throws with a reason the model can act on.
export function applyAction(
  file: DecisionFile,
  input: Record<string, unknown>,
  nowIso: string,
  caller?: string,
): { file: DecisionFile; receipt: string } {
  const action = String(input.action ?? '') as DecisionAction
  const id = str(input.id)
  if (!id) throw new Error('id is required')
  const items = [...file.items]
  const at = items.findIndex(i => i.id === id)
  const current = at >= 0 ? items[at] : undefined
  const given = normalizeItem({ ...input, title: input.title ?? current?.title ?? input.needed_now ?? input.decision ?? id }) as DecisionItem
  const merge = (base: DecisionItem): DecisionItem => {
    const next: DecisionItem = { ...base }
    for (const k of FIELDS) {
      if (input[k] !== undefined && given[k] !== undefined) (next as Record<string, unknown>)[k] = given[k]
    }
    return next
  }

  let next: DecisionItem | undefined
  switch (action) {
    case 'add': {
      if (current && current.status !== 'locked') {
        next = merge({ ...current, status: 'needs_you', asked_at: nowIso })
        delete next.answered
        break
      }
      next = merge({ id, title: given.title, status: 'needs_you', round: 1, asked_at: nowIso })
      if (!next.answer_in && caller) next.answer_in = `session ${caller}`
      break
    }
    case 'update':
      if (!current) throw new Error(`no item "${id}"; use action "add"`)
      next = merge(current)
      if (input.status !== undefined) next.status = status(input.status)
      break
    case 'reask': {
      const base = current ?? { id, title: given.title, status: 'needs_you' as const }
      next = merge({ ...base, status: 'needs_you', round: roundOf(base) + (current ? 1 : 0), asked_at: nowIso })
      delete next.answered
      if (input.feedback === undefined) delete next.feedback
      if (!next.answer_in && caller) next.answer_in = `session ${caller}`
      break
    }
    case 'progress':
      next = merge(current ?? { id, title: given.title, status: 'in_progress' })
      next.status = 'in_progress'
      delete next.answered
      break
    case 'lock':
      next = merge(current ?? { id, title: given.title, status: 'locked' })
      next.status = 'locked'
      next.locked_at = nowIso
      delete next.answered
      break
    case 'remove':
      if (!current) throw new Error(`no item "${id}"`)
      items.splice(at, 1)
      return { file: { ...file, items, updated_at: nowIso }, receipt: `Removed ${id}.` }
    default:
      throw new Error('action must be add, update, reask, progress, lock or remove')
  }
  if (at >= 0) items[at] = next
  else items.unshift(next)
  const receipt = `${id}: ${next.status}${next.round && next.round > 1 ? `, round ${next.round}` : ''}. ${askOf(next)}`
  return { file: { ...file, items, updated_at: nowIso }, receipt }
}

// Leaves updated_at alone: it says when a session last refreshed the list,
// which a click of the person's does not.
export function markAnswered(file: DecisionFile, id: string, option: string, to: string | undefined, nowIso: string): DecisionFile {
  return {
    ...file,
    items: file.items.map(i => (i.id === id ? { ...i, answered: { option, at: nowIso, ...(to ? { to } : {}) } } : i)),
  }
}
