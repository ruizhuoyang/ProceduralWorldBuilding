import { useEffect, useState } from 'react'
import { getMaterialBalls } from '../lib/materialBalls'
import {
  auToAxis,
  FROST_LINE_AU,
  HABITABLE_AU,
  SURFACE_PRESETS,
  SURFACE_RANGES,
  surfacePreset,
  type SurfaceKind,
  type SurfaceMaterial,
} from '../lib/surfaceMaterial'
import { FieldLabel } from './paletteUi'
import './SurfacePalette.css'

type Channel = Exclude<keyof SurfaceMaterial, 'kind'>

type ChannelSpec = { key: Channel; label: string; tip: string; step: number; digits?: number }

const BSDF: Record<string, ChannelSpec> = {
  metalness: { key: 'metalness', label: 'Metallic', tip: 'Conductor vs dielectric. Patina patches stay non-metallic.', step: 0.01 },
  roughness: { key: 'roughness', label: 'Roughness', tip: 'Micro-surface scatter: 0 = mirror / polished, 1 = chalky.', step: 0.01 },
  transmission: { key: 'transmission', label: 'Transmission', tip: 'Light passing through the body (glass, ice).', step: 0.01 },
  ior: { key: 'ior', label: 'IOR', tip: 'Index of refraction. Ice 1.31, quartz 1.54, diamond 2.42.', step: 0.01 },
  thickness: { key: 'thickness', label: 'Thickness', tip: 'Optical depth for refraction and absorption tint.', step: 0.05 },
  clearcoat: { key: 'clearcoat', label: 'Clearcoat', tip: 'Thin glossy layer on top (polish, wet glaze, sea film).', step: 0.01 },
  sheen: { key: 'sheen', label: 'Sheen', tip: 'Soft rim scatter from haze or frost.', step: 0.01 },
  iridescence: { key: 'iridescence', label: 'Iridescence', tip: 'Thin-film colour on crystal faces.', step: 0.01 },
  envIntensity: { key: 'envIntensity', label: 'Reflections', tip: 'Studio environment reflection strength.', step: 0.01 },
  sparkle: { key: 'sparkle', label: 'Sparkle', tip: 'Glints: granular dust at the rim, star points on facets.', step: 0.01 },
}

const FORMATION: Record<string, ChannelSpec> = {
  relief: { key: 'relief', label: 'Crust relief', tip: 'Scales every displacement term (digits, fBm, landforms, grain).', step: 0.01 },
  facets: { key: 'facets', label: 'Facet density', tip: 'Icosphere frequency used as crystal faces — higher = more, smaller facets.', step: 1, digits: 0 },
  bands: { key: 'bands', label: 'Cloud bands', tip: 'Number of latitude bands from zonal winds.', step: 1, digits: 0 },
  escape: { key: 'escape', label: 'Circling gas', tip: 'Haze lifted off the cloud tops that stays bound and orbits the planet, winding into spiral filaments.', step: 0.01 },
  oblateness: { key: 'oblateness', label: 'Oblateness', tip: 'Polar flattening from fast spin (Jupiter 0.065).', step: 0.005, digits: 3 },
}

/** Only the inputs that matter for each class — like a material editor's relevant sockets. */
const CHANNELS: Record<SurfaceKind, { bsdf: string[]; formation: string[] }> = {
  metal: { bsdf: ['metalness', 'roughness', 'clearcoat', 'envIntensity'], formation: ['relief'] },
  rock: { bsdf: ['roughness', 'metalness', 'sheen', 'envIntensity'], formation: ['relief'] },
  crystal: {
    bsdf: ['transmission', 'ior', 'thickness', 'roughness', 'iridescence', 'sparkle', 'clearcoat', 'envIntensity'],
    formation: ['facets', 'relief'],
  },
  liquid: {
    bsdf: ['transmission', 'ior', 'thickness', 'roughness', 'iridescence', 'sparkle', 'clearcoat', 'envIntensity'],
    formation: ['relief'],
  },
  ice: { bsdf: ['transmission', 'ior', 'roughness', 'sheen', 'sparkle', 'clearcoat', 'envIntensity'], formation: ['relief'] },
  gas: { bsdf: ['roughness', 'sheen', 'envIntensity'], formation: ['escape', 'bands', 'oblateness', 'relief'] },
}

const ZONE_W = 268
const ZONE_H = 92
const AXIS_X0 = 18
const AXIS_X1 = ZONE_W - 8
const ax = (au: number) => AXIS_X0 + auToAxis(au) * (AXIS_X1 - AXIS_X0)

function FormationZones({ kind }: { kind: SurfaceKind }) {
  const rowH = 9
  const top = 14
  return (
    <svg
      className="surface-zones"
      viewBox={`0 0 ${ZONE_W} ${ZONE_H}`}
      role="img"
      aria-label="Formation zones by distance from the star"
    >
      <defs>
        <radialGradient id="sz-star" cx="0" cy="0.5" r="1">
          <stop offset="0" stopColor="#fff3d6" />
          <stop offset="0.35" stopColor="#f0a040" stopOpacity="0.7" />
          <stop offset="1" stopColor="#f0a040" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="40" height={ZONE_H - 14} fill="url(#sz-star)" />
      <rect
        x={ax(HABITABLE_AU[0])}
        y={top - 4}
        width={ax(HABITABLE_AU[1]) - ax(HABITABLE_AU[0])}
        height={SURFACE_PRESETS.length * rowH + 6}
        className="surface-zones__hz"
      />
      <line
        x1={ax(FROST_LINE_AU)}
        x2={ax(FROST_LINE_AU)}
        y1={top - 6}
        y2={top + SURFACE_PRESETS.length * rowH + 4}
        className="surface-zones__frost"
      />
      <text x={ax(FROST_LINE_AU) + 3} y={top - 7} className="surface-zones__tag surface-zones__tag--frost">
        frost line
      </text>
      <text x={ax(HABITABLE_AU[0])} y={top - 7} className="surface-zones__tag surface-zones__tag--hz">
        habitable
      </text>
      {SURFACE_PRESETS.map((p, i) => {
        const y = top + i * rowH
        const on = p.kind === kind
        return (
          <g key={p.kind} className={on ? 'is-on' : ''}>
            <rect
              x={ax(p.au[0])}
              y={y}
              width={Math.max(3, ax(p.au[1]) - ax(p.au[0]))}
              height={5}
              rx={1}
              className="surface-zones__bar"
            />
            {on ? (
              <text x={ax(p.au[1]) + 4} y={y + 5} className="surface-zones__name">
                {p.label}
              </text>
            ) : null}
          </g>
        )
      })}
      {[0.2, 0.5, 1, 2, 5, 10, 30].map((au) => (
        <g key={au}>
          <line x1={ax(au)} x2={ax(au)} y1={ZONE_H - 13} y2={ZONE_H - 10} className="surface-zones__tick" />
          <text x={ax(au)} y={ZONE_H - 2} className="surface-zones__axis">
            {au}
          </text>
        </g>
      ))}
      <text x={AXIS_X1} y={ZONE_H - 2} className="surface-zones__axis surface-zones__axis--unit">
        AU
      </text>
    </svg>
  )
}

function Slider({
  spec,
  value,
  onChange,
}: {
  spec: ChannelSpec
  value: number
  onChange: (v: number) => void
}) {
  const [lo, hi] = SURFACE_RANGES[spec.key]
  const id = `surface-${spec.key}`
  return (
    <>
      <FieldLabel htmlFor={id} tip={spec.tip} value={value.toFixed(spec.digits ?? 2)}>
        {spec.label}
      </FieldLabel>
      <input
        id={id}
        className="controls__slider"
        type="range"
        min={lo}
        max={hi}
        step={spec.step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </>
  )
}

export default function SurfacePalette({
  surface,
  active,
  onPreset,
  onReset,
  onChange,
}: {
  surface: SurfaceMaterial
  /** false = plain stone: no ball picked, no material card. */
  active: boolean
  /** Ball click (clicking the picked ball again clears the material). */
  onPreset: (kind: SurfaceKind) => void
  /** Re-apply a preset's defaults without toggling it off. */
  onReset: (kind: SurfaceKind) => void
  onChange: (patch: Partial<SurfaceMaterial>) => void
}) {
  const [balls, setBalls] = useState<Partial<Record<SurfaceKind, string>>>({})
  useEffect(() => {
    let alive = true
    getMaterialBalls().then((b) => {
      if (alive) setBalls(b)
    })
    return () => {
      alive = false
    }
  }, [])

  const preset = surfacePreset(surface.kind)
  const channels = CHANNELS[surface.kind]

  return (
    <section className="controls__block surface-palette">
      <span className="controls__label">Planet material</span>

      <div className="surface-balls" role="radiogroup" aria-label="Surface class">
        {SURFACE_PRESETS.map((p) => {
          const on = active && surface.kind === p.kind
          return (
            <button
              key={p.kind}
              type="button"
              role="radio"
              aria-checked={on}
              className={`surface-ball${on ? ' is-on' : ''}`}
              title={on ? `${p.label} — click again to remove the material` : `${p.label} — ${p.composition}`}
              onClick={() => onPreset(p.kind)}
            >
              {balls[p.kind] ? (
                <img src={balls[p.kind]} alt="" draggable={false} />
              ) : (
                <span className={`surface-ball__fallback surface-ball__fallback--${p.kind}`} aria-hidden />
              )}
              <span className="surface-ball__name">{p.label}</span>
              <span className="surface-ball__sub">{p.short}</span>
            </button>
          )
        })}
      </div>

      {!active ? (
        <p className="surface-palette__hint">Plain stone. Pick a material; click it again to remove it.</p>
      ) : (
        <>
          <FormationZones kind={surface.kind} />

          <div className="surface-card">
            <div className="surface-card__facts">
              <span>
                <b>{preset.au[0]}–{preset.au[1]}</b> AU
              </span>
              <span>
                <b>{preset.tempK}</b>
              </span>
              <span>
                ρ <b>{preset.density}</b> g/cm³
              </span>
            </div>
            <p className="surface-card__comp">{preset.composition}</p>
            <p className="surface-card__text">{preset.formation}</p>
            <ul className="surface-card__rules">
              {preset.rules.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>

          <div className="surface-group">
            <span className="surface-group__title">Formation</span>
            {channels.formation.map((k) => (
              <Slider key={k} spec={FORMATION[k]!} value={surface[FORMATION[k]!.key]} onChange={(v) => onChange({ [k]: v })} />
            ))}
          </div>

          <div className="surface-group">
            <span className="surface-group__title">Surface BSDF</span>
            {channels.bsdf.map((k) => (
              <Slider key={k} spec={BSDF[k]!} value={surface[BSDF[k]!.key]} onChange={(v) => onChange({ [k]: v })} />
            ))}
          </div>

          <button type="button" className="controls__btn surface-reset" onClick={() => onReset(surface.kind)}>
            Reset {preset.label} preset
          </button>
        </>
      )}
    </section>
  )
}
