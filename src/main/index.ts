import { app, BrowserWindow, session } from 'electron'
import { registerIpcHandlers } from './ipc'
import { detectProvider } from './platform/detect-provider'
import type { PlatformProvider } from './platform/platform-service'
import { SaveManager } from './save/save-manager'
import { createMainWindow } from './window'

let platformProvider: PlatformProvider | undefined

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    const [existing] = BrowserWindow.getAllWindows()
    if (existing) {
      if (existing.isMinimized()) existing.restore()
      existing.focus()
    }
  })

  app.whenReady().then(async () => {
    session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => {
      callback(false)
    })

    platformProvider = detectProvider()
    await platformProvider.initialize()

    const saveManager = new SaveManager()
    registerIpcHandlers({ saveManager, platformProvider })

    createMainWindow()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
    })
  })

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })

  app.on('will-quit', () => {
    void platformProvider?.shutdown()
  })
}
