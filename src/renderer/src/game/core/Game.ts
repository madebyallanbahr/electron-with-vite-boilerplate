import { Application } from 'pixi.js'
import { InputManager } from './InputManager'
import { SceneManager } from './SceneManager'
import { Time } from './Time'
import { gameEvents } from './EventBus'

export class Game {
  readonly app = new Application()
  readonly input = new InputManager()
  readonly time = new Time()
  readonly events = gameEvents
  scenes!: SceneManager

  private started = false

  async mount(container: HTMLElement): Promise<void> {
    await this.app.init({
      resizeTo: container,
      backgroundColor: 0x0b0b12,
      antialias: false,
      preference: 'webgl'
    })
    container.appendChild(this.app.canvas)

    this.scenes = new SceneManager(this.app.stage)
    this.input.attach()

    this.app.ticker.add((ticker) => {
      this.time.tick(ticker.deltaTime, Math.round(ticker.FPS))
      this.scenes.update(this.time.deltaSeconds)
      this.input.endFrame()
    })

    this.started = true
  }

  get isRunning(): boolean {
    return this.started
  }

  destroy(): void {
    this.input.detach()
    this.events.clear()
    this.app.destroy(true, { children: true })
    this.started = false
  }
}
