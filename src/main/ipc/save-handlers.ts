import { ipcMain } from 'electron'
import { IpcChannels } from '@shared/ipc-channels'
import type { SaveData } from '@shared/save-types'
import type { SaveManager } from '../save/save-manager'

export function registerSaveHandlers(saveManager: SaveManager): void {
  ipcMain.handle(IpcChannels.loadGame, async (): Promise<SaveData> => saveManager.load())

  ipcMain.handle(IpcChannels.saveGame, async (_event, data: SaveData): Promise<void> => {
    await saveManager.save(data)
  })

  ipcMain.handle(IpcChannels.deleteSave, async (): Promise<void> => {
    await saveManager.delete()
  })
}
