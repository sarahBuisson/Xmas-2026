import { Link } from 'react-router-dom'
import { LEVELS } from '@config/levels'

export function LevelSelect() {
  return (
    <main className="app-shell level-select">
      <section className="level-select-panel" aria-labelledby="level-select-title">
        <p className="level-select-eyebrow">Nouvelle partie</p>
        <h1 id="level-select-title">Choisir un niveau</h1>
        <p>Choisissez le niveau auquel vous souhaitez jouer.</p>
        <div className="level-select-list">
          {LEVELS.map((level) => (
            <Link key={level.id} className="level-select-item" to={`/menu/new-game/${level.id}`}>
              <span>Niveau {level.id}</span>
              <strong>{level.name}</strong>
            </Link>
          ))}
        </div>
        <Link className="level-select-back" to="/menu">Retour au menu</Link>
      </section>
    </main>
  )
}
