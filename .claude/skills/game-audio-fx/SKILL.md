---
name: game-audio-fx
description: How to add an audio engine and gameplay FX/juice (screen shake, hit-stop, particles, SFX, music) to this Electron+Pixi.js boilerplate, wired through the existing EventBus instead of coupled into ECS systems. Use when adding sound, music, particle effects, screen shake, hit-stop, or any game-feel/juice work.
---

# Audio & FX

## No audio engine is wired up yet — this is how to add one

This boilerplate ships with no audio dependency by design (keep the
starter lean). To add sound:

1. `pnpm add @pixi/sound` (simplest — integrates with the `Assets`
   bundles you already have in `AssetLoader.ts`, same loader/cache) **or**
   `pnpm add howler` (more control over spatial/streaming audio, not
   Pixi-coupled). Prefer `@pixi/sound` unless you specifically need
   Howler's features — one less loading pipeline to maintain.
2. Register audio files as `Assets` bundle entries exactly like sprites
   (see `game-assets-sprites`) — `@pixi/sound` registers itself as a Pixi
   asset loader parser, so `{ alias: 'jump-sfx', src: 'assets/sfx/jump.mp3' }`
   in a bundle "just works" with `AssetLoader.loadBundle`.
3. Add a thin `game/audio/AudioManager.ts` (mirrors `AssetLoader.ts`'s
   shape: a small object, not a class hierarchy) exposing `playSfx(id)` /
   `playMusic(id)` / `setVolume(bus, value)`. Keep it a singleton like
   `AssetLoader`, not a component — sound isn't per-entity state.
4. Wire the settings volume slider (`SettingsScreen.tsx` already has a
   placeholder `volume` state) to `AudioManager.setVolume` once it exists.

## Trigger audio/FX through `EventBus`, never inside a System

The existing pattern (see `PlayScene.ts`) is: gameplay logic emits a typed
event, and something outside the ECS reacts to it. Do the same for
audio/FX instead of importing an audio/particle module into a `System`:

```ts
// in EventBus.ts's GameEvents:
'player-jumped': undefined
'player-hit': { damage: number }

// in the System that detects the jump (e.g. PlayerInputSystem or a new one):
this.game.events.emit('player-jumped', undefined)

// wherever you wire reactions (a small AudioManager/FxManager subscribing
// once, similar to how GameScreen.tsx subscribes to score-changed):
game.events.on('player-jumped', () => AudioManager.playSfx('jump'))
```

This keeps Systems pure and testable (see `game-logic-ecs-tdd`) — a
`PlayerInputSystem` test never needs to mock an audio engine.

## FX/juice checklist

Cheap, high-impact additions once the above plumbing exists, roughly in
order of effort:

- **Hit-stop**: briefly pause `game.time`/physics integration (a few ms)
  on impactful events (`player-hit`, landing hard). Implement as a
  System-level check (`if (world.timeScale < 1) return` early) rather than
  stopping Pixi's ticker, so rendering keeps interpolating smoothly.
- **Screen shake**: offset `game.app.stage.position` by a decaying random
  vector for N frames after an event — a tiny System or a one-off
  ticker callback, not baked into `RenderSyncSystem` (that system's job is
  strictly entity→display sync).
- **Particles**: `@pixi/particle-emitter` for simple bursts (hit sparks,
  dust on landing). Fire on the same events as audio; keep emitter configs
  as JSON under `public/assets/fx/` so designers can tune them without
  touching code.
- **Squash & stretch / anticipation**: cheap tweens on a `Display`
  component's `view.scale` — a tiny animation System reading a
  `Tween`-ish component, or a direct GSAP tween if the project already
  pulls in GSAP for UI.

Keep all of the above reversible/skippable — gate heavy FX behind a
settings toggle for accessibility (motion sensitivity) and low-end
hardware.
