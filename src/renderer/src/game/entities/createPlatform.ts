import { Graphics } from 'pixi.js'
import type { World } from '../ecs/World'
import { BoxSize, Display, Position, StaticCollider } from '../ecs/components'

/** Static, immovable collision box — ground, platforms, walls. */
export function createPlatform(world: World, x: number, y: number, width: number, height: number) {
  const view = new Graphics().rect(0, 0, width, height).fill(0x2a2a3d)

  const entity = world.createEntity()
  world.addComponent(entity, Position, new Position(x, y))
  world.addComponent(entity, BoxSize, new BoxSize(width, height))
  world.addComponent(entity, Display, new Display(view))
  world.addComponent(entity, StaticCollider, new StaticCollider())

  return { entity, view }
}
