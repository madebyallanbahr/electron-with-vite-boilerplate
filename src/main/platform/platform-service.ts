import type { AchievementResult, PlatformInfo } from '@shared/platform-types'

/**
 * A storefront adapter. Every method must be safe to call even when the
 * store isn't actually present (e.g. running a dev build, or a Steam build
 * launched outside Steam) — implementations degrade to no-ops rather than
 * throwing, so the game logic never has to branch on "which store am I on".
 */
export interface PlatformProvider {
  readonly info: PlatformInfo
  initialize(): Promise<void>
  unlockAchievement(id: string): Promise<AchievementResult>
  isAchievementUnlocked(id: string): Promise<boolean>
  shutdown(): Promise<void>
}
