import type { FossilHistoryEntry } from '../lib/history'
import './HistoryTray.css'

type HistoryTrayProps = {
  entries: FossilHistoryEntry[]
  onSelect: (entry: FossilHistoryEntry) => void
  onDelete: (id: string) => void
  /** Formation mode: tray seeds / stages fossils instead of loading into Edit. */
  formationMode?: boolean
  selectedId?: string | null
  disabled?: boolean
  /** Stellar system: planets formed by collisions, shown as a row above the fossils. */
  planets?: Array<{ id: string; label: string; thumb: string }>
  onSelectPlanet?: (id: string) => void
  onDeletePlanet?: (id: string) => void
  /** Saved planet currently shown on the stage (single-planet view). */
  selectedPlanetId?: string | null
}

export default function HistoryTray({
  entries,
  onSelect,
  onDelete,
  formationMode = false,
  selectedId = null,
  disabled = false,
  planets = [],
  onSelectPlanet,
  onDeletePlanet,
  selectedPlanetId = null,
}: HistoryTrayProps) {
  if (entries.length === 0 && planets.length === 0) return null

  return (
    <div
      className={`history-tray${formationMode ? ' history-tray--formation' : ''}`}
      aria-label={formationMode ? 'Saved fossils for planet formation' : 'Saved fossils'}
    >
      {planets.length > 0 ? (
        <>
          <p className="history-tray__caption">Saved planets</p>
          <ul className="history-tray__list history-tray__list--planets">
            {planets.map((p) => (
              <li key={p.id} className="history-tray__cell">
                <button
                  type="button"
                  className={`history-tray__item history-tray__item--planet${
                    selectedPlanetId === p.id ? ' history-tray__item--selected' : ''
                  }`}
                  title={formationMode ? `Add ${p.label} back to the system` : `View ${p.label}`}
                  disabled={disabled}
                  onClick={() => onSelectPlanet?.(p.id)}
                >
                  {p.thumb ? <img src={p.thumb} alt="" className="history-tray__thumb" /> : null}
                  <span className="history-tray__digits">{p.label}</span>
                </button>
                <button
                  type="button"
                  className="history-tray__delete"
                  aria-label={`Remove ${p.label} from saved planets`}
                  title="Remove"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDeletePlanet?.(p.id)
                  }}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {entries.length > 0 && (formationMode || planets.length > 0) ? (
        <p className="history-tray__caption">{formationMode ? 'Add to system' : 'Saved fossils'}</p>
      ) : null}
      <ul className="history-tray__list">
        {entries.map((entry) => {
          const selected = selectedId === entry.id
          return (
            <li key={entry.id} className="history-tray__cell">
              <button
                type="button"
                className={`history-tray__item${selected ? ' history-tray__item--selected' : ''}`}
                title={
                  formationMode
                    ? `Add ${entry.digits} to planet`
                    : `${entry.digits} · seed ${entry.seed}`
                }
                disabled={disabled}
                onClick={() => onSelect(entry)}
              >
                <img src={entry.thumb} alt="" className="history-tray__thumb" />
                <span className="history-tray__digits">{entry.digits}</span>
              </button>
              {!formationMode ? (
                <button
                  type="button"
                  className="history-tray__delete"
                  aria-label={`Delete ${entry.digits}`}
                  title="Delete"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(entry.id)
                  }}
                >
                  ×
                </button>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
