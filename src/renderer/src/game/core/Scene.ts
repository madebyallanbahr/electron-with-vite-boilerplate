import { Container } from 'pixi.js'
import { World } from '../ecs/World'
import type { Game } from './Game'

export abstract class Scene {
  readonly container = new Container()
  readonly world = new World()

  constructor(protected readonly game: Game) {}

  async onEnter(): Promise<void> {}

  onUpdate(deltaSeconds: number): void {
    this.world.update(deltaSeconds)
  }

  onExit(): void {
    this.world.clear()
    this.container.destroy({ children: true })
  }
}
