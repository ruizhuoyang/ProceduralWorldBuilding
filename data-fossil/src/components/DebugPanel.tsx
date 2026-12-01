import {
  TERM_INFO,
  TERM_KEYS,
  type DebugEvent,
  type DebugSettings,
  type HeatmapChannel,
  type TermStats,
} from '../lib/debugLayers'
import './DebugPanel.css'

type DebugPanelProps = {
  settings: DebugSettings
  onChange: (patch: Partial<DebugSettings>) => void
  stats: Record<string, TermStats> | null
  events: DebugEvent[]
  onClearEvents: () => void
  onPlayTimelapse: () => void
  /** Studio rock is on screen (heatmap / timelapse available). */
  studio: boolean
  /** Stellar system is on screen (collision layer available). */
  system: boolean
  onClose: () => void
}

const HEATMAP_OPTIONS: { value: HeatmapChannel; label: string }[] = [
  { value: 'off', label: 'Off' },
  { value: 'dominant', label: 'Dominant' },
  { value: 'digit', label: 'Digits' },
  { value: 'fbm', label: 'fBm' },
  { value: 'landform', label: 'Land' },
  { value: 'grain', label: 'Grain' },
]

function formatTime(t: number) {
  const d = new Date(t)
  return `${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

function Toggle({
  label,
  hint,
  on,
  onToggle,
}: {
  label: string
  hint: string
  on: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      className={`debug-panel__toggle${on ? ' debug-panel__toggle--on' : ''}`}
      aria-pressed={on}
      onClick={onToggle}
    >
      <span className="debug-panel__check" aria-hidden />
      <span className="debug-panel__toggle-text">
        <span>{label}</span>
        <small>{hint}</small>
      </span>
    </button>
  )
}

export default function DebugPanel({
  settings,
  onChange,
  stats,
  events,
  onClearEvents,
  onPlayTimelapse,
  studio,
  system,
  onClose,
}: DebugPanelProps) {
  const heatDiverging = settings.heatmap !== 'off' && settings.heatmap !== 'dominant'

  return (
    <aside className="debug-panel" aria-label="Debug layers">
      <header className="debug-panel__head">
        <span>Debug layers</span>
        <button type="button" className="debug-panel__close" aria-label="Close debug panel" onClick={onClose}>
          ×
        </button>
      </header>

      <section className="debug-panel__section">
        <h3>Generation · algorithm</h3>
        <div className="debug-panel__label">Displacement heatmap</div>
        <div className="debug-panel__seg" role="group" aria-label="Heatmap channel">
          {HEATMAP_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              disabled={!studio && opt.value !== 'off'}
              className={settings.heatmap === opt.value ? 'is-on' : ''}
              aria-pressed={settings.heatmap === opt.value}
              onClick={() => onChange({ heatmap: opt.value })}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {heatDiverging ? (
          <div className="debug-panel__ramp">
            <span>pushed in</span>
            <i />
            <span>pushed out</span>
          </div>
        ) : null}

        <ul className="debug-panel__terms">
          {TERM_KEYS.map((k) => {
            const s = stats?.[k]
            const pct = s ? s.share * 100 : 0
            return (
              <li key={k} className={settings.heatmap === k ? 'is-on' : ''}>
                <i style={{ background: TERM_INFO[k].color }} />
                <span className="debug-panel__term-name">{TERM_INFO[k].label}</span>
                <span className="debug-panel__bar">
                  <b style={{ width: `${pct}%`, background: TERM_INFO[k].color }} />
                </span>
                <span className="debug-panel__num">{s ? `${pct.toFixed(0)}%` : '—'}</span>
                {s ? (
                  <span className="debug-panel__range">
                    {s.min.toFixed(3)} … {s.max.toFixed(3)}
                  </span>
                ) : null}
              </li>
            )
          })}
        </ul>
        <p className="debug-panel__note">
          Share = Σ|term| / Σ|all terms| over every vertex. Same seeded sampler as the mesh builder.
        </p>

        <button type="button" className="debug-panel__action" disabled={!studio} onClick={onPlayTimelapse}>
          ▶ Timelapse build
        </button>
        {!studio ? <p className="debug-panel__note">Studio rock only — leave system / interior / surface.</p> : null}
      </section>

      <section className="debug-panel__section">
        <h3>Procedural content</h3>
        <Toggle
          label="Rules & parameters"
          hint="digits → seed → bumps, field formula, sites"
          on={settings.rules}
          onToggle={() => onChange({ rules: !settings.rules })}
        />
        <Toggle
          label="Structure"
          hint="digit centres, landform sites, Voronoi cells (with cracks on)"
          on={settings.structure}
          onToggle={() => onChange({ structure: !settings.structure })}
        />
        {settings.structure ? (
          <ul className="debug-panel__legend">
            <li><i style={{ background: '#e0a050' }} />digit centre + falloff</li>
            <li><i style={{ background: '#ff7a45' }} />volcano</li>
            <li><i style={{ background: '#5fb0ff' }} />basin</li>
            <li><i style={{ background: '#c46fd0' }} />cave</li>
            <li><i style={{ background: '#9be27a' }} />ridge spine</li>
            <li><i style={{ background: '#1fd8f0' }} />rift cells (shatter lines)</li>
            <li><i style={{ background: '#3f8f9c' }} />plate cells</li>
          </ul>
        ) : null}
      </section>

      <section className="debug-panel__section">
        <h3>Simulation · logic</h3>
        <Toggle
          label="Collision radii"
          hint={system ? 'contact spheres, pair distance / reach' : 'open the stellar system to see it'}
          on={settings.collisionRadii}
          onToggle={() => onChange({ collisionRadii: !settings.collisionRadii })}
        />
        <Toggle
          label="Event log"
          hint="builds, approaches, hits, merges"
          on={settings.eventLog}
          onToggle={() => onChange({ eventLog: !settings.eventLog })}
        />
      </section>

      <section className="debug-panel__section">
        <h3>Performance · cost</h3>
        <Toggle
          label="Performance overlay"
          hint="FPS, draw calls, triangles, points"
          on={settings.perfOverlay}
          onToggle={() => onChange({ perfOverlay: !settings.perfOverlay })}
        />
      </section>

      {settings.eventLog ? (
        <section className="debug-panel__section debug-panel__log-wrap">
          <h3>
            Event log
            <button type="button" className="debug-panel__clear" onClick={onClearEvents}>
              clear
            </button>
          </h3>
          <ol className="debug-panel__log">
            {events.length === 0 ? <li className="debug-panel__empty">No events yet.</li> : null}
            {events
              .slice()
              .reverse()
              .map((e) => (
                <li key={e.id} className={`debug-panel__ev debug-panel__ev--${e.kind}`}>
                  <time>{formatTime(e.t)}</time>
                  <span className="debug-panel__kind">{e.kind}</span>
                  <span className="debug-panel__text">{e.text}</span>
                </li>
              ))}
          </ol>
        </section>
      ) : null}
    </aside>
  )
}
