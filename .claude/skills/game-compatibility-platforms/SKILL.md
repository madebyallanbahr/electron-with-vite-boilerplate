---
name: game-compatibility-platforms
description: Cross-OS packaging (electron-builder.yml), the storefront-agnostic PlatformProvider pattern (Steam/Epic/itch/local), save-version migration, and criteria for picking libraries that stay compatible with Electron's sandboxed context. Use when adding a storefront integration, packaging/build config changes, save-format changes, or evaluating a new dependency.
---

# Compatibility: platforms, storefronts, saves, libraries

## Cross-OS packaging

`electron-builder.yml` builds three independent target sets — win
(nsis + portable), mac (dmg + zip, x64+arm64), linux (AppImage + deb) —
via `pnpm package:win`/`package:mac`/`package:linux`
(`pnpm package:all` for all three). Mac/Windows builds are **unsigned** by
default (`dmg.sign: false`, no `CSC_LINK`) — expect Gatekeeper/SmartScreen
warnings until code-signing certs are added as CI secrets; that's a
deliberate scope boundary, not a bug. `publish: null` — no auto-updater is
wired up, since each storefront (Steam client, itch app, Epic launcher)
handles distribution/updates itself; only add a `publish:` block if you
need direct (non-store) auto-update on top of the GitHub Releases the CI
release workflow already produces.

Platform-specific runtime quirks get handled at the call site, not with
sweeping conditionals — see `src/main/index.ts`'s
`ELECTRON_WSL_GPU_FIX` block (WSL interop breaks Chromium's sandbox and
hardware WebGL) as the template: detect the specific broken environment,
apply the minimal targeted switch, leave native Windows/macOS/Linux runs
untouched.

## Storefront-agnostic platform layer

Gameplay code never imports a store SDK directly. The contract:

- `PlatformProvider` (`src/main/platform/platform-service.ts`) — every
  method **must** degrade to a safe no-op/false when the store isn't
  present, never throw.
- `detectProvider()` (`src/main/platform/detect-provider.ts`) picks the
  right implementation from env/argv sniffing (`GAME_STORE` override wins
  for local testing/CI), falling back to `LocalProvider`.
- `LocalProvider` (`src/main/platform/providers/local-provider.ts`) tracks
  achievements in memory — this is also the base class for stub providers
  like `SteamProvider`, so the game behaves identically with or without
  the real store SDK wired up.
- Renderer code calls `PlatformClient` (`game/platform/platform-client.ts`)
  → IPC → the main-process provider. Never add a second path to the same
  data.

**Adding a new storefront**: follow `steam-provider.ts`'s doc comment as
the template — extend `LocalProvider`, override `initialize()` to call the
SDK's real init, override the achievement methods once you actually have
the SDK, register a launch-detection function in `detect-provider.ts`.
Ship the stub (extending `LocalProvider`, no real SDK call yet) first if
the SDK integration itself is a later task — the rest of the game doesn't
need to know the difference.

## Save compatibility

`SaveData.version` (`@shared/save-types.ts`) + `SaveManager.migrate()`
(`src/main/save/save-manager.ts`) is the only sanctioned way the save
shape changes over time:

1. Bump `CURRENT_SAVE_VERSION`.
2. Add a branch in `migrate()` for the old version, transforming it toward
   the new shape (chain migrations if you skip multiple versions at once
   in dev — in production, migrate one step at a time per load so a save
   two versions behind still works).
3. Never remove an old migration branch while any shipped build could
   still hand you a save at that version.

Saves are local-JSON and storefront-independent by design (see the doc
comment in `save-manager.ts`) — if you add cloud saves (Steam Cloud,
Epic's), layer them on top (write local first, mirror to cloud) rather
than replacing local save I/O, so the game still works offline or outside
that store.

## Picking a library

Before adding a dependency, check:

- **Runs in Electron's contexts.** Main is Node; renderer is sandboxed
  Chromium (`webPreferences.sandbox: true`, see `window.ts`) with no
  direct Node access — a library that assumes either full Node APIs in
  the renderer, or a normal browser DOM in main, won't work as-is.
- **Native modules** (anything with prebuilt `.node` binaries) need
  rebuilding per Electron ABI — `postinstall` already runs
  `electron-builder install-app-deps` for this, but every native
  dependency adds a real cross-platform build/CI risk (does it actually
  ship prebuilds for win/mac/linux × x64/arm64?). Prefer a pure-JS/WASM
  alternative unless the native module is the whole point (e.g. a real
  Steam SDK binding).
- **Bundle/CDN-loadable vs. requires build config**: this project uses
  Vite/electron-vite — most modern ESM packages work with zero config;
  double-check CJS-only or Node-builtin-requiring packages against the
  preload's CJS-forced output (see the comment in
  `electron.vite.config.ts`'s `preload.build.rollupOptions`) before
  assuming it'll "just work" there.
- **License**: this is (or will be) a commercial/distributed game — avoid
  copyleft (GPL/AGPL) dependencies bundled into the shipped app unless
  you've deliberately checked that's acceptable for your distribution
  plan.
