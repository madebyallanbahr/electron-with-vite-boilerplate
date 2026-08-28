import { app, BrowserWindow, session } from 'electron'
import { registerIpcHandlers } from './ipc'
import { detectProvider } from './platform/detect-provider'
import type { PlatformProvider } from './platform/platform-service'
import { SaveManager } from './save/save-manager'
import { createMainWindow } from './window'

// When the native win32 Electron binary is launched via WSL interop (see
// `pnpm electron:win` / the `dev:wsl-win` script), Chromium's OS-level
// sandbox fails to spawn *any* child process (GPU, renderer, utility) —
// they all die with reason "launch-failed". `--no-sandbox` fixes it.
// Only applied in that specific scenario — native Windows/macOS/Linux
// runs keep the real Chromium sandbox.
if (process.env.ELECTRON_WSL_GPU_FIX === '1') {
  app.commandLine.appendSwitch('no-sandbox')
  // Hardware WebGL context creation also fails silently in this launch
  // mode (Pixi falls back to the software CanvasRenderer). Let Chromium
  // fall back to SwiftShader (software WebGL) instead of failing.
  app.commandLine.appendSwitch('enable-unsafe-swiftshader')
}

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
