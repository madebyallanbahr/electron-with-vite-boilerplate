---
name: game-input-control
description: How to extend InputManager.ts (new actions, key bindings, gamepad support, remapping via SettingsScreen) in this boilerplate. Use when adding a new control/action, keybinding, gamepad support, or input remapping UI.
---

# Input & control

## The existing model: polling, action-based, one table of bindings

`src/renderer/src/game/core/InputManager.ts` is deliberately not
per-entity `keydown` listeners. Scenes/systems ask "is this **action**
held/pressed right now", and the key→action mapping lives in one place
(`DEFAULT_BINDINGS`). Keep new input this way — never attach a raw
`addEventListener('keydown', ...)` anywhere else in game code.

## Adding a new action

1. Extend the `InputAction` union and `DEFAULT_BINDINGS` in
   `InputManager.ts`:
   ```ts
   export type InputAction = 'move-left' | 'move-right' | 'jump' | 'pause' | 'dash'
   const DEFAULT_BINDINGS: Record<InputAction, string[]> = {
     // ...
     dash: ['ShiftLeft']
   }
   ```
2. Read it from a System via `isActionHeld`/`isActionPressed` — see
   `PlayerInputSystem` for the pattern (`isActionHeld` for
   continuous/movement, `isActionPressed` for one-shot triggers like
   jump). Never poll `InputManager` from React — input belongs entirely to
   the `game/` layer; React only reacts to it via `EventBus` (see
   `game-audio-fx` for that pattern).
3. `event.code` values (`'KeyW'`, `'ArrowLeft'`, `'Space'`, ...) are
   physical-key codes (layout-independent), not `event.key` — keep using
   `.code` for new bindings so WASD works on AZERTY keyboards the same as
   QWERTY.

## Remapping (settings integration)

`SettingsScreen.tsx` currently only has a volume placeholder. To add key
remapping:

- Bindings need to move from the `DEFAULT_BINDINGS` constant into
  `InputManager` constructor state that can be replaced at runtime
  (the constructor already accepts a `bindings` override — reuse that
  rather than adding a second mechanism).
- Persist custom bindings the same way settings/saves already persist:
  through `SaveManager`/IPC (`@shared/save-types` → extend `SaveData` with
  a `settings` field, bump `CURRENT_SAVE_VERSION`, add a migration — see
  `game-compatibility-platforms` for the save-versioning rule), not a
  separate ad-hoc localStorage call.
- UI-wise: a "press a key to bind" row is a `keydown` listener scoped to
  that one input element while the remap UI has focus — that's the one
  legitimate exception to "always go through InputManager", since it's
  capturing a _new_ code, not driving gameplay.

## Gamepad

Not wired up yet. `InputManager`'s polling model (an `endFrame()` called
once per tick from `Game.ts`'s ticker) already fits the Gamepad API's
polling nature better than an event-based approach would:

- Poll `navigator.getGamepads()` inside `InputManager`'s own tick (add an
  `update()` method called from `Game.ts` alongside `endFrame()`), map
  button/axis indices to the same `InputAction` set, and merge into the
  same `held`/`pressedThisFrame` sets keyboard already populates — systems
  then don't need to know or care whether an action came from a key or a
  pad.
- Treat analog stick axes as a separate concern (`getAxis('move-x')`
  returning a float) rather than forcing them through the boolean
  held/pressed action model — `move-left`/`move-right` as digital actions
  works for a platformer, but don't reuse it for a twin-stick shooter's
  aim direction.

## Accessibility

- Keep every action rebindable (once remapping exists) — never hardcode a
  gameplay check against a literal key code outside `InputManager`.
- Support at least one alternate binding per action by default (already
  true: `jump` has `Space`/`ArrowUp`/`KeyW`) so single-key failures or
  layout quirks don't block play.
- If you add hold-to-repeat or timing-sensitive inputs (charge attacks,
  quick-time events), make the timing window configurable — it's both an
  accessibility need and usually a game-feel tuning knob anyway.
