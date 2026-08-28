---
name: game-rendering-postfx-perf
description: Rendering, post-processing (Pixi filters), and performance/optimization for this Electron+Pixi.js boilerplate — draw-call/batching concerns, the fixed render pipeline (Application/ticker), where to add screen-space FX, and how to profile. Use when adding visual post-processing/shaders/filters, tuning rendering performance, reducing draw calls, or investigating frame-rate/GPU issues.
---

# Rendering, post-processing & performance

## The render pipeline as it exists today

`Game.mount()` (`game/core/Game.ts`) creates one `Application` with
`antialias: false`, `preference: 'webgl'`, `resizeTo: container`. One
ticker callback drives everything per frame, in this order:
`Time.tick()` → `SceneManager.update()` (which runs the active `Scene`'s
`World.update()`, i.e. all ECS systems by `priority`) → `InputManager.endFrame()`.
Pixi's own render call happens automatically as part of `Application`'s
internal ticker — you don't call `render()` yourself. Any new
system/effect that needs to run every frame belongs in this same
`World`/`System` pipeline (see `game-logic-ecs-tdd`), not a second ad-hoc
`requestAnimationFrame` loop.

## Post-processing / screen-space FX

Nothing is wired up yet. To add filters (bloom, CRT, chromatic
aberration, color grading, ...):

1. `pnpm add pixi-filters` (the community filter pack — vignette, bloom,
   CRT, glitch, etc. — vs. hand-writing GLSL) unless you need something
   genuinely custom.
2. Apply filters at the **stage** or **scene-container** level
   (`this.container.filters = [...]` inside a `Scene`, or
   `game.app.stage.filters` for something global like a global
   color-grade/vignette), not per-sprite unless the effect is truly
   local to one entity (per-sprite filters multiply GPU cost by entity
   count).
3. Keep the filter list itself out of `RenderSyncSystem` — that system's
   contract is strictly "copy `Position` onto `Display.view`"
   (see `game-logic-ecs-tdd`). Toggle filters from wherever the
   triggering event lives (an `EventBus` listener, same pattern as
   `game-audio-fx`'s FX triggers), or from a dedicated small
   `PostFxManager` singleton (mirrors `AssetLoader`'s shape) if a filter
   needs continuous per-frame parameter updates (e.g. animated
   chromatic-aberration intensity) — give that manager its own
   low-priority `System` (after `RenderSyncSystem`) rather than reading
   Pixi state from inside a gameplay system.
4. Filters are real GPU cost — profile before/after (see below) any time
   you add one, especially on stage-level filters that run every frame
   regardless of what's on screen.

## Performance: batching and draw calls

Pixi batches automatically, but a few things in this codebase's shape
affect it directly:

- **One `Sprite`/`Container` per entity via `Display`** — fine at "a few
  hundred entities" (the scale `World.ts`'s doc comment explicitly
  targets), but each unique texture, blend mode, or filter on a sprite
  breaks the batch. Keep gameplay sprites on one shared spritesheet (see
  `game-assets-sprites`) specifically so they batch together.
- **`antialias: false`** is already set for pixel-art-style perf — don't
  flip it on globally for one effect; scope antialiasing to a specific
  filter/sprite if you need it somewhere.
- **Static geometry**: `Graphics` objects rebuilt every frame (as
  `PreloadScene`'s progress bar does, intentionally, since it's
  short-lived) are fine for a loading bar, expensive for permanent
  scenery — build static `Graphics`/sprites once and only mutate
  `position`/`scale`/`tint`, not re-issue draw commands per frame.
- **Off-screen entities**: this ECS has no culling built in — `World.query`
  iterates every entity with matching components regardless of whether
  it's on screen. If a level grows beyond what fits in view at once, add
  a culling check (skip `RenderSyncSystem`/expensive systems for entities
  outside `game.app.screen` bounds) rather than relying on Pixi to skip
  off-screen draws for you.

## Profiling

- `Time.fps` (`game/core/Time.ts`) is already surfaced in the HUD
  (`GameScreen.tsx`, polled every 500ms) — the fastest first signal for
  "did that change regress frame rate", already wired up, no setup needed.
- For real GPU/draw-call profiling, run a dev build
  (`pnpm dev`/`pnpm dev:watch`) and use Chrome DevTools' Performance tab
  against the renderer (Electron's renderer is a real Chromium process —
  `View > Toggle Developer Tools` from a dev build works exactly like a
  regular Chrome tab) or `PIXI.Ticker` timing via `app.ticker.deltaMS`.
  Don't profile a packaged/production build for this — dev builds keep
  source maps and unminified Pixi for readable stack traces.
- When perf work changes gameplay timing/physics feel, re-check
  `game-logic-ecs-tdd`'s note on fixed vs. variable timestep — capping
  frame time (`Time.MAX_DELTA_SECONDS`) already prevents a slow frame from
  causing a huge physics step, but doesn't make simulation frame-rate
  independent; don't assume perf fixes are physics-neutral.
