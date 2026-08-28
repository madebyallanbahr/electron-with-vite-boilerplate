import { useState } from 'react'
import { Button } from '../components/Button'
import { useUiStore } from '../state/ui-store'

/**
 * Placeholder settings UI. Wire real options (volume, key rebinding,
 * resolution) up to SaveBridge/GameConfig as your game grows — this exists
 * to show where that screen lives in the navigation flow, not as a
 * finished settings system.
 */
export function SettingsScreen() {
  const goTo = useUiStore((s) => s.goTo)
  const [volume, setVolume] = useState(0.8)

  return (
    <div className="screen screen--menu">
      <h1 className="title">Settings</h1>
      <label className="setting-row">
        <span>Volume</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
        />
      </label>
      <Button variant="ghost" onClick={() => goTo('main-menu')}>
        Back
      </Button>
    </div>
  )
}
