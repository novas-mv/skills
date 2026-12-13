export type Snapshot = {
  router: { enabled: boolean; counts: Record<string, number>; cost: number; errors: number }
  plugins: Record<string, boolean>
  waiting: number
}

declare module 'claude-code' {
  interface PluginState {
    'mods-pane': { snapshot: Shaped<Snapshot | null>; collapsed: Shaped<string[]> }
  }
}
