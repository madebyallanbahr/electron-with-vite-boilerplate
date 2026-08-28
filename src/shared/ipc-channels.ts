/**
 * Every IPC channel name lives here as a single source of truth, shared by
 * the main process (registers handlers), the preload script (bridges them),
 * and the renderer (calls them). Adding a channel means touching this file
 * plus the two "spokes" (main handler + preload wrapper) — never invoke
 * `ipcRenderer.invoke('some-string')` directly from renderer code.
 */
export const IpcChannels = {
  saveGame: 'save:write',
  loadGame: 'save:read',
  deleteSave: 'save:delete',

  platformGetInfo: 'platform:get-info',
  platformUnlockAchievement: 'platform:unlock-achievement',
  platformIsAchievementUnlocked: 'platform:is-achievement-unlocked',

  appGetVersion: 'app:get-version'
} as const

export type IpcChannel = (typeof IpcChannels)[keyof typeof IpcChannels]
