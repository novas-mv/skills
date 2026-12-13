export type DecisionStatus = 'needs_you' | 'in_progress' | 'locked'

// A place to look: a URL (canvas, artifact, file:// board) or a session id.
export type DecisionLink = { label: string; url?: string; session?: string }

// A picture: an absolute path or a file:// URL to a PNG or JPEG.
export type DecisionImage = { label?: string; path: string }

// One of the designer's comments from the last round, and what the session did about it.
export type DecisionFeedback = {
  said: string
  status?: 'done' | 'open' | 'not_done'
  changed?: string
  before?: string
  after?: string
  images?: DecisionImage[]
}

export type DecisionAnswer = { option: string; at: string; to?: string }

export type DecisionItem = {
  id: string
  product?: string
  mr?: string
  title: string
  decision?: string
  needed_now?: string
  changed?: string
  round?: number
  asked_at?: string
  options?: string[]
  status: DecisionStatus
  links?: DecisionLink[]
  answer_in?: string
  note?: string
  feedback?: DecisionFeedback[]
  images?: DecisionImage[]
  answered?: DecisionAnswer
  outcome?: string
  locked_at?: string
}

export type DecisionFile = {
  version: number
  updated_at?: string
  owner?: string
  hub_session?: string
  items: DecisionItem[]
}

export type DecisionThumb = { source: string; width: number; height: number } | 'missing'

declare module 'claude-code' {
  interface PluginState {
    'decision-queue': {
      file: DecisionFile | null
      mtimeMs: number
      error: string
      isOpen: boolean
      expanded: string
      showInProgress: boolean
      showLocked: boolean
      seen: Record<string, number>
      thumbs: Record<string, DecisionThumb>
      minute: number
    }
  }
}
