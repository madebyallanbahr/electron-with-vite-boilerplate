---
name: game-assets-sprites
description: Sprite/texture-atlas pipeline for this Electron+Pixi.js boilerplate — where art assets live, how to register them as Pixi Assets bundles via AssetLoader.ts, spritesheet conventions, and the electron-builder asarUnpack gotcha. Use when adding sprites, spritesheets, textures, or any renderer-side art asset.
---

# Sprites & assets

## Where assets live

`src/renderer/public/assets/` — anything here is copied byte-for-byte into
the renderer build (Vite's `public/` convention) and referenced by URL at
runtime, never imported as a JS module. Keep source art (`.aseprite`,
`.psd`, etc.) **outside** this folder — only export the final
`.png`/`.json`/`.webp` here.

## Registering assets: `AssetLoader.ts`

`src/renderer/src/game/core/AssetLoader.ts` wraps PixiJS's `Assets` API
with named bundles:

```ts
const bundles: AssetBundle[] = [
  { name: 'gameplay', assets: [] } // <- add real entries here
]
```

To add a sprite:

1. Drop the file (and its atlas JSON, if it's a spritesheet) under
   `public/assets/`, e.g. `public/assets/sprites/player.png` +
   `player.json` (Pixi/TexturePacker atlas format).
2. Add an entry to the relevant bundle:
   ```ts
   { alias: 'player', src: 'assets/sprites/player.json' }
   ```
3. Load it before use: `await AssetLoader.loadBundle('gameplay', onProgress)`
   — this already happens in `PreloadScene.ts`; add new bundles there or
   create a new one for a level/area so you don't block boot on assets
   that scene doesn't need yet.
4. Get the texture with `Assets.get('player')` (or build a `Sprite`
   directly: `Sprite.from('player')`).

Keep one bundle per "thing that loads together" (a level, a character set)
rather than one giant bundle — `loadBundle` blocks whatever scene calls it,
so splitting bundles is how you keep boot time and per-level load time
separate.

## Spritesheets / atlases

Prefer a packed atlas (TexturePacker, Aseprite's "export spritesheet", or
`free-tex-packer`) over many loose PNGs once you have more than a
handful of sprites — fewer textures bound per frame, one bundle entry
instead of N. Pixi reads the standard TexturePacker JSON-array/JSON-hash
format natively; point the `AssetBundle` entry at the `.json`, not the
`.png` — Pixi resolves the image from the atlas metadata.

For animations, name frames `walk_00.png`, `walk_01.png`, ... inside the
atlas so `Assets.get('walk')` (via a `AnimatedSprite` built from a
filtered frame list) stays predictable as frames are added.

## Packaging gotcha: `asarUnpack`

`electron-builder.yml` already has:

```yaml
asarUnpack:
  - out/renderer/assets/**
```

This is required — Pixi's loader does raw `fetch`/`fs` reads at runtime
that can't reach inside the `.asar` archive electron-builder normally
packs everything into. **If you add a new top-level asset directory**
(instead of putting everything under the existing `assets/` output path),
extend this glob to match, or assets will silently fail to load only in
packaged builds (dev/`electron-vite dev` won't catch it — there's no
`.asar` in dev).

## Testing

Asset loading itself isn't unit-testable (it's a real network/fs fetch
through Pixi) — don't write Vitest tests for `AssetLoader` calls. Cover it
instead with the e2e smoke test (`e2e/app.spec.ts`) by asserting the game
canvas actually renders after boot; see `game-logic-ecs-tdd` for what _is_
worth unit-testing around sprites (e.g. animation-frame math, not loading).
