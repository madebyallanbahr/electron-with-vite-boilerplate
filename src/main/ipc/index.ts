import type { PlatformProvider } from '../platform/platform-service'
import type { SaveManager } from '../save/save-manager'
import { registerAppHandlers } from './app-handlers'
import { registerPlatformHandlers } from './platform-handlers'
import { registerSaveHandlers } from './save-handlers'

export function registerIpcHandlers(deps: {
  saveManager: SaveManager
  platformProvider: PlatformProvider
}): void {
  registerAppHandlers()
  registerSaveHandlers(deps.saveManager)
  registerPlatformHandlers(deps.platformProvider)
}
