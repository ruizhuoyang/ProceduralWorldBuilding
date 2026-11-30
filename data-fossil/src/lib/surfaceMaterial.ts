// Planet surface materials, ordered by the condensation sequence of a protoplanetary disk.
//
// Closer to the star only refractory material survives (metal, then silicate rock). Past the
// frost line (~2.7 AU, ~150 K) water condenses as ice, and an icy core of ~10 Earth masses
// pulls in H/He gas fast enough to become a gas giant. Each class therefore changes the
// *geometry* (formation rules) as well as the *look* (principled-BSDF channels).
import * as THREE from 'three'

export type SurfaceKind = 'metal' | 'rock' | 'crystal' | 'liquid' | 'ice' | 'gas'

/** Look + formation channels. Mirrors a principled BSDF, plus a few planet-only inputs. */
export type SurfaceMaterial = {
  kind: SurfaceKind
  // ── BSDF ──
  metalness: number
  roughness: number
  /** 0 = opaque; 1 = clear glass. */
  transmission: number
  ior: number
  /** Optical thickness for transmission tint / refraction (object units). */
  thickness: number
  clearcoat: number
  /** Soft rim scatter (dust / haze). */
  sheen: number
  /** Thin-film interference (crystal faces). */
  iridescence: number
  /** Studio reflections (environment map) strength. */
  envIntensity: number
  /** Glints: rim dust on liquid / frost, star points on crystal facets. */
  sparkle: number
  // ── Formation (geometry) ──
  /** Multiplier on every displacement term — solid crust height. */
  relief: number
  /** 0 = smooth; else icosphere frequency used as flat crystal faces (higher = smaller). */
  facets: number
  /** Latitude cloud bands (gas giants). */
  bands: number
  /** Polar flattening from fast spin (Jupiter ≈ 0.065). */
  oblateness: number
  /** Gas giants: how much haze circles the planet (key kept as `escape` for saved data). */
  escape: number
}

export type FormationZone = 'inner' | 'habitable' | 'frost' | 'outer'

export type SurfacePreset = {
  kind: SurfaceKind
  label: string
  /** Short class name shown under the material ball. */
  short: string
  zone: FormationZone
  /** Where in the disk this class condenses (AU). */
  au: [number, number]
  /** Condensation temperature (K). */
  tempK: string
  /** Bulk density (g/cm³). */
  density: string
  composition: string
  formation: string
  /** The geometry rules this class applies (shown in the palette). */
  rules: string[]
  colors: string[]
  colorAlts: number[]
  heightBlend: number
  material: SurfaceMaterial
}

const base = (kind: SurfaceKind, m: Partial<SurfaceMaterial>): SurfaceMaterial => ({
  kind,
  metalness: 0,
  roughness: 0.8,
  transmission: 0,
  ior: 1.5,
  thickness: 0.5,
  clearcoat: 0,
  sheen: 0,
  iridescence: 0,
  envIntensity: 0,
  sparkle: 0,
  relief: 1,
  facets: 0,
  bands: 0,
  oblateness: 0,
  escape: 0,
  ...m,
})

/** Palette order (roughly the condensation sequence, inner → outer disk). */
export const SURFACE_PRESETS: SurfacePreset[] = [
  {
    kind: 'metal',
    label: 'Metal',
    short: 'Fe–Ni core',
    zone: 'inner',
    au: [0.2, 0.7],
    tempK: '~1500 K',
    density: '7.9',
    composition: 'Iron–nickel alloy, sulfides',
    formation:
      'Condenses first, closest to the star. A giant impact can strip the rocky mantle and leave a bare metal core (Psyche, Mercury).',
    rules: ['Relief × 0.7 — dense, differentiated body', 'Metallic BSDF with oxidised patina patches'],
    // Metal albedo is its reflectance (F0): iron ≈ 0.56 → light greys; last swatch = rust patina.
    colors: ['#a3a6aa', '#c9cacb', '#ddd6c8', '#8a5a3a'],
    colorAlts: [0, 0.45, 0.85, 1],
    heightBlend: 0.35,
    material: base('metal', {
      metalness: 0.95,
      roughness: 0.38,
      clearcoat: 0.15,
      envIntensity: 1.2,
      relief: 0.7,
    }),
  },
  {
    kind: 'rock',
    label: 'Rock',
    short: 'Silicate',
    zone: 'inner',
    au: [0.5, 2],
    tempK: '~1300 K',
    density: '3.3–5.5',
    composition: 'Olivine, pyroxene, feldspar',
    formation: 'Silicates condense just after metal; dust sticks into planetesimals that collide into terrestrial planets.',
    rules: ['Full relief — digits, fBm and landforms', 'Matte, grainy stone'],
    colors: ['#31312f', '#8e9398', '#c4b49a'],
    colorAlts: [0, 0.5, 1],
    heightBlend: 0.45,
    material: base('rock', {}),
  },
  {
    kind: 'liquid',
    label: 'Liquid',
    short: 'Water world',
    zone: 'habitable',
    au: [0.95, 1.7],
    tempK: '273–373 K',
    density: '1.0–2',
    composition: 'Global liquid water over a small rock core',
    formation:
      'Water from beyond the frost line stays liquid only inside the habitable zone. A fluid body relaxes to hydrostatic equilibrium: no sharp grain, only smooth, slowly flowing lobes.',
    rules: [
      'Smooth hydrostatic surface (fBm ≤ 2 octaves, no grain, no landforms)',
      'Clear refraction IOR 1.33, flowing surface, thin-film iridescence',
    ],
    // Saturated water blue with a peach accent (the warm caustic highlights of liquid glass).
    colors: ['#5f9be0', '#2f63b8', '#f0b6a2'],
    colorAlts: [0, 0.7, 1],
    heightBlend: 0.5,
    material: base('liquid', {
      roughness: 0.05,
      transmission: 1,
      ior: 1.333,
      thickness: 1.6,
      clearcoat: 1,
      iridescence: 0.55,
      envIntensity: 1.6,
      sparkle: 0.35,
      relief: 1.1,
    }),
  },
  {
    kind: 'crystal',
    label: 'Crystal',
    short: 'Silica glass',
    zone: 'inner',
    au: [1, 2.5],
    tempK: '~1000 K',
    density: '2.65',
    composition: 'SiO₂ — quartz / smoky quartz',
    formation:
      'Silica-rich melt that cooled slowly grows crystal faces; impacts shatter them into many small facets. Faces are flat planes, not wrinkles.',
    rules: ['Many small flat facets (facet mesh, jittered face tilt)', 'Transmission + IOR 1.54, star-point glints'],
    // Smoky black glass: the facets are lit by reflections, not by a pale body colour.
    colors: ['#07090b', '#141b21', '#2c3942'],
    colorAlts: [0, 0.6, 1],
    heightBlend: 0.55,
    material: base('crystal', {
      roughness: 0.04,
      transmission: 0.55,
      ior: 1.544,
      thickness: 1.4,
      clearcoat: 1,
      iridescence: 0.2,
      envIntensity: 1.5,
      sparkle: 0.8,
      relief: 0.55,
      facets: 14,
    }),
  },
  {
    kind: 'ice',
    label: 'Ice',
    short: 'Ice shell',
    zone: 'frost',
    au: [2.7, 30],
    tempK: '< 150 K',
    density: '1–2',
    composition: 'Water / CO₂ / NH₃ ice shell over rock',
    formation:
      'Beyond the frost line water freezes onto dust. Tidal flexing cracks the frozen shell into plates with pressure ridges; frost and blown snow bury it in a matte white crust, sculpted by wind into ridges and terraced scarps.',
    rules: [
      'Shell cracks into plates: crevasses + pressure ridges',
      'Snow-capped ridges and terraced scarps; warm ice relaxes broad relief (× 0.85)',
      'Matte wind-packed snow; blue-grey only where cracks and scarps expose old ice',
    ],
    // Shadowed snow is blue-grey, sunlit snow near white — never glassy.
    colors: ['#9fb3c4', '#d9e2ea', '#f4f6f8'],
    colorAlts: [0, 0.4, 1],
    heightBlend: 0.7,
    material: base('ice', {
      roughness: 0.93,
      transmission: 0,
      ior: 1.31,
      thickness: 0.6,
      clearcoat: 0,
      sheen: 0.35,
      envIntensity: 0.12,
      sparkle: 0.06,
      relief: 0.85,
    }),
  },
  {
    kind: 'gas',
    label: 'Gas giant',
    short: 'H / He envelope',
    zone: 'outer',
    au: [4, 30],
    tempK: '< 150 K core',
    density: '0.7–1.6',
    composition: 'Hydrogen, helium, ammonia clouds',
    formation:
      'An icy core of ~10 Earth masses grows past the frost line and runs away, pulling in disk gas. No solid surface — fast spin flattens it and shears the clouds into flowing belts and zones. Haze lifted off the cloud tops stays bound and circles the planet.',
    rules: [
      'No solid relief (× 0.04), landforms vanish',
      'Oblate spheroid; belts and zones flow along alternating jets, one spinning storm',
      'Circling gas: a sheared haze disk orbits the equator and sinks back into the clouds',
    ],
    colors: ['#e9dcc4', '#c79a6b', '#8c5a3c', '#efe7d8', '#b07a55'],
    colorAlts: [0, 0.25, 0.5, 0.75, 1],
    heightBlend: 1,
    material: base('gas', {
      roughness: 0.9,
      sheen: 0.8,
      envIntensity: 0.15,
      relief: 0.04,
      bands: 9,
      oblateness: 0.065,
      escape: 0.6,
    }),
  },
]

export const SURFACE_KINDS = SURFACE_PRESETS.map((p) => p.kind)

export function surfacePreset(kind: SurfaceKind): SurfacePreset {
  return SURFACE_PRESETS.find((p) => p.kind === kind) ?? SURFACE_PRESETS[1]!
}

export const DEFAULT_SURFACE: SurfaceMaterial = { ...surfacePreset('rock').material }

/** Channel ranges for the palette sliders. */
export const SURFACE_RANGES = {
  metalness: [0, 1],
  roughness: [0.02, 1],
  transmission: [0, 1],
  ior: [1, 2.4],
  thickness: [0, 3],
  clearcoat: [0, 1],
  sheen: [0, 1],
  iridescence: [0, 1],
  envIntensity: [0, 2],
  sparkle: [0, 1],
  relief: [0, 1.5],
  facets: [0, 24],
  bands: [0, 24],
  oblateness: [0, 0.15],
  escape: [0, 1],
} as const satisfies Record<Exclude<keyof SurfaceMaterial, 'kind'>, readonly [number, number]>

function clampNum(v: unknown, lo: number, hi: number, fallback: number) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback
  return Math.min(hi, Math.max(lo, v))
}

/**
 * Clamp channels, then enforce the formation rules of the class so a saved / tweaked
 * material can never contradict how that kind of planet forms.
 */
export function normalizeSurface(raw: unknown): SurfaceMaterial {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  // Saves from the first material version used 'ocean'; it became the Liquid class.
  const rawKind = src.kind === 'ocean' ? 'liquid' : src.kind
  const kind: SurfaceKind = SURFACE_KINDS.includes(rawKind as SurfaceKind) ? (rawKind as SurfaceKind) : 'rock'
  const preset = surfacePreset(kind).material
  const out = { kind } as SurfaceMaterial
  for (const key of Object.keys(SURFACE_RANGES) as (keyof typeof SURFACE_RANGES)[]) {
    const [lo, hi] = SURFACE_RANGES[key]
    out[key] = clampNum(src[key], lo, hi, preset[key])
  }
  out.facets = Math.round(out.facets)
  out.bands = Math.round(out.bands)

  switch (kind) {
    case 'gas':
      // No solid surface: no crust relief, facets, metal or glass.
      out.relief = Math.min(out.relief, 0.15)
      out.facets = 0
      out.metalness = 0
      out.transmission = 0
      out.bands = Math.max(out.bands, 3)
      break
    case 'liquid':
      // A fluid body: no facets, bands or metal; it stays clear.
      out.facets = 0
      out.bands = 0
      out.metalness = 0
      out.transmission = Math.max(out.transmission, 0.5)
      out.oblateness = Math.min(out.oblateness, 0.03)
      break
    case 'crystal':
      out.facets = Math.max(out.facets, 4)
      out.bands = 0
      break
    case 'metal':
      out.metalness = Math.max(out.metalness, 0.6)
      out.bands = 0
      break
    default:
      out.bands = 0
  }
  // Only an envelope of free gas can stream away.
  if (kind !== 'gas') out.escape = 0
  return out
}

/** Integer shader id for the stone shader's per-class branches. */
/** Fixed ids — they must match the KIND_* defines in the stone shader, whatever the palette order. */
const KIND_IDS: Record<SurfaceKind, number> = { metal: 0, rock: 1, crystal: 2, liquid: 3, ice: 4, gas: 5 }

export function surfaceKindId(kind: SurfaceKind): number {
  return KIND_IDS[kind]
}

let sharedEnv: THREE.Texture | null = null

/** The main renderer's studio environment (PMREM textures belong to one GL context). */
export function setSharedStudioEnvironment(tex: THREE.Texture | null) {
  sharedEnv = tex
}

/**
 * Push the BSDF channels onto a MeshPhysicalMaterial. Plain MeshStandardMaterials
 * (e.g. the fading merge preview) only take metalness / roughness / reflections.
 *
 * The environment is set per material, not via scene.environment: with a scene environment
 * three.js overrides every material's envMapIntensity with one scene-wide value, which would
 * light plain rock (intensity 0) like polished metal.
 */
export function applySurfacePhysical(
  material: THREE.MeshStandardMaterial,
  surface: SurfaceMaterial,
  env: THREE.Texture | null = sharedEnv,
) {
  material.metalness = surface.metalness
  material.roughness = surface.roughness
  const nextEnv = surface.envIntensity > 0 ? env : null
  if (material.envMap !== nextEnv) {
    material.envMap = nextEnv
    material.needsUpdate = true
  }
  material.envMapIntensity = surface.envIntensity
  const facetsChanged = material.flatShading !== surface.facets > 0
  material.flatShading = surface.facets > 0
  if (material instanceof THREE.MeshPhysicalMaterial) {
    material.transmission = surface.transmission
    material.ior = surface.ior
    material.thickness = surface.thickness
    material.clearcoat = surface.clearcoat
    material.clearcoatRoughness = Math.min(1, surface.roughness * 0.6 + 0.04)
    material.sheen = surface.sheen
    material.sheenRoughness = 0.6
    material.sheenColor.set(surface.kind === 'gas' ? '#f3d9b0' : '#cfe3ff')
    material.iridescence = surface.iridescence
    material.iridescenceIOR = 1.3
    material.specularIntensity = surface.kind === 'gas' ? 0.3 : 1
    const tint = { crystal: '#9fb0b8', liquid: '#3f7fd0', ice: '#d6ecf5' } as Record<string, string>
    material.attenuationColor.set(tint[surface.kind] ?? '#ffffff')
    material.attenuationDistance = surface.kind === 'liquid' ? 1.8 : surface.kind === 'crystal' ? 2.2 : 1.2
    // Liquid film: wide thin-film range → the soft rainbow sheen of a soap / water skin.
    material.iridescenceThicknessRange = surface.kind === 'liquid' ? [120, 720] : [100, 400]
  }
  if (facetsChanged) material.needsUpdate = true
}

/** A physical material ready for the stone shader patch (see enableStoneNoiseMaterial). */
export function createStoneMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 1,
    metalness: 0,
    envMapIntensity: 0,
  })
}

// ── Studio environment ─────────────────────────────────────────────────

/**
 * A small "studio in space" for reflections: black void, one big warm softbox (the star side),
 * a cool fill strip and a thin rim strip — like a product-render HDRI. Without it, metal and
 * glass have nothing to reflect and read as black.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#020203')
  const panel = (w: number, h: number, color: string, intensity: number, pos: THREE.Vector3) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }),
    )
    m.position.copy(pos)
    m.lookAt(0, 0, 0)
    scene.add(m)
  }
  // Soft gradient dome (dim warm top → near-black floor) so metal never reflects pure void.
  const dome = new THREE.SphereGeometry(20, 32, 16)
  const domeCol: number[] = []
  const top = new THREE.Color('#857e74')
  const horizon = new THREE.Color('#2c2d33')
  const floor = new THREE.Color('#060607')
  const pos = dome.getAttribute('position')
  const c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 20
    if (y >= 0) c.copy(horizon).lerp(top, Math.pow(y, 0.8))
    else c.copy(horizon).lerp(floor, Math.min(1, -y * 2.5))
    domeCol.push(c.r, c.g, c.b)
  }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(domeCol, 3))
  scene.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })))

  panel(6, 4, '#fff1dc', 6, new THREE.Vector3(5, 6, 4)) // key softbox
  panel(8, 1.2, '#bcd2ff', 1.6, new THREE.Vector3(-7, 1, 3)) // cool fill strip
  panel(1, 9, '#ffd2a0', 3, new THREE.Vector3(-2, 3, -7)) // warm rim strip
  panel(14, 14, '#16181d', 1, new THREE.Vector3(0, -9, 0)) // faint floor bounce

  const pmrem = new THREE.PMREMGenerator(renderer)
  const tex = pmrem.fromScene(scene, 0.035).texture
  pmrem.dispose()
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh
    mesh.geometry?.dispose()
    ;(mesh.material as THREE.Material | undefined)?.dispose()
  })
  return tex
}

// ── Formation-zone axis (for the palette diagram) ─────────────────────

export const FROST_LINE_AU = 2.7
export const HABITABLE_AU: [number, number] = [0.95, 1.7]
export const ZONE_AXIS_AU: [number, number] = [0.15, 40]

/** Log-scale position 0–1 of a distance on the zone axis. */
export function auToAxis(au: number): number {
  const [lo, hi] = ZONE_AXIS_AU
  return (Math.log(au) - Math.log(lo)) / (Math.log(hi) - Math.log(lo))
}

/**
 * How much of the studio environment is seen *through* the body (refraction).
 * Physical transmission alone only sees opaque scene objects — black space here.
 */
export function surfaceRefraction(surface: SurfaceMaterial): number {
  const k = { liquid: 1, ice: 0.5, crystal: 0.35 } as Partial<Record<SurfaceKind, number>>
  return surface.transmission * (k[surface.kind] ?? 0)
}
