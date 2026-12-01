// Debug layer (Class 11 · "Demonstrate procedural content"): the rules and parameters behind the
// stone on screen, not just the result. Every number is computed from the same inputs the mesh
// builder uses, so editing the digits or a slider updates this chain live.
import { useMemo } from 'react'
import { buildRiftCentres, buildPlateCentres } from '../lib/cracks'
import { TERM_INFO } from '../lib/debugLayers'
import { buildDigitRegions } from '../lib/digitRegions'
import { hashDigits } from '../lib/hashDigits'
import { buildLandformSites, LANDFORM_KINDS } from '../lib/landforms'
import { SURFACE_PRESETS } from '../lib/surfaceMaterial'
import { normalizeMeshResolution, type FossilParams } from '../lib/types'
import './RulesOverlay.css'

type Props = {
  params: FossilParams
  cracks: boolean
  /** Edit palette open on the right: sit to its left. */
  edit: boolean
}

const f2 = (n: number) => n.toFixed(2)

export default function RulesOverlay({ params, cracks, edit }: Props) {
  const seed = hashDigits(params.digits)
  const regions = useMemo(
    () => buildDigitRegions(params.digits, params.digitStrength),
    [params.digits, params.digitStrength],
  )
  const liquid = params.surface?.kind === 'liquid'
  const sites = useMemo(
    () => (liquid ? [] : buildLandformSites(seed, params.landformLayers)),
    [liquid, seed, params.landformLayers],
  )
  const siteCounts = LANDFORM_KINDS.map((k) => ({
    label: k.label,
    n: sites.filter((s) => s.kind === k.value).length,
  })).filter((k) => k.n > 0)
  const rifts = useMemo(() => buildRiftCentres(seed).length, [seed])
  const plates = useMemo(() => buildPlateCentres(seed).length, [seed])
  const preset = SURFACE_PRESETS.find((p) => p.kind === params.surface?.kind)
  const relief = params.surface?.relief ?? 1
  const freq = normalizeMeshResolution(params.detail)

  return (
    <aside className={`rules${edit ? ' rules--edit' : ''}`} aria-label="Procedural rules and parameters">
      <header className="rules__head">Rules &amp; parameters</header>

      <ol className="rules__steps">
        <li>
          <span className="rules__k">input → seed</span>
          <code>
            “{params.digits}” <span className="rules__op">→ FNV-1a hash →</span> {seed}
          </code>
          <span className="rules__note">Same digits, same stone — every random choice below reads this seed.</span>
        </li>

        <li>
          <span className="rules__k">digits → bumps</span>
          <div className="rules__digits">
            {regions.map((r) => (
              <span key={r.index} className="rules__digit" title={`digit ${r.digit} → height ${f2(r.bumpStrength)}`}>
                <b>{r.digit}</b>
                <i style={{ height: `${4 + (r.digit / 9) * 18}px` }} />
              </span>
            ))}
          </div>
          <span className="rules__note">
            One region per digit on a golden spiral; height = (d/9)·{f2(params.digitStrength)}
          </span>
        </li>

        <li>
          <span className="rules__k">radius field</span>
          <code className="rules__formula">
            r(dir) = {f2(params.baseRadius)}
            <span style={{ color: TERM_INFO.digit.color }}> + digits</span>
            <span style={{ color: TERM_INFO.fbm.color }}>
              {' '}+ fbm(dir·{f2(params.noiseScale)}, {params.fbmOctaves} oct)·{f2(params.noiseStrength)}
            </span>
            <span style={{ color: TERM_INFO.landform.color }}> + landforms</span>
            <span style={{ color: TERM_INFO.grain.color }}> + grain·{f2(params.normalStrength)}</span>
          </code>
          <span className="rules__note">
            × relief {f2(relief)}, clamped to [{f2(params.radiusMin)}, {f2(params.radiusMax)}]
          </span>
        </li>

        <li>
          <span className="rules__k">landforms</span>
          {siteCounts.length > 0 ? (
            <code>
              {siteCounts.map((s) => `${s.label} ×${s.n}`).join(' · ')}
            </code>
          ) : (
            <code className="rules__off">{liquid ? 'none (liquid smooths relief)' : 'no layer enabled'}</code>
          )}
          <span className="rules__note">Scattered by count + cluster, kept apart by their spans</span>
        </li>

        <li>
          <span className="rules__k">surface shader</span>
          <code>
            {preset?.label ?? 'Plain stone'} · {params.stoneColors.length} colour
            {params.stoneColors.length === 1 ? '' : 's'} · height blend {f2(params.heightBlend)}
          </code>
          <div className="rules__swatches">
            {params.stoneColors.map((c, i) => (
              <span key={`${c}-${i}`} style={{ background: c }} title={c} />
            ))}
          </div>
        </li>

        <li className={cracks ? '' : 'rules__dim'}>
          <span className="rules__k">cracks</span>
          <code>
            Voronoi: {rifts} rift cells · {plates} plate cells
          </code>
          <span className="rules__note">
            {cracks ? 'Seams = where F2 − F1 = 0; shatters along the rift cells' : 'Off — top bar Crack & shatter'}
          </span>
        </li>

        <li>
          <span className="rules__k">mesh</span>
          <code>
            icosphere f={freq} · ≈{(20 * freq * freq).toLocaleString()} faces
          </code>
        </li>
      </ol>
    </aside>
  )
}
