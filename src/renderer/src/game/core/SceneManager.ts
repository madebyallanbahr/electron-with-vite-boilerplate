import type { Container } from 'pixi.js'
import type { Scene } from './Scene'

export class SceneManager {
  private stack: Scene[] = []

  constructor(private readonly stage: Container) {}

  get current(): Scene | undefined {
    return this.stack[this.stack.length - 1]
  }

  async switchTo(scene: Scene): Promise<void> {
    while (this.stack.length > 0) this.popImmediate()
    await this.pushScene(scene)
  }

  async push(scene: Scene): Promise<void> {
    await this.pushScene(scene)
  }

  pop(): void {
    this.popImmediate()
  }

  update(deltaSeconds: number): void {
    this.current?.onUpdate(deltaSeconds)
  }

  private async pushScene(scene: Scene): Promise<void> {
    this.stack.push(scene)
    this.stage.addChild(scene.container)
    await scene.onEnter()
  }

  private popImmediate(): void {
    const scene = this.stack.pop()
    if (!scene) return
    this.stage.removeChild(scene.container)
    scene.onExit()
  }
}
