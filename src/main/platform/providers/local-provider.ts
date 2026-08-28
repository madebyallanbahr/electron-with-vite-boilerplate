import type { PlatformProvider } from '../platform-service'
import type { AchievementResult, PlatformInfo } from '@shared/platform-types'

/**
 * Default provider used for dev builds, itch.io (which has no achievements
 * API of its own — the itch app just runs your executable), and any build
 * launched outside a recognized store. Achievements are tracked locally so
 * the rest of the game can call `unlockAchievement` unconditionally.
 */
export class LocalProvider implements PlatformProvider {
  readonly info: PlatformInfo
  private unlocked = new Set<string>()

  constructor(store: PlatformInfo['store'] = 'local', label = 'Local build') {
    this.info = { store, isStoreAuthenticated: false, label }
  }

  async initialize(): Promise<void> {
    // Nothing to authenticate — local/offline by design.
  }

  async unlockAchievement(id: string): Promise<AchievementResult> {
    this.unlocked.add(id)
    return { id, unlocked: true }
  }

  async isAchievementUnlocked(id: string): Promise<boolean> {
    return this.unlocked.has(id)
  }

  async shutdown(): Promise<void> {
    // no-op
  }
}
