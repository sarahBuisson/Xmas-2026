import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GameScene } from './catch-game-components/GameScene'
import { LEVELS } from '@config/levels.ts'
import { startLevelMusic } from '@services/game/levelMusic.ts'

type GamePhase = 'intro' | 'playing' | 'complete'

export function CatchGame() {
  const [score, setScore] = useState(0)
  const [debug, setDebug] = useState(false)
  const [levelIndex, setLevelIndex] = useState(0)
  const [phase, setPhase] = useState<GamePhase>('intro')
  const [timeLeft, setTimeLeft] = useState(LEVELS[0].durationSeconds)
  const [isStarting, setIsStarting] = useState(false)
  const [musicError, setMusicError] = useState('')
  const navigate = useNavigate()
  const musicStop = useRef<(() => void) | null>(null)
  const level = LEVELS[levelIndex]
  const isFinalLevel = levelIndex === LEVELS.length - 1

  const toggleDebug = useCallback(() => setDebug((visible) => !visible), [])
  const handleScore = useCallback(() => setScore((current) => current + 1), [])

  useEffect(() => () => musicStop.current?.(), [])

  const startLevel = async () => {
    setIsStarting(true)
    setMusicError('')
    try {
      musicStop.current?.()
      musicStop.current = await startLevelMusic(level.music)
    } catch (error) {
      setMusicError(error instanceof Error ? `Musique indisponible : ${error.message}` : 'Musique indisponible.')
    }
    setTimeLeft(level.durationSeconds)
    setPhase('playing')
    setIsStarting(false)
  }

  const finishLevel = () => {
    musicStop.current?.()
    musicStop.current = null
    if (isFinalLevel) {
      setPhase('complete')
      return
    }
    const nextIndex = levelIndex + 1
    setLevelIndex(nextIndex)
    setTimeLeft(LEVELS[nextIndex].durationSeconds)
    setPhase('intro')
  }

  const restartGame = () => {
    musicStop.current?.()
    musicStop.current = null
    setScore(0)
    setLevelIndex(0)
    setTimeLeft(LEVELS[0].durationSeconds)
    setMusicError('')
    setPhase('intro')
  }

  return (
    <main className="app-shell is-game">
      <div className="game-canvas">
        <Canvas camera={{ position: [9, 10, 12], fov: 50 }} gl={{ antialias: true }}>
          <Physics gravity={[0, -9.81, 0]} maxCcdSubsteps={2}>
            <GameScene
              key={level.id}
              level={level}
              active={phase === 'playing'}
              debug={debug}
              onScore={handleScore}
              onToggleDebug={toggleDebug}
              onLevelComplete={finishLevel}
              onTimeLeft={setTimeLeft}
            />
          </Physics>
        </Canvas>
      </div>
      <div className="game-hud">
        <div>
          <strong>Niveau {level.id}/{LEVELS.length} · {level.name}</strong>
          <p>Score : {score} · Temps : {timeLeft}s</p>
          <p>Flèches ou ZQSD : déplacer · F3 : collisions · Souris : tourner la vue</p>
        </div>
        <button type="button" onClick={() => navigate('/menu')}>Retour au menu</button>
      </div>
      {phase !== 'playing' && (
        <div className="level-overlay">
          <section className="level-panel" aria-live="polite">
            {phase === 'intro' ? (
              <>
                <p className="level-eyebrow">Niveau {level.id} / {LEVELS.length}</p>
                <h1>{level.name}</h1>
                <p>{level.intro}</p>
                <button type="button" onClick={() => void startLevel()} disabled={isStarting}>
                  {isStarting ? 'Préparation…' : 'Commencer le niveau'}
                </button>
                {musicError && <p className="level-error" role="status">{musicError}</p>}
              </>
            ) : (
              <>
                <p className="level-eyebrow">Partie terminée</p>
                <h1>Bravo !</h1>
                <p>Tu as attrapé {score} objet{score > 1 ? 's' : ''}.</p>
                <button type="button" onClick={() => navigate('/menu')}>Retour au menu</button>
                <button type="button" onClick={restartGame}>Rejouer</button>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
