# electron-vite-2d-game-boilerplate

Electron + Vite boilerplate for 2D games: a hand-rolled ECS game
architecture (PixiJS renderer) inside a thin React shell, plus a
storefront-agnostic platform layer (Steam / Epic / itch.io / local).

## Architecture map

- `src/main/` — Electron main process (Node context). Window creation
  (`window.ts`), IPC handler registration (`ipc/`), the local save system
  (`save/save-manager.ts`), and the storefront `PlatformProvider`
  implementations (`platform/`).
- `src/preload/` — contextBridge scripts. The **only** place allowed to
  call `ipcRenderer` — renderer code always goes through
  `window.api.*` instead.
- `src/renderer/` — the web app. `src/app/` is the React shell (screens,
  the `ui-store` screen-state store); `src/game/` is plain TypeScript/Pixi
  game code that knows nothing about React (`core/`, `ecs/`, `scenes/`,
  `entities/`, `physics/`, `platform/`).
- `src/shared/` — types and constants imported by more than one process
  (`ipc-channels.ts`, `platform-types.ts`, `save-types.ts`). Adding an IPC
  channel means touching this file plus its two "spokes" (main handler +
  preload wrapper) — never call `ipcRenderer.invoke('some-string')`
  directly from renderer code.
- Path aliases (see `electron.vite.config.ts` / `tsconfig.*.json`):
  `@shared`, `@main`, `@renderer`, `@game`.

## Key patterns

- **ECS**: entities are numeric ids, components are plain data classes
  (`ecs/components.ts`), behaviour lives only in `System`s
  (`ecs/systems/`), ordered by `priority` (see `PlayerInputSystem` →
  `PhysicsSystem` → `RenderSyncSystem` in `PlayScene.ts`). Never put logic
  in a component or view state in a system.
- **Scenes**: `Scene` owns one `World` + one Pixi `Container`;
  `SceneManager` is a stack (`switchTo`/`push`/`pop`). Add gameplay by
  writing a new `Scene`, not by touching `SceneManager`/`Game`.
- **React/Pixi seam**: `GameScreen.tsx` is the _only_ component that knows
  about `Game`. `ui-store` holds only navigation state (`Screen`);
  gameplay data (score, HUD, achievements...) crosses into React solely
  through `game.events` (`EventBus.ts`), never by having React read Pixi
  state directly.
- **Platform layer**: gameplay code always talks to `PlatformClient`
  (renderer) → IPC → a `PlatformProvider` (main), never to a store SDK
  directly. `detectProvider()` picks the implementation; every provider
  method must degrade to a safe no-op when the store isn't actually
  present.
- **Saves**: `SaveData.version` + `SaveManager.migrate()` — bump
  `CURRENT_SAVE_VERSION` and add a migration step whenever the save shape
  changes; never break old saves silently.

## Testing

- Unit tests (Vitest) live **next to** the file they test:
  `foo.ts` → `foo.test.ts`. Prefer testing pure logic (ECS system math,
  `@shared` helpers) over anything touching Pixi/Electron directly — see
  `src/renderer/src/game/physics/aabb.test.ts` as the template.
  `pnpm test` / `pnpm test:coverage`.
- E2E tests (Playwright + `_electron`) live in `e2e/` and drive the real
  built app (`out/main/index.js`) — run `pnpm build` first, then
  `pnpm test:e2e` (`xvfb-run -a pnpm test:e2e` on headless Linux).
- `pnpm lint` / `pnpm typecheck` / `pnpm format:check` — all run in CI
  (`.github/workflows/ci.yml`) on every push/PR; `release.yml` only cuts a
  GitHub Release with platform installers after CI passes on `main`
  (semantic-release — see `.releaserc.json`).

## Game-dev topic skills

Deeper, topic-specific guidance lives in `.claude/skills/`:

- `game-assets-sprites` — sprite/texture-atlas pipeline via Pixi's
  `Assets` API and `AssetLoader.ts`.
- `game-audio-fx` — wiring an audio engine and gameplay FX/juice through
  `EventBus`.
- `game-logic-ecs-tdd` — adding Components/Systems, TDD workflow for
  gameplay math.
- `game-input-control` — extending `InputManager`, gamepad, remapping.
- `game-ux-design` — UI/UX conventions for the React shell, game feel,
  accessibility.
- `game-compatibility-platforms` — cross-OS packaging, storefront
  providers, save migration, library-selection criteria.
- `game-rendering-postfx-perf` — post-processing/filters, draw-call &
  batching perf, profiling.
- `game-debugging` — process-by-process debugging (main/renderer/preload),
  IPC/ECS/save/e2e failure triage.
