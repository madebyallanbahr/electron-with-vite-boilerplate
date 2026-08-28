import { Graphics } from 'pixi.js'
import { GameConfig } from '@game/config/game-config'
import type { World } from '../ecs/World'
import { BoxSize, Display, Grounded, PlayerControlled, Position, Velocity } from '../ecs/components'

/**
 * Builds the player entity. The Graphics rectangle here is a placeholder —
 * swap it for `new Sprite(Assets.get('player'))` once you have real art;
 * nothing else about the entity (components, systems) needs to change.
 */
export function createPlayer(world: World, x: number, y: number) {
  const { width, height } = GameConfig.player

  const view = new Graphics().rect(0, 0, width, height).fill(0x6fd7ff)
  view.pivot.set(0, 0)

  const entity = world.createEntity()
  world.addComponent(entity, Position, new Position(x, y))
  world.addComponent(entity, Velocity, new Velocity())
  world.addComponent(entity, BoxSize, new BoxSize(width, height))
  world.addComponent(entity, Display, new Display(view))
  world.addComponent(entity, PlayerControlled, new PlayerControlled())
  world.addComponent(entity, Grounded, new Grounded())

  return { entity, view }
}
