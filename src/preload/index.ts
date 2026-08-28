import { contextBridge, ipcRenderer } from 'electron'
import { IpcChannels } from '@shared/ipc-channels'
import type { AchievementResult, PlatformInfo } from '@shared/platform-types'
import type { SaveData } from '@shared/save-types'

const api = {
  app: {
    getVersion: (): Promise<string> => ipcRenderer.invoke(IpcChannels.appGetVersion)
  },
  save: {
    load: (): Promise<SaveData> => ipcRenderer.invoke(IpcChannels.loadGame),
    write: (data: SaveData): Promise<void> => ipcRenderer.invoke(IpcChannels.saveGame, data),
    reset: (): Promise<void> => ipcRenderer.invoke(IpcChannels.deleteSave)
  },
  platform: {
    getInfo: (): Promise<PlatformInfo> => ipcRenderer.invoke(IpcChannels.platformGetInfo),
    unlockAchievement: (id: string): Promise<AchievementResult> =>
      ipcRenderer.invoke(IpcChannels.platformUnlockAchievement, id),
    isAchievementUnlocked: (id: string): Promise<boolean> =>
      ipcRenderer.invoke(IpcChannels.platformIsAchievementUnlocked, id)
  }
}

export type GameApi = typeof api

contextBridge.exposeInMainWorld('api', api)
