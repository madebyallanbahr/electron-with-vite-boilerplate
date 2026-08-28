import type { System } from '../types'
import type { World } from '../World'
import { Display, Position } from '../components'

/** Copies simulation state onto the Pixi display objects. Runs last. */
export class RenderSyncSystem implements System {
  readonly priority = 20

  update(world: World): void {
    for (const entity of world.query(Position, Display)) {
      const position = world.getComponent(entity, Position)!
      const display = world.getComponent(entity, Display)!
      display.view.position.set(position.x, position.y)
    }
  }
}
