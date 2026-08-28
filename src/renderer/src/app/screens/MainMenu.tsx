import { useEffect, useState } from 'react'
import { Button } from '../components/Button'
import { useUiStore } from '../state/ui-store'

export function MainMenu() {
  const goTo = useUiStore((s) => s.goTo)
  const [version, setVersion] = useState('')

  useEffect(() => {
    void window.api.app.getVersion().then(setVersion)
  }, [])

  return (
    <div className="screen screen--menu">
      <h1 className="title">YourGame</h1>
      <div className="menu-actions">
        <Button onClick={() => goTo('playing')}>New Game</Button>
        <Button variant="ghost" onClick={() => goTo('settings')}>
          Settings
        </Button>
      </div>
      <p className="version-tag">v{version || '0.0.0'}</p>
    </div>
  )
}
