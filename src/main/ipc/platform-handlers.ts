import { ipcMain } from 'electron'
import { IpcChannels } from '@shared/ipc-channels'
import type { AchievementResult, PlatformInfo } from '@shared/platform-types'
import type { PlatformProvider } from '../platform/platform-service'

export function registerPlatformHandlers(provider: PlatformProvider): void {
  ipcMain.handle(IpcChannels.platformGetInfo, (): PlatformInfo => provider.info)

  ipcMain.handle(
    IpcChannels.platformUnlockAchievement,
    async (_event, id: string): Promise<AchievementResult> => provider.unlockAchievement(id)
  )

  ipcMain.handle(
    IpcChannels.platformIsAchievementUnlocked,
    async (_event, id: string): Promise<boolean> => provider.isAchievementUnlocked(id)
  )
}
