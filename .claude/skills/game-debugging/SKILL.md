---
name: game-debugging
description: How to debug this Electron+Pixi.js game — DevTools access for main/renderer/preload, the WSL GPU-fix pattern for platform-specific launch failures, diagnosing ECS/scene/IPC/save issues, and reading Playwright e2e failures. Use when something crashes, misbehaves, fails to launch, or a test fails and you need to find out why.
---

# Debugging

## Two separate processes, two separate debuggers

Electron main (Node) and renderer (Chromium) are different processes with
different tools — figure out which side a bug is on before reaching for
either:

- **Renderer** (React/Pixi/game code): a dev build
  (`pnpm dev`/`pnpm dev:watch`) opens with DevTools reachable the normal
  Chrome way; `console.log`/breakpoints/the Performance tab all work
  exactly like a browser tab, because it is one. Framework errors (React,
  Pixi) surface here.
- **Main** (`src/main/**`, `save/`, `platform/`, `ipc/*-handlers.ts`):
  runs as plain Node — `console.log`/`console.error` go to the terminal
  `pnpm dev` is running in, not DevTools. For breakpoints, launch via
  VS Code's Node debugger attached to the Electron binary, or add
  `--inspect` to the electron launch args temporarily.
- **Preload**: errors here are easy to miss — a thrown error in
  `src/preload/index.ts` can silently break every `window.api.*` call
  without an obvious stack trace pointing at preload. If `window.api` is
  `undefined` in the renderer, check the preload script's own console
  output (DevTools console still shows preload-context errors) before
  assuming the bug is in main or renderer.

## IPC issues

Symptom: a `window.api.*` call hangs, returns `undefined`, or throws
"channel not found". Check, in order:

1. Is the channel actually in `@shared/ipc-channels.ts`'s `IpcChannels`?
   (Never a raw string on either end — see `CLAUDE.md`'s IPC rule.)
2. Is a handler registered for it in `src/main/ipc/*-handlers.ts` and
   wired into `registerIpcHandlers` (`ipc/index.ts`)? A channel with no
   `ipcMain.handle` registered is the most common cause of a hang.
3. Does the preload wrapper (`src/preload/index.ts`) actually expose it on
   `window.api`, using the same channel constant?

## Platform-launch failures (WSL, sandbox, GPU)

`src/main/index.ts`'s `ELECTRON_WSL_GPU_FIX` block is the reference
pattern for "Electron won't even launch / renders blank on this specific
environment": WSL interop breaks Chromium's OS sandbox (all child
processes die with `launch-failed`) and hardware WebGL context creation.
If you hit an analogous environment-specific launch failure (a particular
Linux distro's sandbox, a CI runner, a specific GPU driver):

1. Reproduce with the app's own log output first — Electron crash reasons
   (`launch-failed`, GPU process crashes) show up in the terminal
   `pnpm dev` runs in.
2. Scope the fix to the detected environment only (an env var check, like
   `ELECTRON_WSL_GPU_FIX`), never a global `--no-sandbox` — that flag
   genuinely reduces security and should never apply to a real
   Windows/macOS/Linux end-user launch, only known-broken dev/CI contexts.
   (`e2e/app.spec.ts` does this deliberately for the CI runner — see
   `game-compatibility-platforms` for the general pattern.)

## ECS / scene bugs

- **Nothing renders / entity invisible**: check the entity has both
  `Position` and `Display` (required by `RenderSyncSystem`'s query) — a
  common mistake is creating a `Sprite`/`Container` and adding it to
  `this.container` directly without ever wrapping it in a `Display`
  component, which decouples it from `Position` updates permanently.
- **A system doesn't seem to run**: check `priority` ordering
  (`world.addSystem` sorts by it) — a system reading a component that a
  later-priority system hasn't set yet this frame will silently use last
  frame's stale value. `PlayerInputSystem`(0) →
  `PhysicsSystem`(10) → `RenderSyncSystem`(20) in `PlayScene.ts` is the
  reference ordering.
- **Stale state after scene switch**: `SceneManager.popImmediate()` calls
  `scene.onExit()`, which clears the `World` and destroys the container —
  if something still references an entity/component from a popped scene,
  that's the bug, not a Pixi issue. Add logging in `onExit`/`onEnter`
  temporarily to confirm the scene stack transition itself is where
  things went wrong before debugging deeper.
- Isolate suspected pure-logic bugs (physics/collision math, timers) with
  a quick Vitest test before chasing them through the full running game —
  see `game-logic-ecs-tdd`; it's almost always faster to reproduce math
  bugs in a unit test than by playtesting.

## Save bugs

`SaveManager.load()` (`src/main/save/save-manager.ts`) already swallows
read/parse errors and returns `createEmptySave()` — so a "my save
disappeared" report usually means the file was there but `migrate()`
threw or produced an unexpected shape, not that the file went missing.
Log the raw file content (`app.getPath('userData')`'s `saves/save.json`)
before assuming data loss.

## Reading Playwright e2e failures

`pnpm test:e2e` failures include a trace/screenshot when retried — check
`playwright-report/` (or the `playwright-report` artifact uploaded by
`ci.yml`) rather than just the terminal summary. A failure at
`app.firstWindow()`/`waitForLoadState` almost always means the app failed
to boot at all (check for a main-process crash, per the sections above)
rather than a genuine assertion mismatch — read the Electron
stdout/stderr Playwright captures alongside the trace, not just the
Playwright error message.
