---
name: game-ux-design
description: UI/UX conventions for the React shell (menus, HUD, settings) in this boilerplate — the ui-store screen-state rule, game-feel/juice principles, and accessibility. Use when adding or changing menus, HUD, screens, or any player-facing UI/UX and game-feel work.
---

# UX / UI & game experience

## The screen model: `ui-store` holds navigation state, nothing else

`src/renderer/src/app/state/ui-store.ts`'s `Screen` type
(`'main-menu' | 'playing' | 'paused' | 'settings'`) is deliberately the
**only** thing React owns about the game. Gameplay data (score, HUD
values, achievement toasts) enters the store only via `hud`/`setHud`,
itself only ever written from `GameScreen.tsx`'s `EventBus` subscriptions
— never write gameplay state into `ui-store` from anywhere else, and never
read Pixi/ECS state directly from a React component. Adding a new HUD
value means: emit a typed event from game code (`EventBus.ts` →
`GameEvents`) → subscribe once in `GameScreen.tsx` → extend `hud`'s shape.

## Screens: composition, not routing

`App.tsx` switches on `screen` to render `MainMenu` / `GameScreen` (+
`PauseMenu` overlay) / `SettingsScreen` — there's no router. New screens
follow the existing shape: a function component under
`app/screens/`, using `useUiStore((s) => s.goTo)` to navigate and the
shared `Button` component (`app/components/Button.tsx`, `variant="primary" | "ghost"`)
for actions. `PauseMenu` is the pattern for an **overlay** screen (renders
on top of `GameScreen` rather than replacing it, wrapped in `.overlay` —
see `App.tsx` for how both are mounted simultaneously when `screen ===
'paused'`) — reuse that shape for any future overlay (inventory, dialogue,
confirm-quit).

## Game feel / juice for UI

- **Menu transitions**: prefer quick (150–250ms), overshoot-free eases for
  menu navigation (players click through menus a lot — don't make them
  wait on flourish) versus in-game feedback (hits, pickups, achievement
  toasts) which can afford snappier, more exaggerated motion. The existing
  achievement toast (`GameScreen.tsx`, `TOAST_DURATION_MS`) is the
  reference for "notify without blocking input".
- **Feedback latency**: every player action needs _some_ feedback within
  ~100ms (button hover/press states, not just the eventual screen change)
  — `Button`'s CSS should always have a visible `:active`/`:focus-visible`
  state, not rely on the screen transition alone to confirm the click
  registered.
- **HUD**: keep it legible during motion-heavy gameplay — the FPS counter
  polling pattern in `GameScreen.tsx` (`setInterval`, not per-frame state)
  is the model for any HUD value that doesn't need per-frame precision;
  reserve per-frame React updates for nothing (route those through Pixi
  text objects in the `game/` layer instead if you ever need a per-frame
  HUD number, to avoid re-rendering React 60x/sec).

## Accessibility

- Respect `prefers-reduced-motion` for menu/UI animation (CSS media query
  or a check before firing a GSAP/CSS transition) — screen shake and
  heavy particle FX (see `game-audio-fx`) should have a settings toggle
  independent of this, since reduced-motion is about UI, not necessarily
  all gameplay juice.
- Maintain visible focus states for keyboard/gamepad menu navigation —
  this boilerplate's menus are plain DOM buttons, so browser default focus
  rings work until you override them; if you do override `:focus`, replace
  it with an equally visible custom style, never remove it.
- Color/contrast: this is a dark-background game shell
  (`backgroundColor: 0x0b0b12` in `Game.ts`) — check any new UI color
  against WCAG AA contrast on that dark base, not just against pure black.
- Keep text resizable (avoid fixed `px` font sizes that fight browser zoom)
  and avoid conveying state by color alone (pair the achievement toast /
  HUD warnings with an icon or text, not just a color change).

## Settings screen

`SettingsScreen.tsx` is explicitly a placeholder — wire real options
(volume → `game-audio-fx`'s `AudioManager`, key rebinding →
`game-input-control`, resolution/window mode) up as those systems get
built, following the same `Button`/`goTo` navigation shape already there.
