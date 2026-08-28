# Electron + Vite 2D Game Boilerplate

A production-shaped starting point for a 2D game shipped as a desktop app:
**Electron** for the shell, **Vite** (via `electron-vite`) for builds/HMR,
**PixiJS** for rendering, **React** for menus/HUD, and a small
**scene + ECS** game architecture underneath — plus a storefront-agnostic
platform layer so the same build runs on Steam, itch.io, Epic Games Store,
or standalone, without the game ever branching on "which store am I on".

## Stack

| Layer          | Choice                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------- |
| Shell / build  | Electron 43, `electron-vite` (Vite for main/preload/renderer)                            |
| Game rendering | PixiJS 8 (WebGL/Canvas), hand-rolled Scene manager + lightweight ECS                     |
| Menus / HUD    | React 19 + Zustand (screen state only — gameplay state lives in the ECS)                 |
| Language       | TypeScript, strict mode, project references (`tsconfig.node.json` / `tsconfig.web.json`) |
| Packaging      | `electron-builder` → NSIS/portable (Win), dmg/zip (mac), AppImage/deb (Linux)            |
| Lint / format  | ESLint (flat config) + Prettier                                                          |

## Getting started

```bash
pnpm install   # also downloads the Electron binary + rebuilds native deps
pnpm dev       # launches the app with HMR
```

> **Linux/WSL note:** Electron needs a handful of Chromium runtime shared
> libraries the base OS may not have (`libnspr4`, `libnss3`,
> `libatk-bridge2.0-0`, `libgbm1`, `libasound2`, `libgtk-3-0`, …). If
> `pnpm dev` fails with `error while loading shared libraries`, install
> them once: `sudo apt-get install libnspr4 libnss3 libatk1.0-0t64
libatk-bridge2.0-0t64 libcups2t64 libdrm2 libgbm1 libasound2t64
libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2
libxrender1 libgtk-3-0t64`.

Other scripts:

```bash
pnpm typecheck   # tsc --noEmit, main+preload and renderer separately
pnpm lint        # eslint, zero warnings allowed
pnpm format      # prettier --write
pnpm build       # electron-vite build -> out/
pnpm package:dir # unpacked build for the current OS (steam/itch input)
pnpm package:win # pnpm package:mac / pnpm package:linux
```

## Project structure

```
src/
  main/            Electron main process
    index.ts          app lifecycle, single-instance lock, wiring
    window.ts          BrowserWindow creation (security baseline lives here)
    ipc/                one file per IPC concern, registered from ipc/index.ts
    platform/           storefront abstraction (see below)
    save/               local save-file persistence
  preload/            contextBridge — the *only* API surface the renderer sees
  shared/             types + IPC channel names, imported by all three sides
  renderer/
    index.html
    public/assets/      drop real art/audio here
    src/
      main.tsx, App.tsx     React entry + screen router
      app/                  screens/components/state — the React shell
      game/                 PixiJS game, framework-agnostic of React
        core/                 Game, SceneManager, Scene, EventBus, InputManager, Time, AssetLoader
        ecs/                  World, components, systems/
        entities/             entity factory functions
        scenes/               BootScene -> PreloadScene -> PlayScene
        physics/              AABB collision helpers
        config/               tuning constants
        save/, platform/      renderer-side bridges to preload's window.api
```

### Why a scene/ECS split instead of "just Pixi"

- **Scenes** (`game/core/Scene.ts`, `SceneManager.ts`) own their own Pixi
  `Container` and ECS `World`. `SceneManager` is a stack, so you can
  `switchTo` (menu → gameplay) or `push`/`pop` a scene on top without
  tearing the one below down. Only the top scene ticks.
- **ECS** (`game/ecs/`) keeps data (`components.ts`) and behaviour
  (`ecs/systems/*`) separate: `PlayerInputSystem` → `PhysicsSystem` →
  `RenderSyncSystem`, run in that priority order every tick. It's a
  hand-rolled ~150-line store, not a library — swap in `bitecs`/`miniplex`
  later if you outgrow it; nothing above the `World`/`System` contract has
  to change.
- **React never touches game internals**, and the game never imports
  React. The only channel between them is `game/core/EventBus.ts`
  (`score-changed`, `pause-requested`, `achievement-unlocked`) — see
  `GameScreen.tsx` for where they're wired together. This means the game
  loop's performance isn't at the mercy of React's render cycle.

The demo in `PlayScene.ts` (gravity, a moving box, two static platforms) is
a reference for wiring the pieces together, not a real level — replace it.

## The platform layer (Steam / itch.io / Epic / anywhere else)

The game calls `PlatformClient.unlockAchievement(id)`
(`game/platform/platform-client.ts`) → IPC → the main process's
`PlatformProvider` (`main/platform/platform-service.ts`), and never knows
which store it's running under. `detectProvider()`
(`main/platform/detect-provider.ts`) picks a provider at launch:

| Store | Detected via                                   | Provider file                 |
| ----- | ---------------------------------------------- | ----------------------------- |
| Steam | `SteamAppId`/`SteamGameId` env vars Steam sets | `providers/steam-provider.ts` |
| Epic  | `-epicportal`/`-AUTH_*` launch args EGS sets   | `providers/epic-provider.ts`  |
| itch  | itch app env vars (soft signal)                | `providers/itch-provider.ts`  |
| local | fallback — dev builds, direct downloads        | `providers/local-provider.ts` |

Override detection explicitly with `GAME_STORE=steam|epic|itch|local` (set
it in a store's launch config, or for local testing). All four providers
ship as **structural stubs**: achievements are tracked the same way
locally, so the game behaves identically everywhere. Each provider file
has a comment describing exactly what real SDK calls (`steamworks.js`,
Epic's EOS SDK) go where — add them only for the store(s) you actually
ship to. itch.io has no achievements/cloud-save API of its own, so its
provider is intentionally just a relabeled local one.

Saves (`main/save/save-manager.ts`) are a local JSON file under Electron's
per-OS `userData` directory, independent of all of this — if you add Steam
Cloud later, mirror the local file rather than replacing it, so the game
still works offline or outside Steam.

## Packaging for each storefront

`electron-builder.yml` is set up so one config produces what every
storefront wants — see the comment block at the top of that file:

- **Steam** — SteamPipe uploads a directory build. `pnpm package:dir`,
  then point `app_build.vdf` at `release/<platform>-unpacked`.
- **itch.io** — `butler push` accepts the same directory build, or the
  `AppImage`/`zip` targets.
- **Epic Games Store** — accepts a Windows installer the same way Steam
  does; use the `nsis` target and submit it through the Epic Dev Portal.
- **Anywhere else** (your own site, GOG, Humble…) — the `nsis`/`dmg`/
  `AppImage` installers are standard, store-agnostic artifacts.

`build/icon.png` is a generated placeholder (electron-builder
auto-converts one square PNG into `.ico`/`.icns`/Linux icon sets) —
replace it with real artwork before shipping.

## Security baseline

`src/main/window.ts` sets `contextIsolation: true`, `nodeIntegration:
false`, `sandbox: true`, and a strict `Content-Security-Policy` in
`renderer/index.html`. The preload script (`src/preload/index.ts`) is the
_only_ bridge to Node/Electron APIs, exposed as a fully-typed
`window.api` (see `src/preload/index.d.ts`) — don't relax these to reach
for a Node API from the renderer; add an IPC channel in `src/main/ipc/`
instead. Note the preload build is forced to CommonJS in
`electron.vite.config.ts`: sandboxed preload scripts can't load ESM, even
though this project is `"type": "module"` everywhere else.
