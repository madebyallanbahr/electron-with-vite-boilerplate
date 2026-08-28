import { app, ipcMain } from 'electron'
import { IpcChannels } from '@shared/ipc-channels'

export function registerAppHandlers(): void {
  ipcMain.handle(IpcChannels.appGetVersion, (): string => app.getVersion())
}
