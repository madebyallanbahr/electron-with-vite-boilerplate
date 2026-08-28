import type { PlatformProvider } from './platform-service'
import { LocalProvider } from './providers/local-provider'
import { SteamProvider, isLaunchedFromSteam } from './providers/steam-provider'
import { EpicProvider, isLaunchedFromEpic } from './providers/epic-provider'
import { ItchProvider, isLaunchedFromItch } from './providers/itch-provider'
import type { StoreId } from '@shared/platform-types'

/**
 * Picks the right PlatformProvider for how this process was actually
 * launched. `GAME_STORE` is an explicit override (set it in a store's
 * launch config, or for local testing/CI) and always wins; otherwise we
 * sniff env vars / argv each store's launcher tends to set.
 */
export function detectProvider(
  env: NodeJS.ProcessEnv = process.env,
  argv: string[] = process.argv
): PlatformProvider {
  const override = env.GAME_STORE as StoreId | undefined
  if (override === 'steam') return new SteamProvider()
  if (override === 'epic') return new EpicProvider()
  if (override === 'itch') return new ItchProvider()
  if (override === 'local') return new LocalProvider()

  if (isLaunchedFromSteam(env)) return new SteamProvider()
  if (isLaunchedFromEpic(argv)) return new EpicProvider()
  if (isLaunchedFromItch(env)) return new ItchProvider()

  return new LocalProvider()
}
