import { create } from 'zustand'

/**
 * Top-level screen state. This is deliberately the *only* thing React owns
 * about the game — which screen is showing. Gameplay state (score, entity
 * positions, ...) lives inside the PixiJS game (see game/core/Game.ts) and
 * crosses into React only through EventBus events, never through this
 * store, so the render loop never depends on a React re-render.
 */
export type Screen = 'main-menu' | 'playing' | 'paused' | 'settings'

interface UiState {
  screen: Screen
  hud: { score: number; fps: number; toast?: string }
  goTo: (screen: Screen) => void
  setHud: (hud: Partial<UiState['hud']>) => void
}

export const useUiStore = create<UiState>((set) => ({
  screen: 'main-menu',
  hud: { score: 0, fps: 0 },
  goTo: (screen) => set({ screen }),
  setHud: (hud) => set((state) => ({ hud: { ...state.hud, ...hud } }))
}))
