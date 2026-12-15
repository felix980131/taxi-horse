export type TokenTotal = number

declare module 'claude-code' {
  interface PluginState {
    'taxi-horse': { tokens: TokenTotal }
  }
}
