import { summarizeCaughtObjects } from './caughtSummary'
import type { GameObject } from './gameSimulation'

export function CaughtObjectsList({ objects }: { objects: GameObject[] }) {
  if (objects.length === 0) return <p>No objects caught.</p>

  return (
    <ul className="caught-list">
      {summarizeCaughtObjects(objects).map(({ kind, label, count, variations }) => (
        <li key={kind}>
          {count} {label}s
          {variations.length > 0 &&
            `, of which ${variations.map((variation) => `${variation.count} ${variation.name}`).join(', ')}`}
        </li>
      ))}
    </ul>
  )
}
