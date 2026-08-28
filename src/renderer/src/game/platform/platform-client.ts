import type { AchievementResult, PlatformInfo } from '@shared/platform-types'

/**
 * Renderer-side handle onto the main-process PlatformProvider (see
 * src/main/platform/). Call `PlatformClient.unlockAchievement(id)` from
 * gameplay code the same way regardless of which store the build is
 * running under — the branching by store lives entirely in main.
 */
export const PlatformClient = {
  getInfo: (): Promise<PlatformInfo> => window.api.platform.getInfo(),
  unlockAchievement: (id: string): Promise<AchievementResult> =>
    window.api.platform.unlockAchievement(id),
  isAchievementUnlocked: (id: string): Promise<boolean> =>
    window.api.platform.isAchievementUnlocked(id)
}
