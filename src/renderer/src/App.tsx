import { GameScreen } from './app/screens/GameScreen'
import { MainMenu } from './app/screens/MainMenu'
import { PauseMenu } from './app/screens/PauseMenu'
import { SettingsScreen } from './app/screens/SettingsScreen'
import { useUiStore } from './app/state/ui-store'

export default function App() {
  const screen = useUiStore((s) => s.screen)

  const showGame = screen === 'playing' || screen === 'paused'

  return (
    <div className="app-shell">
      {showGame && <GameScreen />}
      {screen === 'main-menu' && <MainMenu />}
      {screen === 'settings' && <SettingsScreen />}
      {screen === 'paused' && <PauseMenu />}
    </div>
  )
}
