import { useEffect } from 'react'
import titleLogo from '../../assets/christmas-panic-title.svg'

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
      <h1><img className="title-logo" src={titleLogo} alt="Christmas Panic" /></h1>
      <p>Press ENTER, SPACE, or click to continue</p>
    </section>
  )
}
