import { LocalProvider } from './local-provider'

/**
 * Epic Games Store adapter.
 *
 * Structural stub, same shape as SteamProvider. To wire up real EOS
 * (Epic Online Services) features:
 *
 *   1. `pnpm add @nodefactory-eos/sdk` (or the official EOS SDK bindings
 *      you have access to via the Epic Dev Portal — EOS is not npm-public,
 *      you download it from your Epic dev account).
 *   2. In `initialize()`, call `EOS_Platform_Create` with your product/
 *      sandbox/deployment IDs, then `EOS_Achievements_UnlockAchievements`
 *      instead of the in-memory Set.
 *   3. EGS launches your game with `-epicportal`/`-EpicPortal` and
 *      `-AUTH_*` args rather than an env var — detection below reads argv.
 */
export class EpicProvider extends LocalProvider {
  constructor() {
    super('epic', 'Epic Games Store')
  }

  override async initialize(): Promise<void> {
    await super.initialize()
    // TODO: real EOS_Platform_Create() call goes here once the EOS SDK is added.
  }
}

export function isLaunchedFromEpic(argv: string[]): boolean {
  return argv.some((arg) => /^-epicportal$/i.test(arg) || arg.startsWith('-AUTH_'))
}
