import { Button } from '../components/Button'
import { useUiStore } from '../state/ui-store'

/** Overlays the still-mounted game canvas — see GameScreen.tsx for how the
 * canvas/ticker are frozen while this is up. */
export function PauseMenu() {
  const goTo = useUiStore((s) => s.goTo)

  return (
    <div className="overlay">
      <div className="screen screen--menu screen--panel">
        <h2 className="title">Paused</h2>
        <div className="menu-actions">
          <Button onClick={() => goTo('playing')}>Resume</Button>
          <Button variant="ghost" onClick={() => goTo('main-menu')}>
            Quit to Menu
          </Button>
        </div>
      </div>
    </div>
  )
}
