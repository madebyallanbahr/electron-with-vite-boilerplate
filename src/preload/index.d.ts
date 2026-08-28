import type { GameApi } from './index'

declare global {
  interface Window {
    api: GameApi
  }
}
