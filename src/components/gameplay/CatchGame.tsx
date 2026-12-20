import { Canvas, useFrame } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { GameScene, type GameControlMode } from './catch-game-components/GameScene'
import { LEVELS } from '@config/levels.ts'
import { startLevelMusic } from '@services/game/levelMusic.ts'
import type { LevelMusicPlayer } from '@services/game/levelMusic.ts'
import { calculateCatchScore } from './catch-game-components/scoring'

type GamePhase = 'intro' | 'playing' | 'finale' | 'results'
const BEST_SCORE_KEY = 'christmas-2026-best-score'

function getLevelRoute(levelId: number): string {
  return `/menu/new-game/${levelId}`
}

export function CatchGame() {
  const { levelId } = useParams()
  const requestedLevelIndex = LEVELS.findIndex((candidate) => String(candidate.id) === levelId)
  const levelIndex = Math.max(requestedLevelIndex, 0)
  const level = LEVELS[levelIndex]
  const [score, setScore] = useState(0)
  const [levelScore, setLevelScore] = useState(0)
  const [caughtObjects, setCaughtObjects] = useState(0)
  const [combo, setCombo] = useState(0)
  const [highestCombo, setHighestCombo] = useState(0)
  const [bestScore, setBestScore] = useState(loadBestScore)
  const [debug, setDebug] = useState(false)
  const [gravity, setGravity] = useState(9.81)
  const [fps, setFps] = useState(0)
  const [screenShake, setScreenShake] = useState(0)
  const [runId, setRunId] = useState(0)
  // The phase belongs to a level: when the URL changes level, the new level starts at its intro.
  const [phaseState, setPhaseState] = useState<{ levelId: number; phase: GamePhase }>({ levelId: level.id, phase: 'intro' })
  const phase: GamePhase = phaseState.levelId === level.id ? phaseState.phase : 'intro'
  const setPhase = (nextPhase: GamePhase) => setPhaseState({ levelId: level.id, phase: nextPhase })
  const [timeLeft, setTimeLeft] = useState(level.durationSeconds)
  const [isStarting, setIsStarting] = useState(false)
  const [musicError, setMusicError] = useState('')
  const [controlMode, setControlMode] = useState<GameControlMode>('keyboard')
  const navigate = useNavigate()
  const musicPlayer = useRef<LevelMusicPlayer | null>(null)
  const comboRef = useRef(0)
  const lastCatchAt = useRef<number | null>(null)
  const scoreRef = useRef(0)
  const comboTimeout = useRef<number | null>(null)
  const isFinalLevel = levelIndex === LEVELS.length - 1

  const toggleDebug = useCallback(() => setDebug((visible) => !visible), [])
  const handleScore = useCallback((note: number) => {
    const now = performance.now() / 1000
    const secondsSincePreviousCatch = lastCatchAt.current === null
      ? Number.POSITIVE_INFINITY
      : now - lastCatchAt.current
    const catchScore = calculateCatchScore(comboRef.current, secondsSincePreviousCatch)
    const nextScore = scoreRef.current + catchScore.points
    comboRef.current = catchScore.combo
    scoreRef.current = nextScore
    lastCatchAt.current = now

    setScore(nextScore)
    setLevelScore((current) => current + catchScore.points)
    setCaughtObjects((current) => current + 1)
    setCombo(catchScore.combo)
    setHighestCombo((current) => Math.max(current, catchScore.combo))
    setScreenShake((current) => current + 1)
    musicPlayer.current?.playNote(note)
    if (nextScore > bestScore) setBestScore(nextScore)

    if (comboTimeout.current !== null) window.clearTimeout(comboTimeout.current)
    comboTimeout.current = window.setTimeout(() => {
      comboRef.current = 0
      setCombo(0)
    }, 3000)
  }, [bestScore])

  useEffect(() => () => {
    musicPlayer.current?.stop()
    if (comboTimeout.current !== null) window.clearTimeout(comboTimeout.current)
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(BEST_SCORE_KEY, String(bestScore))
    } catch (error) {
      console.warn('Impossible de sauvegarder le meilleur score.', error)
    }
  }, [bestScore])

  const startLevel = async () => {
    setIsStarting(true)
    setMusicError('')
    if (comboTimeout.current !== null) window.clearTimeout(comboTimeout.current)
    try {
      musicPlayer.current?.stop()
      musicPlayer.current = await startLevelMusic(level.music.instrument)
    } catch (error) {
      setMusicError(error instanceof Error ? `Musique indisponible : ${error.message}` : 'Musique indisponible.')
    }
    setTimeLeft(level.durationSeconds)
    setLevelScore(0)
    setCaughtObjects(0)
    setHighestCombo(0)
    comboRef.current = 0
    lastCatchAt.current = null
    setCombo(0)
    setPhase('playing')
    setIsStarting(false)
  }

  const finishLevel = () => {
    musicPlayer.current?.stop()
    musicPlayer.current = null
    setPhase('finale')
  }

  const restartGame = () => {
    musicPlayer.current?.stop()
    musicPlayer.current = null
    scoreRef.current = 0
    setScore(0)
    setLevelScore(0)
    setCaughtObjects(0)
    setHighestCombo(0)
    comboRef.current = 0
    lastCatchAt.current = null
    setCombo(0)
    setRunId((current) => current + 1)
    setMusicError('')
    setPhase('intro')
    navigate(getLevelRoute(LEVELS[0].id))
  }

  const continueAfterResults = () => {
    if (isFinalLevel) {
      navigate('/menu')
      return
    }

    navigate(getLevelRoute(LEVELS[levelIndex + 1].id))
  }

  const shakeClass = screenShake > 0
    ? ` screen-shake-${screenShake % 2 === 0 ? 'even' : 'odd'}`
    : ''

  if (requestedLevelIndex === -1) return <Navigate to={getLevelRoute(LEVELS[0].id)} replace />

  return (
    <main className={`app-shell is-game${shakeClass}`}>
      <div className="game-canvas">
        <Canvas camera={{ position: [9, 10, 12], fov: 50 }} gl={{ antialias: true }}>
          <Physics debug={debug} gravity={[0, -gravity, 0]} maxCcdSubsteps={2}>
            {debug && <FrameRateMonitor onFps={setFps} />}
            <GameScene
              key={`${runId}-${level.id}`}
              level={level}
              active={phase === 'playing'}
              finale={phase === 'finale'}
              debug={debug}
              controlMode={controlMode}
              onScore={handleScore}
              onToggleDebug={toggleDebug}
              onLevelComplete={finishLevel}
              onFinaleComplete={() => setPhase('results')}
              onTimeLeft={setTimeLeft}
            />
          </Physics>
        </Canvas>
      </div>
      <div className="game-hud">
        <div>
          <strong>Niveau {level.id}/{LEVELS.length} · {level.name}</strong>
          <p>Score : {score} · Meilleur : {bestScore} · Temps : {phase === 'intro' ? level.durationSeconds : timeLeft}s</p>
          {combo > 0 && (
            <p className="combo-feedback">
              Combo x{combo} · multiplicateur x{Math.floor(combo / 5) + 1}
            </p>
          )}
          <p>
            {controlMode === 'keyboard'
              ? 'Flèches ou ZQSD : déplacer le panier · Souris : tourner la vue'
              : controlMode === 'mouse'
                ? 'Souris : déplacer le panier · Flèches ou ZQSD : orienter la caméra'
                : 'Clique ou touche l’écran : le panier se déplace à cet endroit'}
            {' · F3 ou X : collisions'}
          </p>
          <ControlModePicker value={controlMode} onChange={setControlMode} />
          {debug && (
            <div className="debug-controls">
              <p>FPS : {fps}</p>
              <label>
                Gravité : {gravity.toFixed(1)}
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="0.1"
                  value={gravity}
                  onChange={(event) => setGravity(Number(event.target.value))}
                />
              </label>
            </div>
          )}
        </div>
        <button type="button" onClick={() => navigate('/menu')}>Retour au menu</button>
      </div>
      {phase !== 'playing' && phase !== 'finale' && (
        <div className="level-overlay">
          <section className="level-panel" aria-live="polite">
            {phase === 'intro' ? (
              <>
                <p className="level-eyebrow">Niveau {level.id} / {LEVELS.length}</p>
                <h1>{level.name}</h1>
                <p>{level.intro}</p>
                <ControlModePicker value={controlMode} onChange={setControlMode} />
                <button type="button" onClick={() => void startLevel()} disabled={isStarting}>
                  {isStarting ? 'Préparation…' : 'Commencer le niveau'}
                </button>
                {musicError && <p className="level-error" role="status">{musicError}</p>}
              </>
            ) : (
              <>
                <p className="level-eyebrow">{isFinalLevel ? 'Partie terminée' : 'Résultats du niveau'}</p>
                <h1>{isFinalLevel ? 'Bravo !' : level.name}</h1>
                <p>Objets attrapés : {caughtObjects}</p>
                <p>Score du niveau : {levelScore} points</p>
                <p>Meilleur combo : x{highestCombo} · meilleur score : {bestScore}</p>
                <p>
                  Détail : {caughtObjects} × 100 = {caughtObjects * 100} points de base,
                  + {levelScore - caughtObjects * 100} points de multiplicateur
                  = {levelScore} points.
                </p>
                <p>
                  Le combo continue si l’objet suivant est attrapé en moins de 3 secondes;
                  le multiplicateur augmente de 1 tous les 5 objets consécutifs.
                </p>
                {isFinalLevel ? (
                  <>
                    <button type="button" onClick={continueAfterResults}>Retour au menu</button>
                    <button type="button" onClick={restartGame}>Rejouer</button>
                  </>
                ) : (
                  <button type="button" onClick={continueAfterResults}>Niveau suivant</button>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </main>
  )
}

function ControlModePicker({
  value,
  onChange,
}: {
  value: GameControlMode
  onChange: (mode: GameControlMode) => void
}) {
  return (
    <div className="game-control-switch" role="group" aria-label="Mode de contrôle">
      <button type="button" aria-pressed={value === 'keyboard'} onClick={() => onChange('keyboard')}>
        Panier au clavier
      </button>
      <button type="button" aria-pressed={value === 'mouse'} onClick={() => onChange('mouse')}>
        Panier à la souris
      </button>
      <button type="button" aria-pressed={value === 'mobile'} onClick={() => onChange('mobile')}>
        Mode mobile
      </button>
    </div>
  )
}

function loadBestScore(): number {
  try {
    const savedScore = Number(window.localStorage.getItem(BEST_SCORE_KEY) ?? 0)
    return Number.isFinite(savedScore) && savedScore >= 0 ? savedScore : 0
  } catch (error) {
    console.warn('Impossible de lire le meilleur score sauvegardé.', error)
    return 0
  }
}

function FrameRateMonitor({ onFps }: { onFps: (fps: number) => void }) {
  const frames = useRef(0)
  const elapsed = useRef(0)

  useFrame((_, delta) => {
    frames.current++
    elapsed.current += delta
    if (elapsed.current < 0.5) return

    onFps(Math.round(frames.current / elapsed.current))
    frames.current = 0
    elapsed.current = 0
  })

  return null
}
