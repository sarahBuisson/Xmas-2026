import { useEffect } from 'react'
import { isCloseKey } from '@services/game/inputService'
import type { Keybinds } from '@models/Keybinds'

interface RulesOverlayProps {
  open: boolean
  keybinds: Keybinds
  onClose: () => void
}

export function RulesOverlay({ open, keybinds, onClose }: RulesOverlayProps) {
  useEffect(() => {
    if (!open) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (isCloseKey(event.key, keybinds)) {
        onClose()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [keybinds, onClose, open])

  if (!open) {
    return null
  }

  return (
    <div className="rules-overlay" role="dialog" aria-modal="true">
      <div className="rules-panel">
        <h2>Rules</h2>
        <ul>
          <li>Enter/Space: activate a button.</li>
          <li>Arrow keys or W/S: navigate the menu.</li>
          <li>Choose a control mode: use the keyboard to move the basket, the mouse to move it and steer the camera with the keyboard, or tap/click to send it to a spot.</li>
          <li>Catch falling objects to score points. Missed objects can be pushed off the field.</li>
          <li>Escape: close this window.</li>
        </ul>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  )
}
