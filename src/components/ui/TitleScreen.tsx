import { useEffect } from 'react'
import titleLogo from '../../assets/christmas-panic-title.svg'
import { TitleDecorationRow, TitleTreeOverlay } from './TitleScreenDecorations'

interface TitleScreenProps {
  onStart: () => void
}

export function TitleScreen({ onStart }: TitleScreenProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        onStart()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onStart])

  return (
    <section className="title-screen" onClick={onStart}>
      <h1 className="title-logo-wrap">
        <img className="title-logo" src={titleLogo} alt="Christmas Panic" />
        <TitleTreeOverlay />
      </h1>
      <TitleDecorationRow />
      <p>Press ENTER, SPACE, or click to continue</p>
    </section>
  )
}
