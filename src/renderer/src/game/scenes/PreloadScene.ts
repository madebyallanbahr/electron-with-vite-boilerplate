import { Graphics, Text } from 'pixi.js'
import { Scene } from '@game/core/Scene'
import { AssetLoader } from '@game/core/AssetLoader'
import { PlayScene } from './PlayScene'

/** Loads the 'gameplay' asset bundle behind a minimal progress bar. */
export class PreloadScene extends Scene {
  private readonly barBg = new Graphics()
  private readonly barFill = new Graphics()

  override async onEnter(): Promise<void> {
    const { width, height } = this.game.app.screen
    const label = new Text({
      text: 'Loading…',
      style: { fill: 0xe6e6f0, fontSize: 18, fontFamily: 'sans-serif' }
    })
    label.anchor.set(0.5)
    label.position.set(width / 2, height / 2 - 24)

    const barWidth = 240
    this.barBg.rect(0, 0, barWidth, 8).fill(0x2a2a3d)
    this.barBg.position.set(width / 2 - barWidth / 2, height / 2)
    this.barFill.position.copyFrom(this.barBg.position)

    this.container.addChild(label, this.barBg, this.barFill)

    await AssetLoader.loadBundle('gameplay', (ratio) => {
      this.barFill
        .clear()
        .rect(0, 0, barWidth * ratio, 8)
        .fill(0x6fd7ff)
    })

    await this.game.scenes.switchTo(new PlayScene(this.game))
  }
}
