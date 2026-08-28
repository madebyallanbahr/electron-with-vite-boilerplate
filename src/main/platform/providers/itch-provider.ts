import { LocalProvider } from './local-provider'

/**
 * itch.io adapter.
 *
 * itch.io has no achievements/cloud-save API — the itch app (and butler)
 * just installs and runs your executable, so this is functionally the
 * LocalProvider with a different label. Kept as its own class so
 * `PlatformInfo.store === 'itch'` is available to the renderer (e.g. to
 * hide a "View on Steam" link, or show itch-specific UI) without the main
 * process needing an extra branch.
 */
export class ItchProvider extends LocalProvider {
  constructor() {
    super('itch', 'itch.io')
  }
}

export function isLaunchedFromItch(env: NodeJS.ProcessEnv): boolean {
  // The itch app sets these for games launched through it. Treat as a soft
  // signal — override with GAME_STORE=itch for guaranteed detection in CI.
  return Boolean(env.ITCHIO_API_KEY ?? env.ITCHIO_APP_ID ?? env.ITCHIO_CAVE_ID)
}
