---
name: game-logic-ecs-tdd
description: How to add gameplay logic as Components/Systems in this boilerplate's hand-rolled ECS (World.ts), and the TDD workflow for it with Vitest — write the pure-logic test first, then wire it into a System. Use when adding gameplay mechanics, ECS components/systems, or writing unit tests for game logic.
---

# Gameplay logic, ECS, and TDD

## The ECS shape (already built — extend it, don't replace it)

- `src/renderer/src/game/ecs/World.ts` — entities are numeric ids;
  `addComponent`/`getComponent`/`query(...)` (generator over entities that
  have every listed component type).
- `ecs/components.ts` — components are plain data classes (`Position`,
  `Velocity`, `BoxSize`, `Display`, tag classes like `PlayerControlled`).
  **A component never contains behaviour.**
- `ecs/systems/*.ts` — a `System` is `{ priority, update(world, dt) }`.
  Order is enforced by `priority` (see `PlayerInputSystem` = 0 →
  `PhysicsSystem` = 10 → `RenderSyncSystem` = 20 in `PlayScene.ts`).
  Leave gaps between priorities (10s, not 1s) so you can insert a system
  between two existing ones without renumbering everything.

To add a mechanic (e.g. a dash): add a `Dashing` component
(`components.ts`), a `DashSystem` (`ecs/systems/DashSystem.ts`) that reads
input + `Dashing` + `Velocity`, and register it in the relevant `Scene`
(`this.world.addSystem(new DashSystem())`) at the right priority relative
to `PhysicsSystem`.

## TDD workflow for gameplay logic

Most gameplay bugs are math bugs (collision resolution, easing, cooldown
timers, damage formulas) — that math is exactly what's cheap and valuable
to TDD, independent of Pixi or the ECS plumbing around it.

1. **Extract the pure function first.** If a System's logic is more than
   "read a component, call a function, write a component", pull the
   function out into its own module (see `game/physics/aabb.ts` —
   `PhysicsSystem` is a thin loop that calls `resolveCollision`, which is
   what's actually tested).
2. **Write the Vitest test before/alongside the function**
   (`foo.ts` → `foo.test.ts`, same directory). Use
   `src/renderer/src/game/physics/aabb.test.ts` as the template: plain
   `describe`/`it`, a small local builder helper (`box(...)` there) for
   readable fixtures, one behavior per `it`.
3. **Wire the tested function into a System.** The System itself usually
   doesn't need its own unit test — it's a `query` loop plus a call to
   logic that's already covered. If a System has its own nontrivial
   branching (see `PlayerInputSystem`'s jump-only-when-grounded check),
   that's a signal to extract _that_ into a testable function too.
4. Run `pnpm test:watch` while iterating; `pnpm test:coverage` before
   committing to see what's still uncovered
   (`coverage/index.html` after running it).

## What _not_ to unit-test here

- Anything touching `Container`/`Display`/Pixi rendering — that's what
  the e2e smoke test (`e2e/app.spec.ts`) and manual playtesting are for.
- `World` itself (it's already exercised indirectly by every System test
  and the e2e test) unless you change its query/storage semantics.
- IPC/Electron main-process code that's mostly plumbing (`ipc/*-handlers.ts`)
  — worth a unit test only where there's real branching logic (e.g.
  `save-manager.ts`'s `migrate()` once you add a second save version).

## Fixed vs. variable timestep

`PhysicsSystem` currently integrates using `Time.deltaSeconds` straight
from Pixi's ticker (semi-implicit Euler). That's fine for a simple
platformer but will make collision behavior frame-rate-dependent as
gravity/speed increase. If you need determinism (competitive timing,
replays, rollback netcode), clamp/fix the timestep in `Time.ts` before
scaling up physics complexity — don't try to retrofit it after gameplay
already depends on the current frame-rate-coupled feel.
