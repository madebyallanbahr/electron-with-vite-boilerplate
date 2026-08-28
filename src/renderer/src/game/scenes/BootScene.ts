import { Scene } from '@game/core/Scene'
import { PreloadScene } from './PreloadScene'

/**
 * First scene the engine ever runs. Kept deliberately trivial — it exists
 * as a seam for one-time engine setup (e.g. registering global Pixi
 * settings) before handing off to PreloadScene. SceneManager pushes a
 * scene onto its stack *before* awaiting `onEnter`, so switching away from
 * inside `onEnter` (as here and in PreloadScene) is safe — the scene being
 * left is already a valid, poppable stack entry when that happens.
 */
export class BootScene extends Scene {
  override async onEnter(): Promise<void> {
    await this.game.scenes.switchTo(new PreloadScene(this.game))
  }
}
