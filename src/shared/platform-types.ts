/**
 * Storefront-agnostic platform contract. The game never talks to Steam,
 * itch.io, or Epic APIs directly — it talks to this interface, and one
 * concrete provider is selected at startup based on how the build was
 * launched. See src/main/platform/ for the implementations.
 */
export type StoreId = 'steam' | 'epic' | 'itch' | 'local'

export interface PlatformInfo {
  store: StoreId
  /** True when running a build that ships with real store credentials wired up. */
  isStoreAuthenticated: boolean
  /** Human-readable label, e.g. "Steam", "itch.io", "Epic Games Store", "Local build". */
  label: string
}

export interface AchievementResult {
  id: string
  unlocked: boolean
}
