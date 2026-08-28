import { Scene } from '@game/core/Scene'
import { GameConfig } from '@game/config/game-config'
import { PlatformClient } from '@game/platform/platform-client'
import { PlayerInputSystem } from '../ecs/systems/PlayerInputSystem'
import { PhysicsSystem } from '../ecs/systems/PhysicsSystem'
import { RenderSyncSystem } from '../ecs/systems/RenderSyncSystem'
import { createPlayer } from '../entities/createPlayer'
import { createPlatform } from '../entities/createPlatform'

const FIRST_JUMP_ACHIEVEMENT = 'first_jump'

/**
 * The actual game. This is the scene you replace/extend for your real
 * game — everything above it (Boot/Preload, ECS, SceneManager, EventBus)
 * stays as-is. What's here is a minimal platformer slice (gravity, a
 * player box, static platforms) purely to prove the whole pipeline runs
 * end to end; treat it as a reference, not a real level.
 */
export class PlayScene extends Scene {
  private scoreAccumulator = 0
  private lastEmittedScore = -1
  private firstJumpUnlocked = false

  override async onEnter(): Promise<void> {
    this.world.addSystem(new PlayerInputSystem(this.game.input))
    this.world.addSystem(new PhysicsSystem())
    this.world.addSystem(new RenderSyncSystem())

    const { width, height } = GameConfig.world

    const ground = createPlatform(this.world, 0, height - 40, width, 40)
    const ledge = createPlatform(this.world, width * 0.6, height - 180, 180, 24)
    const player = createPlayer(this.world, width * 0.1, height - 40 - GameConfig.player.height)

    this.container.addChild(ground.view, ledge.view, player.view)
  }

  override onUpdate(deltaSeconds: number): void {
    super.onUpdate(deltaSeconds)

    if (this.game.input.isActionPressed('pause')) {
      this.game.events.emit('pause-requested', undefined)
    }

    // Demo of the storefront-agnostic platform layer end to end: this call
    // goes renderer -> preload -> main -> whichever PlatformProvider was
    // detected at launch (Steam/Epic/itch/local) and back, without this
    // scene knowing or caring which one it is.
    if (!this.firstJumpUnlocked && this.game.input.isActionPressed('jump')) {
      this.firstJumpUnlocked = true
      void PlatformClient.unlockAchievement(FIRST_JUMP_ACHIEVEMENT).then(() => {
        this.game.events.emit('achievement-unlocked', { id: FIRST_JUMP_ACHIEVEMENT })
      })
    }

    // Demo-only: fake a score that climbs over time and report it to the
    // HUD, throttled to whole-point changes instead of every frame.
    this.scoreAccumulator += deltaSeconds * 10
    const score = Math.floor(this.scoreAccumulator)
    if (score !== this.lastEmittedScore) {
      this.lastEmittedScore = score
      this.game.events.emit('score-changed', { score })
    }
  }
}
