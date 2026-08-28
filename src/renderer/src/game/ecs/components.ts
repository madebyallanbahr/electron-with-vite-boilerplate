import type { Container } from 'pixi.js'

/** Plain-data components. Behaviour belongs in systems, not here. */

export class Position {
  constructor(
    public x = 0,
    public y = 0
  ) {}
}

export class Velocity {
  constructor(
    public x = 0,
    public y = 0
  ) {}
}

export class BoxSize {
  constructor(
    public width = 0,
    public height = 0
  ) {}
}

/** Links an entity to the Pixi display object it drives; kept 1:1 with Position. */
export class Display {
  constructor(public view: Container) {}
}

/** Tag: this entity reads InputManager and moves itself. */
export class PlayerControlled {}

/** Tag: this entity participates in collision as an immovable platform. */
export class StaticCollider {}

export class Grounded {
  constructor(public value = false) {}
}
