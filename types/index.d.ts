export type Draft = {
  text: string
  place: string
  model: string
  status: string
}

declare module 'claude-code' {
  interface PluginState {
    'quickly-new-chat': { draft: Shaped<Draft> }
  }
}
