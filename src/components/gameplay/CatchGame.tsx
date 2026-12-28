import { Canvas, useFrame } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { GameScene, type GameControlMode } from './catch-game-components/GameScene'
import { LEVELS } from '@config/levels.ts'
import { createLevelMusic } from '@services/game/levelMusic.ts'
import type { LevelMusicPlayer } from '@services/game/levelMusic.ts'
import { startLevelAmbience } from '@services/game/levelAmbience.ts'
import type { LevelAmbiencePlayer } from '@services/game/levelAmbience.ts'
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
  const [runId, setRunId] = useState(0)
  // The phase belongs to a level: when the URL changes level, the new level starts at its intro.
  const [phaseState, setPhaseState] = useState<{ levelId: number; phase: GamePhase }>({ levelId: level.id, phase: 'intro' })
  const phase: GamePhase = phaseState.levelId === level.id ? phaseState.phase : 'intro'
  const setPhase = (nextPhase: GamePhase) => setPhaseState({ levelId: level.id, phase: nextPhase })
  const [timeLeft, setTimeLeft] = useState(level.durationSeconds)
  const [musicError, setMusicError] = useState('')
  const [ambienceError, setAmbienceError] = useState('')
  const [controlMode, setControlMode] = useState<GameControlMode>('keyboard')
  const [hasStartedGameplay, setHasStartedGameplay] = useState(false)
  const navigate = useNavigate()
  const musicPlayer = useRef<LevelMusicPlayer | null>(null)
  const resumeIntroMusic = useRef<(() => void) | null>(null)
  const ambiencePlayer = useRef<LevelAmbiencePlayer | null>(null)
  const audioSession = useRef(0)
  const comboRef = useRef(0)
  const lastCatchAt = useRef<number | null>(null)
  const scoreRef = useRef(0)
  const comboTimeout = useRef<number | null>(null)
  const isFinalLevel = levelIndex === LEVELS.length - 1

  const toggleDebug = useCallback(() => setDebug((visible) => !visible), [])
  const handleScore = useCallback((note: number | null) => {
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
    if (note !== null) musicPlayer.current?.playNote(note)
    if (nextScore > bestScore) setBestScore(nextScore)

    if (comboTimeout.current !== null) window.clearTimeout(comboTimeout.current)
    comboTimeout.current = window.setTimeout(() => {
      comboRef.current = 0
      setCombo(0)
    }, 3000)
  }, [bestScore])

  const handleMiss = useCallback((note: number) => {
    musicPlayer.current?.playMissedNote(note)
  }, [])

  useEffect(() => {
    let active = true
    let melodyStarted = false
    let player: LevelMusicPlayer | null = null
    const sessionRef = audioSession
    try {
      player = createLevelMusic(level.music.instrument)
      const currentPlayer = player
      musicPlayer.current = currentPlayer
      const resume = () => {
        void currentPlayer.resume().then(() => {
          if (!active || melodyStarted) return
          melodyStarted = true
          setMusicError('')
          void currentPlayer.playMelody(level.music)
        }).catch((error: unknown) => {
          if (!active) return
          setMusicError(error instanceof Error ? `Music unavailable: ${error.message}` : 'Music unavailable.')
        })
      }
      resumeIntroMusic.current = resume
      resume()
    } catch (error) {
      queueMicrotask(() => {
        if (active) setMusicError(error instanceof Error ? `Music unavailable: ${error.message}` : 'Music unavailable.')
      })
    }

    return () => {
      active = false
      sessionRef.current++
      resumeIntroMusic.current = null
      player?.stop()
      if (musicPlayer.current === player) musicPlayer.current = null
      ambiencePlayer.current?.stop()
      ambiencePlayer.current = null
      if (comboTimeout.current !== null) window.clearTimeout(comboTimeout.current)
    }
  }, [level.id, level.music, runId])

  useEffect(() => {
    try {
      window.localStorage.setItem(BEST_SCORE_KEY, String(bestScore))
    } catch (error) {
      console.warn('Unable to save the best score.', error)
    }
  }, [bestScore])

  const startLevel = () => {
    setHasStartedGameplay(true)
    setAmbienceError('')
    if (comboTimeout.current !== null) window.clearTimeout(comboTimeout.current)
    const session = ++audioSession.current
    resumeIntroMusic.current?.()
    ambiencePlayer.current?.stop()
    ambiencePlayer.current = null
    const reportAmbienceError = () => {
      if (audioSession.current === session) setAmbienceError('Background sound unavailable.')
    }
    try {
      const ambience = startLevelAmbience(level.ambience, reportAmbienceError)
      ambiencePlayer.current = ambience
      void ambience.ready.catch(reportAmbienceError)
    } catch (error) {
      console.warn('Unable to start background sound.', error)
      reportAmbienceError()
    }
    setTimeLeft(level.durationSeconds)
    setLevelScore(0)
    setCaughtObjects(0)
    setHighestCombo(0)
    comboRef.current = 0
    lastCatchAt.current = null
    setCombo(0)
    setPhase('playing')
  }

  const finishLevel = () => {
    audioSession.current++
    musicPlayer.current?.stop()
    musicPlayer.current = null
    ambiencePlayer.current?.stop()
    ambiencePlayer.current = null
    setPhase('finale')
  }

  const restartGame = () => {
    audioSession.current++
    musicPlayer.current?.stop()
    musicPlayer.current = null
    ambiencePlayer.current?.stop()
    ambiencePlayer.current = null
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

  if (requestedLevelIndex === -1) return <Navigate to={getLevelRoute(LEVELS[0].id)} replace />

  return (
    <main className="app-shell is-game">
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
              onMiss={handleMiss}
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
          <strong>Level {level.id}/{LEVELS.length} · {level.name}</strong>
          <p>Score: {score} · Best: {bestScore} · Time: {phase === 'intro' ? level.durationSeconds : timeLeft}s</p>
          {(musicError || ambienceError) && (
            <p role="status">{[musicError, ambienceError].filter(Boolean).join(' ')}</p>
          )}
          {combo > 0 && (
            <p className="combo-feedback">
              Combo x{combo} · multiplier x{Math.floor(combo / 5) + 1}
            </p>
          )}
          <p>
            {controlMode === 'keyboard'
              ? 'Arrow keys, WASD, or ZQSD: move the basket · Mouse: rotate the view'
              : controlMode === 'mouse'
                ? 'Mouse: move the basket · Arrow keys, WASD, or ZQSD: steer the camera'
                : 'Tap or click the screen to move the basket there'}
            {' · F3 or X: toggle collision debug'}
          </p>
          {debug && (
            <div className="debug-controls">
              <p>FPS : {fps}</p>
              <label>
                Gravity: {gravity.toFixed(1)}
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
        <button type="button" onClick={() => navigate('/menu')}>Back to Menu</button>
      </div>
      {phase !== 'playing' && phase !== 'finale' && (
        <div className="level-overlay">
          <section className="level-panel" aria-live="polite">
            {phase === 'intro' ? (
              <>
                <p className="level-eyebrow">Level {level.id} / {LEVELS.length}</p>
                <h1>{level.name}</h1>
                <p>{level.intro}</p>
                {!hasStartedGameplay && (
                  <ControlModePicker value={controlMode} onChange={setControlMode} />
                )}
                <button type="button" onClick={startLevel}>Start Level</button>
                {musicError && <p className="level-error" role="status">{musicError}</p>}
                {ambienceError && <p className="level-error" role="status">{ambienceError}</p>}
              </>
            ) : (
              <>
                <p className="level-eyebrow">{isFinalLevel ? 'Game Complete' : 'Level Results'}</p>
                <h1>{isFinalLevel ? 'Well Done!' : level.name}</h1>
                <p>Objects caught: {caughtObjects}</p>
                <p>Level score: {levelScore} points</p>
                <p>Best combo: x{highestCombo} · best score: {bestScore}</p>
                <p>
                  Breakdown: {caughtObjects} × 100 = {caughtObjects * 100} base points,
                  + {levelScore - caughtObjects * 100} multiplier points
                  = {levelScore} points.
                </p>
                <p>
                  Keep your combo going by catching the next object within 3 seconds.
                  The multiplier increases by 1 for every 5 consecutive catches.
                </p>
                {isFinalLevel ? (
                  <>
                    <button type="button" onClick={continueAfterResults}>Back to Menu</button>
                    <button type="button" onClick={restartGame}>Play Again</button>
                  </>
                ) : (
                  <button type="button" onClick={continueAfterResults}>Next Level</button>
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
    <div className="game-control-switch" role="group" aria-label="Control mode">
      <button type="button" aria-pressed={value === 'keyboard'} onClick={() => onChange('keyboard')}>
        Keyboard Basket
      </button>
      <button type="button" aria-pressed={value === 'mouse'} onClick={() => onChange('mouse')}>
        Mouse Basket
      </button>
      <button type="button" aria-pressed={value === 'mobile'} onClick={() => onChange('mobile')}>
        Mobile Mode
      </button>
    </div>
  )
}

function loadBestScore(): number {
  try {
    const savedScore = Number(window.localStorage.getItem(BEST_SCORE_KEY) ?? 0)
    return Number.isFinite(savedScore) && savedScore >= 0 ? savedScore : 0
  } catch (error) {
    console.warn('Unable to read the saved best score.', error)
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
