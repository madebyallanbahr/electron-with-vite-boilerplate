import type { SaveData } from '@shared/save-types'

/**
 * The game's only touchpoint with persistence. It talks to `window.api`
 * (exposed by the preload script), never to Node's `fs` directly — the
 * renderer has no filesystem access by design (see webPreferences in
 * src/main/window.ts). Swap this file's internals for a different backend
 * (cloud save, IndexedDB fallback for a future web build) without
 * touching any scene/system that calls it.
 */
export const SaveBridge = {
  load: (): Promise<SaveData> => window.api.save.load(),
  write: (data: SaveData): Promise<void> => window.api.save.write(data),
  reset: (): Promise<void> => window.api.save.reset()
}
