<!--
  Fill in what applies, delete what doesn't. Keep it short — this exists
  so a reviewer can tell what changed and how it was verified without
  re-deriving it from the diff, not to be filled in perfunctorily.
-->

## Summary

<!-- What does this PR deliver, and why? Link the story/issue/task. -->

Closes #

**What changed:**

**Why:**

## Type of change

- [ ] Gameplay feature / mechanic
- [ ] Content (level, entity, sprite/animation, audio, VFX)
- [ ] Bug fix
- [ ] Tuning / balance / game feel
- [ ] Platform / packaging / CI
- [ ] Refactor (no behavior change)
- [ ] Docs / skills / rules

## Areas touched

<!-- Check what this PR actually touches — points a reviewer at the right
     skill for context (see .claude/skills/) and flags what needs extra
     scrutiny. Leave unchecked items as-is. -->

- [ ] ECS logic (components/systems) — see `game-logic-ecs-tdd`
- [ ] Input / controls — see `game-input-control`
- [ ] Audio / FX / juice — see `game-audio-fx`
- [ ] Rendering / post-processing / perf — see `game-rendering-postfx-perf`
- [ ] Sprites / assets — see `game-assets-sprites`
- [ ] UX / UI / menus / HUD — see `game-ux-design`
- [ ] Storefront / platform / packaging — see `game-compatibility-platforms`
- [ ] Save data shape

## Save compatibility

- [ ] N/A — no `SaveData` shape change
- [ ] `CURRENT_SAVE_VERSION` bumped and a migration added in
      `SaveManager.migrate()` for the old shape

## Testing

- [ ] `pnpm lint && pnpm typecheck && pnpm format:check` pass locally
- [ ] `pnpm test:coverage` passes; added/updated a unit test for any new
      pure logic (math, formulas, save shaping — see `game-logic-ecs-tdd`)
- [ ] `pnpm build && pnpm test:e2e` passes, or e2e wasn't affected
- [ ] Playtested manually (`pnpm dev`) — describe what you checked:

## Screenshots / recording

<!-- Required for anything visual or feel-affecting (UI, sprites, VFX,
     screen shake, animation timing). A short GIF/clip beats a paragraph. -->

## Breaking changes / follow-ups

<!-- Anything a reviewer or the next PR needs to know: config changes,
     new env vars/secrets, deferred work, known limitations. -->
