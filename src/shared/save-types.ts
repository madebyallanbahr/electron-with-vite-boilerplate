/**
 * Shape of a save file. Extend `SaveData['payload']` per-game; keep
 * `version` bumped and add a migration step in save-manager.ts when the
 * shape changes so old saves don't silently break.
 */
export interface SaveData {
  version: number
  updatedAt: string
  payload: {
    level: string
    score: number
    unlockedAchievements: string[]
  }
}

export const CURRENT_SAVE_VERSION = 1

export function createEmptySave(): SaveData {
  return {
    version: CURRENT_SAVE_VERSION,
    updatedAt: new Date().toISOString(),
    payload: {
      level: 'boot',
      score: 0,
      unlockedAchievements: []
    }
  }
}
