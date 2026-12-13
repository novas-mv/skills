export type SessionBoardStatus = 'needs' | 'working' | 'done' | 'idle'
export type SessionBoardType = 'design' | 'dev' | 'tooling'
export type SessionBoardPriority = 'now' | 'next' | 'later'
export type SessionBoardRow = {
  id: string
  base: string
  type?: SessionBoardType
  needs?: string
  status: SessionBoardStatus
  lastActivityAt: string
}

declare module 'claude-code' {
  interface PluginState {
    'session-board': {
      rows: SessionBoardRow[]
      priority: Record<string, SessionBoardPriority>
      filter: string
      typeFilter: SessionBoardType | ''
      isOpen: boolean
      error: string
    }
  }
}
