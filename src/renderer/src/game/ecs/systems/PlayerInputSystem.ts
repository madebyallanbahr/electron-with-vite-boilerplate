import type { InputManager } from '@game/core/InputManager'
import { GameConfig } from '@game/config/game-config'
import type { System } from '../types'
import type { World } from '../World'
import { Grounded, PlayerControlled, Velocity } from '../components'

/** Translates raw input into the player entity's Velocity. Runs first. */
export class PlayerInputSystem implements System {
  readonly priority = 0

  constructor(private readonly input: InputManager) {}

  update(world: World): void {
    for (const entity of world.query(PlayerControlled, Velocity)) {
      const velocity = world.getComponent(entity, Velocity)
      if (!velocity) continue

      const left = this.input.isActionHeld('move-left')
      const right = this.input.isActionHeld('move-right')
      velocity.x = (right ? 1 : 0) - (left ? 1 : 0)
      velocity.x *= GameConfig.player.moveSpeed

      const grounded = world.getComponent(entity, Grounded)
      if (this.input.isActionPressed('jump') && grounded?.value) {
        velocity.y = GameConfig.player.jumpVelocity
        grounded.value = false
      }
    }
  }
}
