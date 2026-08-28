import { useEffect, useRef } from 'react'
import { Game } from '@game/core/Game'
import { BootScene } from '@game/scenes/BootScene'
import { useUiStore } from '../state/ui-store'

const TOAST_DURATION_MS = 2500

/**
 * Mounts the Pixi canvas and owns the one `Game` instance for as long as
 * this component stays mounted (i.e. for the whole 'playing'/'paused'
 * lifetime — see App.tsx). Everything below this component is plain
 * game/ code that knows nothing about React; this is the seam between the
 * two worlds, kept intentionally thin (mount, wire events, unmount).
 */
export function GameScreen() {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Game | null>(null)
  const screen = useUiStore((s) => s.screen)
  const hud = useUiStore((s) => s.hud)
  const setHud = useUiStore((s) => s.setHud)
  const goTo = useUiStore((s) => s.goTo)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const game = new Game()
    gameRef.current = game
    let cancelled = false

    const offPause = game.events.on('pause-requested', () => goTo('paused'))
    const offScore = game.events.on('score-changed', ({ score }) => setHud({ score }))
    const offAchievement = game.events.on('achievement-unlocked', ({ id }) => {
      setHud({ toast: `Achievement unlocked: ${id}` })
      setTimeout(() => setHud({ toast: undefined }), TOAST_DURATION_MS)
    })

    let fpsInterval: ReturnType<typeof setInterval> | undefined

    void game.mount(container).then(() => {
      if (cancelled) return
      void game.scenes.switchTo(new BootScene(game))
      // Polled rather than event-per-frame — an FPS counter that itself
      // triggers a React re-render every frame would defeat the purpose.
      fpsInterval = setInterval(() => setHud({ fps: game.time.fps }), 500)
    })

    return () => {
      cancelled = true
      clearInterval(fpsInterval)
      offPause()
      offScore()
      offAchievement()
      game.destroy()
      gameRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount/unmount once; screen changes are handled below
  }, [])

  useEffect(() => {
    const game = gameRef.current
    if (!game?.isRunning) return
    if (screen === 'playing') game.app.ticker.start()
    else game.app.ticker.stop()
  }, [screen])

  return (
    <div className="screen screen--game">
      <div ref={containerRef} className="game-canvas-host" />
      <div className="hud">
        <span>Score: {hud.score}</span>
        <span className="hud-fps">{hud.fps} fps</span>
      </div>
      {hud.toast && <div className="toast">{hud.toast}</div>}
    </div>
  )
}
