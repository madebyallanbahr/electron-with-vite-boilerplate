import { LocalProvider } from './local-provider'

/**
 * Steam adapter.
 *
 * This ships as a structural stub: achievement state is tracked the same
 * way LocalProvider does it, so the game works identically with or without
 * Steam. To wire up real Steam features:
 *
 *   1. `pnpm add steamworks.js` (or `greenworks` for older Electron ABIs).
 *   2. In `initialize()`, call the SDK's init function with your App ID and
 *      set `this.info.isStoreAuthenticated = true` on success.
 *   3. In `unlockAchievement`/`isAchievementUnlocked`, call the SDK's
 *      achievement APIs instead of the in-memory Set.
 *   4. Drop a `steam_appid.txt` (containing your App ID) next to the built
 *      executable for local testing outside the Steam client.
 *
 * Detection (see detect-provider.ts) looks for the `SteamAppId` env var
 * Steam injects when it launches your game, so this provider is only
 * selected when actually running under Steam.
 */
export class SteamProvider extends LocalProvider {
  constructor() {
    super('steam', 'Steam')
  }

  override async initialize(): Promise<void> {
    await super.initialize()
    // TODO: real SteamAPI_Init() call goes here once steamworks.js is added.
  }
}

export function isLaunchedFromSteam(env: NodeJS.ProcessEnv): boolean {
  return Boolean(env.SteamAppId ?? env.SteamGameId)
}
