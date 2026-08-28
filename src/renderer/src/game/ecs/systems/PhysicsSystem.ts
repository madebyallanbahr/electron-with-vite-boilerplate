import { GameConfig } from '@game/config/game-config'
import { resolveCollision, type AABB } from '@game/physics/aabb'
import type { System } from '../types'
import type { World } from '../World'
import { BoxSize, Grounded, Position, StaticCollider, Velocity } from '../components'

function toAabb(position: Position, size: BoxSize): AABB {
  return { x: position.x, y: position.y, width: size.width, height: size.height }
}

/**
 * Gravity + integration + static-collider resolution, in that order. Runs
 * after input, before render sync — a straightforward "semi-implicit
 * Euler" step, which is plenty stable at a fixed/clamped timestep for a
 * platformer.
 */
export class PhysicsSystem implements System {
  readonly priority = 10

  update(world: World, deltaSeconds: number): void {
    const staticBoxes: AABB[] = []
    for (const entity of world.query(StaticCollider, Position, BoxSize)) {
      const position = world.getComponent(entity, Position)!
      const size = world.getComponent(entity, BoxSize)!
      staticBoxes.push(toAabb(position, size))
    }

    for (const entity of world.query(Position, Velocity, BoxSize)) {
      if (world.hasComponent(entity, StaticCollider)) continue

      const position = world.getComponent(entity, Position)!
      const velocity = world.getComponent(entity, Velocity)!
      const size = world.getComponent(entity, BoxSize)!
      const grounded = world.getComponent(entity, Grounded)

      velocity.y += GameConfig.world.gravity * deltaSeconds
      position.x += velocity.x * deltaSeconds
      position.y += velocity.y * deltaSeconds

      if (grounded) grounded.value = false

      for (const box of staticBoxes) {
        const { dx, dy } = resolveCollision(toAabb(position, size), box)
        if (dx === 0 && dy === 0) continue
        position.x += dx
        position.y += dy
        if (dx !== 0) velocity.x = 0
        if (dy !== 0) {
          velocity.y = 0
          if (dy < 0 && grounded) grounded.value = true
        }
      }
    }
  }
}
