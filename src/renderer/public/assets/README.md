# Assets

Drop real art/audio here (sprites, spritesheets, audio files). Files in
`public/` are served as-is at runtime and are copied verbatim into
`out/renderer` on build — reference them by registering entries in the
`gameplay` bundle in `src/renderer/src/game/core/AssetLoader.ts`, e.g.:

```ts
{ alias: 'player', src: 'assets/sprites/player.png' }
```

then in a scene: `Sprite.from(Assets.get('player'))`.

The demo scenes ship with zero binary assets on purpose (placeholder boxes
drawn with `PIXI.Graphics` instead) so the boilerplate has no bundled art
to relicense — everything here is a clean slate for your own assets.
