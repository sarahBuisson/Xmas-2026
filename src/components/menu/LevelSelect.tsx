import { Link } from 'react-router-dom'
import { LEVELS } from '@config/levels'

export function LevelSelect() {
  return (
    <main className="app-shell level-select">
      <section className="level-select-panel" aria-labelledby="level-select-title">
        <p className="level-select-eyebrow">New Game</p>
        <h1 id="level-select-title">Select a Level</h1>
        <p>Choose the level you want to play.</p>
        <div className="level-select-list">
          {LEVELS.map((level) => (
            <Link key={level.id} className="level-select-item" to={`/menu/new-game/${level.id}`}>
              <span>Level {level.id}</span>
              <strong>{level.name}</strong>
            </Link>
          ))}
        </div>
        <Link className="level-select-back" to="/menu">Back to Menu</Link>
      </section>
    </main>
  )
}
