import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Controls from './components/Controls'
import FirebaseControls from './components/FirebaseControls'
import FossilCanvas, { type FossilCanvasHandle } from './components/FossilCanvas'
import HistoryTray from './components/HistoryTray'
import HomePage from './components/HomePage'
import OrbitPalette from './components/OrbitPalette'
import MemoryCard from './components/MemoryCard'
import ViewportToolbar from './components/ViewportToolbar'
import DebugPanel from './components/DebugPanel'
import RulesOverlay from './components/RulesOverlay'
import {
  DEFAULT_DEBUG,
  type DebugEvent,
  type DebugEventKind,
  type DebugSettings,
  type TermStats,
} from './lib/debugLayers'
import { sanitizeDigits } from './lib/hashDigits'
import {
  HISTORY_MAX,
  loadHistory,
  makeHistoryId,
  normalizeMemoryNote,
  saveHistory,
  type FossilHistoryEntry,
} from './lib/history'
import type { SurfaceMemoryInfo } from './lib/planetFormation'
import {
  DEFAULT_ATMOSPHERE,
  DEFAULT_FOSSIL_PARAMS,
  DEFAULT_LIGHTING,
  normalizeAtmosphere,
  normalizeColorAlts,
  normalizeLighting,
  normalizeMeshResolution,
  normalizeOctaves,
  normalizeStoneColors,
  type AtmosphereParams,
  type FossilParams,
  type LightingParams,
  type LandformLayer,
  type ViewportMode,
} from './lib/types'
import { defaultLandformLayers, normalizeLandformLayers } from './lib/landforms'
import {
  DEFAULT_SURFACE,
  normalizeSurface,
  surfacePreset,
  type SurfaceKind,
  type SurfaceMaterial,
} from './lib/surfaceMaterial'
import {
  DEFAULT_ORBIT_SYSTEM,
  defaultPlanetOrbit,
  loadOrbitSystem,
  normalizeOrbitSystem,
  normalizePlanetOrbit,
  saveOrbitSystem,
  type OrbitSystemSettings,
  type PlanetOrbit,
} from './lib/orbit'
import { computeEncounterOrbit } from './lib/encounterOrbit'
import {
  createSystemBodyFromEntry,
  makeBodyId,
  mergeSystemBodies,
  nextPlanetName,
  type BodyCollision,
  type SystemBody,
} from './lib/systemBodies'
import {
  loadSavedPlanets,
  planetSignature,
  renderPlanetThumb,
  SAVED_PLANETS_MAX,
  saveSavedPlanets,
  type SavedPlanet,
} from './lib/planetLibrary'
import { STAR_KINDS, type StarKind } from './lib/solarSystem'
import './App.css'

/** A spot for a new star system: spread around the first one, never too close to another. */
function scatterSystemPos(taken: [number, number, number][]): [number, number, number] {
  let best: [number, number, number] = [26, 0, 0]
  let bestGap = -1
  for (let k = 0; k < 24; k++) {
    const a = Math.random() * Math.PI * 2
    const r = 20 + Math.random() * 16
    const p: [number, number, number] = [Math.cos(a) * r, (Math.random() - 0.5) * 9, Math.sin(a) * r]
    const gap = Math.min(...taken.map((t) => Math.hypot(p[0] - t[0], p[1] - t[1], p[2] - t[2])))
    if (gap > 16) return p
    if (gap > bestGap) {
      bestGap = gap
      best = p
    }
  }
  return best
}

export default function App() {
  const canvasRef = useRef<FossilCanvasHandle>(null)
  /** Home stays outside the project; React state below is kept when returning. */
  const [inProject, setInProject] = useState(false)

  const [draftDigits, setDraftDigits] = useState(DEFAULT_FOSSIL_PARAMS.digits)
  const [draftMemoryNote, setDraftMemoryNote] = useState('')
  const [appliedDigits, setAppliedDigits] = useState(DEFAULT_FOSSIL_PARAMS.digits)
  const [surfaceMemory, setSurfaceMemory] = useState<SurfaceMemoryInfo | null>(null)
  const [noiseStrength, setNoiseStrength] = useState(DEFAULT_FOSSIL_PARAMS.noiseStrength)
  const [noiseScale, setNoiseScale] = useState(DEFAULT_FOSSIL_PARAMS.noiseScale)
  const [digitStrength, setDigitStrength] = useState(DEFAULT_FOSSIL_PARAMS.digitStrength)
  const [fbmOctaves, setFbmOctaves] = useState(DEFAULT_FOSSIL_PARAMS.fbmOctaves)
  const [stoneColors, setStoneColors] = useState<string[]>(() => [
    ...DEFAULT_FOSSIL_PARAMS.stoneColors,
  ])
  const [colorAlts, setColorAlts] = useState<number[]>(() => [
    ...DEFAULT_FOSSIL_PARAMS.colorAlts,
  ])
  const [heightBlend, setHeightBlend] = useState(DEFAULT_FOSSIL_PARAMS.heightBlend)
  const [detail, setDetail] = useState(DEFAULT_FOSSIL_PARAMS.detail)
  const [landformLayers, setLandformLayers] = useState<LandformLayer[]>(() => defaultLandformLayers())
  const [normalStrength, setNormalStrength] = useState(DEFAULT_FOSSIL_PARAMS.normalStrength)
  const [surface, setSurface] = useState<SurfaceMaterial>(() => ({ ...DEFAULT_SURFACE }))
  /** false = plain stone (no material ball picked); clicking the picked ball again returns here. */
  const [materialOn, setMaterialOn] = useState(false)
  /** The stone's own colours, kept while a material's palette is applied. */
  const plainLookRef = useRef<{ stoneColors: string[]; colorAlts: number[]; heightBlend: number } | null>(null)
  const [lighting, setLighting] = useState<LightingParams>(DEFAULT_LIGHTING)
  const [atmosphere, setAtmosphere] = useState<AtmosphereParams>(DEFAULT_ATMOSPHERE)
  const [wireframe, setWireframe] = useState(false)
  const [showWorld, setShowWorld] = useState(true)
  const [showAxesGizmo, setShowAxesGizmo] = useState(true)
  /** Toolbar Spin: the planet turns when you enter; Edit holds it still for editing. */
  const [spinning, setSpinning] = useState(true)
  const [showMapping, setShowMapping] = useState(false)
  const [viewportMode, setViewportMode] = useState<ViewportMode>('view')
  const [orbitSystem, setOrbitSystem] = useState(false)
  /** Top bar: the stone cracks into plates, then shatters (off pulls it back together). */
  const [cracks, setCracks] = useState(false)
  const [interiorView, setInteriorView] = useState(false)
  const [surfaceView, setSurfaceView] = useState(false)
  const [systemBodies, setSystemBodies] = useState<SystemBody[]>([])
  /** Planets formed by collisions, kept in their own tray row (persists in this browser). */
  const [savedPlanets, setSavedPlanets] = useState<SavedPlanet[]>(() => loadSavedPlanets())
  useEffect(() => {
    saveSavedPlanets(savedPlanets)
  }, [savedPlanets])
  /** Save a system body to the planet tray row (Save button on its card). Saving the same body
   *  again replaces its entry with the current state. */
  const handleSaveBody = (id: string) => {
    const body = systemBodies.find((b) => b.id === id)
    if (!body) return
    const snapshot: SystemBody = JSON.parse(JSON.stringify(body)) as SystemBody
    const sig = planetSignature(snapshot)
    void renderPlanetThumb(snapshot.planet).then((thumb) => {
      setSavedPlanets((prev) => {
        const entry: SavedPlanet = {
          id: snapshot.id,
          signature: sig,
          label: snapshot.label,
          thumb,
          savedAt: Date.now(),
          body: snapshot,
        }
        const rest = prev.filter((p) => p.id !== snapshot.id)
        return [...rest, entry].slice(-SAVED_PLANETS_MAX)
      })
    })
  }
  const savedSignatures = new Set(savedPlanets.map((p) => p.signature))
  /** Saved planet shown on the single-planet stage in View (instead of the digits fossil). */
  const [viewedPlanetId, setViewedPlanetId] = useState<string | null>(null)
  const viewedPlanet = savedPlanets.find((p) => p.id === viewedPlanetId) ?? null
  const [selectedBodyId, setSelectedBodyId] = useState<string | null>(null)
  /** First body chosen for Collide with… — waiting for a scene/list target click. */
  const [collideSelectMoverId, setCollideSelectMoverId] = useState<string | null>(null)
  /** Active chase after a target is confirmed (cleared on merge / cancel system). */
  const [approachPair, setApproachPair] = useState<{ moverId: string; targetId: string } | null>(
    null,
  )
  const [orbitSettings, setOrbitSettings] = useState<OrbitSystemSettings>(DEFAULT_ORBIT_SYSTEM)

  // ── Several star systems. The active one's bodies live in systemBodies; the others are
  // parked here and swapped in when you switch. Each system has its own star class.
  // `pos` is where the system sits in the galaxy; the active one is drawn at the origin and
  // the others relative to it, scattered rather than stacked on one spot.
  type StarSystem = { id: string; name: string; star: StarKind; bodies: SystemBody[]; pos: [number, number, number] }
  const [systems, setSystems] = useState<StarSystem[]>(() => [
    { id: 'sys-1', name: 'System 1', star: 'yellow', bodies: [], pos: [0, 0, 0] },
  ])
  const [activeSystemId, setActiveSystemId] = useState('sys-1')
  const activeSystem = systems.find((s) => s.id === activeSystemId) ?? systems[0]!
  const resetChase = () => {
    canvasRef.current?.cancelAccretion()
    setCollideSelectMoverId(null)
    setApproachPair(null)
    setSelectedBodyId(null)
  }
  const switchSystem = (id: string) => {
    if (id === activeSystemId) return
    const target = systems.find((s) => s.id === id)
    if (!target) return
    resetChase()
    setSystems((prev) => prev.map((s) => (s.id === activeSystemId ? { ...s, bodies: systemBodies } : s)))
    setSystemBodies(target.bodies)
    setActiveSystemId(id)
  }
  const addSystem = () => {
    let n = systems.length + 1
    while (systems.some((s) => s.name === `System ${n}`)) n += 1
    const kinds = STAR_KINDS.map((k) => k.value)
    const created: StarSystem = {
      id: `sys-${Date.now().toString(36)}`,
      name: `System ${n}`,
      star: kinds[systems.length % kinds.length]!,
      bodies: [],
      pos: scatterSystemPos(systems.map((s) => s.pos)),
    }
    // Add it where it lives in the galaxy, then fly over (the switch happens on arrival).
    setSystems((prev) => [...prev, created])
    setPendingFly(created.id)
  }
  const renameSystem = (id: string, name: string) => {
    const clean = name.trim().slice(0, 28)
    if (!clean) return
    setSystems((prev) => prev.map((s) => (s.id === id ? { ...s, name: clean } : s)))
  }
  const deleteSystem = (id: string) => {
    if (systems.length <= 1) return
    const rest = systems.filter((s) => s.id !== id)
    if (id === activeSystemId) {
      const next = rest[0]!
      resetChase()
      setSystemBodies(next.bodies)
      setActiveSystemId(next.id)
    }
    setSystems(rest)
  }
  const otherSystems = useMemo(() => {
    const here = activeSystem.pos
    return systems
      .filter((s) => s.id !== activeSystem.id)
      .map((s) => ({
        id: s.id,
        name: s.name,
        star: s.star,
        offset: [s.pos[0] - here[0], s.pos[1] - here[1], s.pos[2] - here[2]] as [number, number, number],
        bodies: s.bodies,
      }))
  }, [systems, activeSystem])
  /** Chip click: fly the camera there (it switches on arrival); switch at once outside the system view. */
  const goToSystem = (id: string) => {
    if (id === activeSystemId) return
    if (!canvasRef.current?.flyToSystem(id)) switchSystem(id)
  }
  const [pendingFly, setPendingFly] = useState<string | null>(null)
  useEffect(() => {
    if (!pendingFly || !otherSystems.some((s) => s.id === pendingFly)) return
    if (!canvasRef.current?.flyToSystem(pendingFly)) switchSystem(pendingFly)
    setPendingFly(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingFly, otherSystems])
  const setSystemStar = (star: StarKind) =>
    setSystems((prev) => prev.map((s) => (s.id === activeSystemId ? { ...s, star } : s)))
  // Stellar-system palette can fold away to leave the scene clear.
  const [orbitPaletteCollapsed, setOrbitPaletteCollapsed] = useState(false)
  const [seed, setSeed] = useState(0)
  const [revision, setRevision] = useState(0)
  const [history, setHistory] = useState<FossilHistoryEntry[]>([])
  const [debugOpen, setDebugOpen] = useState(false)
  const [debug, setDebug] = useState<DebugSettings>(DEFAULT_DEBUG)
  const [debugStats, setDebugStats] = useState<Record<string, TermStats> | null>(null)
  const [debugEvents, setDebugEvents] = useState<DebugEvent[]>([])
  const debugEventId = useRef(0)

  const handleDebugEvent = useCallback((kind: DebugEventKind, text: string) => {
    const id = ++debugEventId.current
    setDebugEvents((prev) => [...prev, { id, t: Date.now(), kind, text }].slice(-80))
  }, [])

  const isEdit = viewportMode === 'edit'
  const isView = viewportMode === 'view'

  const selectedBody =
    systemBodies.find((body) => body.id === selectedBodyId) ?? systemBodies[systemBodies.length - 1] ?? null

  const setMode = (mode: ViewportMode) => {
    setViewportMode(mode)
    if (mode === 'edit') {
      setSpinning(false)
      setViewedPlanetId(null)
      setOrbitSystem(false)
      setInteriorView(false)
      setSurfaceView(false)
      setSurfaceMemory(null)
      setCollideSelectMoverId(null)
    }
  }

  useEffect(() => {
    if (!orbitSystem) setCollideSelectMoverId(null)
    else setViewedPlanetId(null)
  }, [orbitSystem])

  useEffect(() => {
    setHistory(loadHistory())
    setOrbitSettings(loadOrbitSystem())
  }, [])

  useEffect(() => {
    if (systemBodies.length === 0) {
      setSelectedBodyId(null)
      return
    }
    if (!selectedBodyId || !systemBodies.some((body) => body.id === selectedBodyId)) {
      setSelectedBodyId(systemBodies[systemBodies.length - 1]!.id)
    }
  }, [systemBodies, selectedBodyId])

  const bumpRevision = useCallback(() => {
    setRevision((r) => r + 1)
  }, [])

  const params: FossilParams = useMemo(
    () => ({
      ...DEFAULT_FOSSIL_PARAMS,
      digits: appliedDigits,
      noiseStrength,
      noiseScale,
      digitStrength,
      stoneColors: normalizeStoneColors(stoneColors),
      colorAlts: normalizeColorAlts(colorAlts, normalizeStoneColors(stoneColors).length),
      heightBlend,
      detail: normalizeMeshResolution(detail),
      fbmOctaves: normalizeOctaves(fbmOctaves),
      normalStrength,
      landformLayers: normalizeLandformLayers(landformLayers),
      surface,
    }),
    [
      surface,
      appliedDigits,
      noiseStrength,
      noiseScale,
      digitStrength,
      stoneColors,
      colorAlts,
      heightBlend,
      detail,
      fbmOctaves,
      normalStrength,
      landformLayers,
    ],
  )

  const commitParam = (fn: () => void) => {
    fn()
    bumpRevision()
  }

  const handleGenerate = () => {
    const next = sanitizeDigits(draftDigits)
    setDraftDigits(next)
    setAppliedDigits(next)
    setNoiseStrength(DEFAULT_FOSSIL_PARAMS.noiseStrength)
    setNoiseScale(DEFAULT_FOSSIL_PARAMS.noiseScale)
    setDigitStrength(DEFAULT_FOSSIL_PARAMS.digitStrength)
    setFbmOctaves(DEFAULT_FOSSIL_PARAMS.fbmOctaves)
    setStoneColors([...DEFAULT_FOSSIL_PARAMS.stoneColors])
    setColorAlts([...DEFAULT_FOSSIL_PARAMS.colorAlts])
    setHeightBlend(DEFAULT_FOSSIL_PARAMS.heightBlend)
    setDetail(DEFAULT_FOSSIL_PARAMS.detail)
    setLandformLayers(defaultLandformLayers())
    setNormalStrength(DEFAULT_FOSSIL_PARAMS.normalStrength)
    setSurface({ ...DEFAULT_SURFACE })
    setMaterialOn(false)
    plainLookRef.current = null
    setLighting({ ...DEFAULT_LIGHTING })
    setAtmosphere({ ...DEFAULT_ATMOSPHERE })
    setWireframe(false)
    setShowMapping(false)
    bumpRevision()
    canvasRef.current?.resetView()
  }

  /** Swap the whole material like a render package: BSDF + formation channels + its palette. */
  const applySurfacePreset = (kind: SurfaceKind) => {
    const preset = surfacePreset(kind)
    setSurface({ ...preset.material })
    setStoneColors([...preset.colors])
    setColorAlts([...preset.colorAlts])
    setHeightBlend(preset.heightBlend)
    setMaterialOn(true)
    bumpRevision()
  }

  /** Material ball click: pick a material, or click the picked one again to go back to plain stone. */
  const handleSurfacePreset = (kind: SurfaceKind) => {
    if (materialOn && surface.kind === kind) {
      const plain = plainLookRef.current
      plainLookRef.current = null
      setSurface({ ...DEFAULT_SURFACE })
      setStoneColors([...(plain?.stoneColors ?? DEFAULT_FOSSIL_PARAMS.stoneColors)])
      setColorAlts([...(plain?.colorAlts ?? DEFAULT_FOSSIL_PARAMS.colorAlts)])
      setHeightBlend(plain?.heightBlend ?? DEFAULT_FOSSIL_PARAMS.heightBlend)
      setMaterialOn(false)
      bumpRevision()
      return
    }
    if (!materialOn) plainLookRef.current = { stoneColors: [...stoneColors], colorAlts: [...colorAlts], heightBlend }
    applySurfacePreset(kind)
  }

  const handleSurfaceChange = (patch: Partial<SurfaceMaterial>) => {
    setSurface((prev) => normalizeSurface({ ...prev, ...patch }))
    bumpRevision()
  }

  const handleLightingChange = (patch: Partial<LightingParams>) => {
    setLighting((prev) => normalizeLighting({ ...prev, ...patch }))
  }

  const handleAtmosphereChange = (patch: Partial<AtmosphereParams>) => {
    setAtmosphere((prev) => normalizeAtmosphere({ ...prev, ...patch }))
  }

  const handleSave = () => {
    const thumb = canvasRef.current?.captureThumbnail()
    if (!thumb) return
    const entry: FossilHistoryEntry = {
      id: makeHistoryId(),
      digits: appliedDigits,
      memoryNote: normalizeMemoryNote(draftMemoryNote),
      seed,
      thumb,
      createdAt: Date.now(),
      params: {
        noiseStrength,
        noiseScale,
        digitStrength,
        stoneColors: normalizeStoneColors(stoneColors),
        colorAlts: normalizeColorAlts(colorAlts, normalizeStoneColors(stoneColors).length),
        heightBlend,
        detail,
        fbmOctaves: normalizeOctaves(fbmOctaves),
        normalStrength,
        landformLayers: normalizeLandformLayers(landformLayers),
        surface: { ...surface },
      },
      lighting: { ...lighting },
      atmosphere: { ...atmosphere },
      orbit: defaultPlanetOrbit(appliedDigits),
    }
    setHistory((prev) => {
      const next = [...prev, entry].slice(-HISTORY_MAX)
      saveHistory(next)
      return next
    })
  }

  const handleExportStl = () => {
    const name = `data-fossil-${appliedDigits || 'rock'}.stl`
    canvasRef.current?.exportSTL(name)
  }

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => {
      const next = prev.filter((e) => e.id !== id)
      saveHistory(next)
      return next
    })
  }

  const handleSelectHistory = (entry: FossilHistoryEntry) => {
    setViewedPlanetId(null)
    setDraftDigits(entry.digits)
    setDraftMemoryNote(normalizeMemoryNote(entry.memoryNote))
    setAppliedDigits(entry.digits)
    setNoiseStrength(entry.params.noiseStrength)
    setNoiseScale(entry.params.noiseScale)
    setDigitStrength(entry.params.digitStrength)
    setFbmOctaves(normalizeOctaves(entry.params.fbmOctaves))
    setStoneColors(normalizeStoneColors(entry.params.stoneColors))
    setColorAlts(
      normalizeColorAlts(entry.params.colorAlts, normalizeStoneColors(entry.params.stoneColors).length),
    )
    setHeightBlend(entry.params.heightBlend)
    setDetail(normalizeMeshResolution(entry.params.detail))
    setLandformLayers(normalizeLandformLayers(entry.params.landformLayers))
    setNormalStrength(entry.params.normalStrength)
    const loadedSurface = normalizeSurface(entry.params.surface)
    setSurface(loadedSurface)
    // Older saves have no "plain" flag: anything but default rock counts as a picked material.
    setMaterialOn(loadedSurface.kind !== 'rock')
    plainLookRef.current = null
    setLighting(normalizeLighting(entry.lighting))
    setAtmosphere(normalizeAtmosphere(entry.atmosphere))
    bumpRevision()
  }

  const handleAddToSystem = (entry: FossilHistoryEntry) => {
    const livePhases = canvasRef.current?.getSolarPhases() ?? {}
    setSystemBodies((prev) => {
      const synced = prev.map((body) =>
        typeof livePhases[body.id] === 'number' ? { ...body, phase: livePhases[body.id]! } : body,
      )
      const body = createSystemBodyFromEntry(entry, synced, orbitSettings)
      setSelectedBodyId(body.id)
      return [...synced, body]
    })
    if (!orbitSystem) {
      setInteriorView(false)
      setSurfaceView(false)
      setOrbitSystem(true)
    }
  }

  /** Drop a saved planet back into the system as a new body. */
  const handleAddSavedPlanet = (saved: SavedPlanet) => {
    const livePhases = canvasRef.current?.getSolarPhases() ?? {}
    setSystemBodies((prev) => {
      const synced = prev.map((body) =>
        typeof livePhases[body.id] === 'number' ? { ...body, phase: livePhases[body.id]! } : body,
      )
      const copy = JSON.parse(JSON.stringify(saved.body)) as SystemBody
      const labelTaken = synced.some((b) => b.label === copy.label)
      const body: SystemBody = {
        ...copy,
        id: makeBodyId(),
        label: labelTaken ? nextPlanetName(synced) : copy.label,
        // A fresh track so it does not start inside another planet.
        orbit: { ...copy.orbit, distance: null },
        phase: Math.random() * Math.PI * 2,
      }
      setSelectedBodyId(body.id)
      return [...synced, body]
    })
    if (!orbitSystem) {
      setInteriorView(false)
      setSurfaceView(false)
      setOrbitSystem(true)
    }
  }

  const handleBodiesCollide = useCallback((collision: BodyCollision) => {
    setCollideSelectMoverId(null)
    setApproachPair(null)
    setSystemBodies((prev) => {
      const survivor = prev.find((body) => body.id === collision.survivorId)
      const absorbed = prev.find((body) => body.id === collision.absorbedId)
      if (!survivor || !absorbed) return prev
      const others = prev.filter((body) => body.id !== survivor.id && body.id !== absorbed.id)
      const merged = mergeSystemBodies(survivor, absorbed, collision, others)
      setSelectedBodyId(merged.id)
      return prev.filter((body) => body.id !== survivor.id && body.id !== absorbed.id).concat(merged)
    })
  }, [])

  const handleOrbitSettings = (patch: Partial<OrbitSystemSettings>) => {
    setOrbitSettings((prev) => {
      const next = normalizeOrbitSystem({ ...prev, ...patch })
      saveOrbitSystem(next)
      return next
    })
  }

  const handlePlanetOrbit = (id: string, patch: Partial<PlanetOrbit>) => {
    setSystemBodies((prev) =>
      prev.map((body) =>
        body.id === id
          ? {
              ...body,
              orbit: normalizePlanetOrbit({ ...body.orbit, ...patch }, body.planet.digits),
            }
          : body,
      ),
    )
  }

  const handleRenameBody = (id: string, label: string) => {
    const name = label.trim().slice(0, 32)
    if (!name) return
    setSystemBodies((prev) =>
      prev.map((body) => (body.id === id ? { ...body, label: name, labelCustom: true } : body)),
    )
  }

  const handleCancelCollideSelect = useCallback(() => {
    setCollideSelectMoverId(null)
  }, [])

  const handleStartCollideSelect = useCallback((moverId: string) => {
    setSelectedBodyId(moverId)
    setCollideSelectMoverId(moverId)
  }, [])

  const handleConfirmCollideTarget = useCallback(
    (targetId: string) => {
      const moverId = collideSelectMoverId
      if (!moverId || targetId === moverId) return
      const livePhases = canvasRef.current?.getSolarPhases() ?? {}
      setSystemBodies((prev) => {
        const withPhases = prev.map((body) =>
          typeof livePhases[body.id] === 'number' ? { ...body, phase: livePhases[body.id]! } : body,
        )
        const mover = withPhases.find((b) => b.id === moverId)
        const target = withPhases.find((b) => b.id === targetId)
        if (!mover || !target) return withPhases
        const targetIndex = Math.max(
          0,
          withPhases.findIndex((b) => b.id === target.id),
        )
        const plan = computeEncounterOrbit(mover, target, orbitSettings, targetIndex)
        setApproachPair({ moverId, targetId })
        setCollideSelectMoverId(null)
        setSelectedBodyId(moverId)
        return withPhases.map((body) => {
          if (body.id !== moverId) return body
          return {
            ...body,
            phase: plan.phase,
            nodeAngle: plan.nodeAngle,
            orbit: normalizePlanetOrbit(plan.orbit, body.planet.digits),
          }
        })
      })
    },
    [collideSelectMoverId, orbitSettings],
  )

  useEffect(() => {
    if (!collideSelectMoverId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setCollideSelectMoverId(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [collideSelectMoverId])

  useEffect(() => {
    if (!approachPair) return
    const alive = new Set(systemBodies.map((b) => b.id))
    if (!alive.has(approachPair.moverId) || !alive.has(approachPair.targetId)) {
      setApproachPair(null)
    }
  }, [systemBodies, approachPair])

  const handleLoadCloudLibrary = (payload: {
    entries: FossilHistoryEntry[]
    orbit: OrbitSystemSettings
  }) => {
    setHistory(payload.entries)
    saveHistory(payload.entries)
    setOrbitSettings(payload.orbit)
    saveOrbitSystem(payload.orbit)
    if (payload.entries.length > 0) {
      handleSelectHistory(payload.entries[payload.entries.length - 1])
    }
  }

  const showOrbitPalette = isView && orbitSystem
  const canOpenOrbit = history.length > 0 || systemBodies.length > 0 || orbitSystem
  const canViewSystemSurface = systemBodies.length > 0
  const focusSystemBody =
    surfaceView || interiorView
      ? (viewedPlanet?.body ?? (canViewSystemSurface ? selectedBody : null))
      : null
  const viewTitle =
    focusSystemBody && surfaceView
      ? `${focusSystemBody.label} · Surface`
      : focusSystemBody && interiorView
        ? `${focusSystemBody.label} · Interior`
        : viewedPlanet && isView && !orbitSystem
          ? viewedPlanet.label
          : 'Data Fossil'

  const handleRemoveBody = useCallback(
    (id: string) => {
      canvasRef.current?.cancelAccretion()
      setCollideSelectMoverId((prev) => (prev === id ? null : prev))
      setApproachPair((prev) =>
        prev && (prev.moverId === id || prev.targetId === id) ? null : prev,
      )
      setSurfaceMemory(null)
      setSystemBodies((prev) => prev.filter((body) => body.id !== id))
    },
    [],
  )

  if (!inProject) {
    return (
      <HomePage
        onEnter={() => {
          // Entering spins the planet, unless you come back into Edit (held still there).
          setSpinning(viewportMode !== 'edit')
          setInProject(true)
        }}
      />
    )
  }

  return (
    <div className={`app ${isEdit ? 'app--edit' : 'app--view'}${showOrbitPalette ? ' app--orbit' : ''}`}>
      <main className="app__stage">
        <header className="app__brand">
          <h1 className="app__title">
            <button
              type="button"
              className="app__title-home"
              onClick={() => setInProject(false)}
              title="Home"
              aria-label="Home — Data Fossil"
            >
              {viewTitle}
            </button>
          </h1>
          <p className="app__brand-note">The digits you enter shape the stone.</p>
        </header>

        <div className="app__chrome-right">
          <FirebaseControls
            entries={history}
            orbit={orbitSettings}
            onLoadLibrary={handleLoadCloudLibrary}
          />
          <ViewportToolbar
            wireframe={wireframe}
            onWireframeChange={setWireframe}
            showMapping={showMapping}
            onShowMappingChange={setShowMapping}
            cracks={cracks}
            onCracksChange={setCracks}
            particlesVisible={atmosphere.visible}
            onParticlesVisibleChange={(visible) => handleAtmosphereChange({ visible })}
            spinning={spinning}
            onSpinningChange={setSpinning}
            onResetView={() => canvasRef.current?.resetView()}
            debugOpen={debugOpen}
            onDebugOpenChange={setDebugOpen}
          />
          <div className="app__mode-switch" role="group" aria-label="Viewport mode">
            <button
              type="button"
              className={`app__mode-btn ${viewportMode === 'view' ? 'app__mode-btn--active' : ''}`}
              aria-pressed={viewportMode === 'view'}
              onClick={() => setMode('view')}
            >
              View
            </button>
            <button
              type="button"
              className={`app__mode-btn ${viewportMode === 'edit' ? 'app__mode-btn--active' : ''}`}
              aria-pressed={viewportMode === 'edit'}
              onClick={() => setMode('edit')}
            >
              Edit
            </button>
            {showOrbitPalette ? (
              <button
                type="button"
                className={`app__mode-btn app__mode-btn--panel${
                  orbitPaletteCollapsed ? '' : ' app__mode-btn--panel-on'
                }`}
                aria-pressed={!orbitPaletteCollapsed}
                title={orbitPaletteCollapsed ? 'Show star systems' : 'Hide star systems'}
                onClick={() => setOrbitPaletteCollapsed((v) => !v)}
              >
                Systems
              </button>
            ) : null}
          </div>
        </div>

        <FossilCanvas
          ref={canvasRef}
          params={params}
          lighting={lighting}
          atmosphere={atmosphere}
          revision={revision}
          wireframe={wireframe}
          showMapping={showMapping}
          viewportMode={viewportMode}
          orbitSystem={orbitSystem && isView}
          interiorView={interiorView && isView}
          surfaceView={surfaceView && isView}
          systemBodies={systemBodies}
          surfaceBody={focusSystemBody}
          studioPlanet={isView && !orbitSystem ? (viewedPlanet?.body ?? null) : null}
          memoryNote={draftMemoryNote}
          spin={spinning}
          cracks={cracks}
          starKind={activeSystem.star}
          otherSystems={otherSystems}
          systemPos={activeSystem.pos}
          onSwitchSystem={switchSystem}
          historyEntries={history}
          orbitSettings={orbitSettings}
          collideSelectMoverId={collideSelectMoverId}
          approachPair={approachPair}
          onSeedChange={setSeed}
          onBodiesCollide={handleBodiesCollide}
          onSurfaceMemoryPick={setSurfaceMemory}
          onPickCollideTarget={handleConfirmCollideTarget}
          debug={debug}
          showWorld={showWorld}
          showAxesGizmo={showAxesGizmo}
          onDebugEvent={handleDebugEvent}
          onDebugStats={setDebugStats}
        />

        {isEdit ? (
          <div className="edit-tools" role="toolbar" aria-label="Edit view helpers">
            <button
              type="button"
              className={`edit-tools__btn${showAxesGizmo ? ' is-on' : ''}`}
              aria-pressed={showAxesGizmo}
              title={showAxesGizmo ? 'Hide axes' : 'Show axes'}
              onClick={() => setShowAxesGizmo((v) => !v)}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
                <path d="M6 18V5M6 18h13M6 18l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M4 7l2-2 2 2M17 16l2 2-2 2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Axes</span>
            </button>
            <button
              type="button"
              className={`edit-tools__btn${showWorld ? ' is-on' : ''}`}
              aria-pressed={showWorld}
              title={showWorld ? 'Hide world grid' : 'Show world grid'}
              onClick={() => setShowWorld((v) => !v)}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
                <path d="M3 15l9 4.5 9-4.5-9-4.5z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M7.5 12.75l9 4.5M16.5 12.75l-9 4.5M12 10.5V3" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              <span>World</span>
            </button>
          </div>
        ) : null}

        {debugOpen ? (
          <DebugPanel
            settings={debug}
            onChange={(patch) => setDebug((prev) => ({ ...prev, ...patch }))}
            stats={debugStats}
            events={debugEvents}
            onClearEvents={() => setDebugEvents([])}
            onPlayTimelapse={() => canvasRef.current?.playTimelapse()}
            studio={!(orbitSystem && isView) && !(interiorView && isView) && !(surfaceView && isView)}
            system={orbitSystem && isView}
            onClose={() => setDebugOpen(false)}
          />
        ) : null}

        {debug.rules && !(orbitSystem && isView) ? (
          <RulesOverlay params={params} cracks={cracks} edit={isEdit} />
        ) : null}

        {surfaceView && surfaceMemory ? (
          <aside className="app__memory-card" aria-label="Surface memory">
            <button
              type="button"
              className="app__memory-card-close"
              aria-label="Close memory"
              onClick={() => {
                setSurfaceMemory(null)
                canvasRef.current?.notifySurfaceMemoryClosed()
              }}
            >
              ×
            </button>
            <MemoryCard
              memory={surfaceMemory}
              fossilBornAt={history.find((e) => e.id === surfaceMemory.fossilId)?.createdAt}
              hostLabel={focusSystemBody?.label}
              impactTotal={focusSystemBody?.planet.scars.filter((s) => s.kind !== 'native').length ?? 0}
            />
          </aside>
        ) : null}

        {isView && (
          <div className="app__view-btns">
            <button
              type="button"
              className={`app__orbit-btn ${interiorView ? 'app__orbit-btn--on' : ''}`}
              aria-pressed={interiorView}
              title="Interior"
              onClick={() => {
                if (interiorView) {
                  setInteriorView(false)
                  setSurfaceMemory(null)
                  if (systemBodies.length > 0) setOrbitSystem(true)
                  return
                }
                setOrbitSystem(false)
                setSurfaceView(false)
                setSurfaceMemory(null)
                setInteriorView(true)
              }}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
                <circle
                  cx="12"
                  cy="12"
                  r="8.2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="3.4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle cx="12" cy="12" r="1.15" fill="currentColor" />
              </svg>
            </button>
            <button
              type="button"
              className={`app__orbit-btn ${surfaceView ? 'app__orbit-btn--on' : ''}`}
              aria-pressed={surfaceView}
              title="Surface"
              onClick={() => {
                if (surfaceView) {
                  setSurfaceView(false)
                  setSurfaceMemory(null)
                  if (systemBodies.length > 0) setOrbitSystem(true)
                  return
                }
                setInteriorView(false)
                setOrbitSystem(false)
                setSurfaceMemory(null)
                setSurfaceView(true)
              }}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
                <path
                  d="M3.5 16.5c2.2-1.4 4.6-2.1 8.5-2.1s6.3.7 8.5 2.1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M4.2 13.2c2.1-2.6 4.7-4 7.8-4s5.7 1.4 7.8 4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="7.2" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="12" cy="7.2" r="0.7" fill="currentColor" />
              </svg>
            </button>
            <button
              type="button"
              className={`app__orbit-btn ${orbitSystem ? 'app__orbit-btn--on' : ''}`}
              aria-pressed={orbitSystem}
              title="Stellar system"
              disabled={!canOpenOrbit && !orbitSystem}
              onClick={() => {
                if (orbitSystem) {
                  setOrbitSystem(false)
                  return
                }
                setInteriorView(false)
                setSurfaceView(false)
                setOrbitSystem(true)
              }}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
                <circle cx="12" cy="12" r="2.2" fill="currentColor" />
                <ellipse
                  cx="12"
                  cy="12"
                  rx="8.5"
                  ry="3.4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  transform="rotate(-24 12 12)"
                />
                <ellipse
                  cx="12"
                  cy="12"
                  rx="8.5"
                  ry="3.4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  transform="rotate(48 12 12)"
                />
                <circle cx="19.2" cy="9.2" r="1.15" fill="currentColor" />
                <circle cx="6.4" cy="14.6" r="0.95" fill="currentColor" />
              </svg>
            </button>
          </div>
        )}
        {!interiorView && !surfaceView && (
          <HistoryTray
            entries={history}
            onSelect={orbitSystem ? handleAddToSystem : handleSelectHistory}
            onDelete={handleDeleteHistory}
            formationMode={orbitSystem}
            selectedId={null}
            planets={savedPlanets}
            selectedPlanetId={orbitSystem ? null : viewedPlanetId}
            onSelectPlanet={(id) => {
              const sp = savedPlanets.find((p) => p.id === id)
              if (!sp) return
              if (orbitSystem) {
                handleAddSavedPlanet(sp)
                return
              }
              // Single-planet stage: show the saved planet itself (cracks, spin, interior all apply).
              if (isEdit) setMode('view')
              setViewedPlanetId(sp.id)
            }}
            onDeletePlanet={(id) => {
              if (id === viewedPlanetId) setViewedPlanetId(null)
              setSavedPlanets((prev) => prev.filter((p) => p.id !== id))
            }}
          />
        )}
      </main>

      {isEdit && (
        <Controls
          draftDigits={draftDigits}
          onDraftDigitsChange={setDraftDigits}
          draftMemoryNote={draftMemoryNote}
          onDraftMemoryNoteChange={setDraftMemoryNote}
          appliedDigits={appliedDigits}
          seed={seed}
          noiseStrength={noiseStrength}
          onNoiseStrengthChange={(v) => commitParam(() => setNoiseStrength(v))}
          noiseScale={noiseScale}
          onNoiseScaleChange={(v) => commitParam(() => setNoiseScale(v))}
          fbmOctaves={fbmOctaves}
          onFbmOctavesChange={(v) => commitParam(() => setFbmOctaves(normalizeOctaves(v)))}
          digitStrength={digitStrength}
          onDigitStrengthChange={(v) => commitParam(() => setDigitStrength(v))}
          detail={detail}
          onDetailChange={(v) => commitParam(() => setDetail(normalizeMeshResolution(v)))}
          landformLayers={landformLayers}
          onLandformLayersChange={(layers) =>
            commitParam(() => setLandformLayers(normalizeLandformLayers(layers)))
          }
          stoneColors={stoneColors}
          colorAlts={colorAlts}
          onStoneColorsChange={(colors) =>
            commitParam(() => setStoneColors(normalizeStoneColors(colors)))
          }
          onColorAltsChange={(alts) => commitParam(() => setColorAlts(alts))}
          heightBlend={heightBlend}
          onHeightBlendChange={(v) => commitParam(() => setHeightBlend(v))}
          normalStrength={normalStrength}
          onNormalStrengthChange={(v) => commitParam(() => setNormalStrength(v))}
          surface={surface}
          surfaceActive={materialOn}
          onSurfacePreset={handleSurfacePreset}
          onSurfaceReset={applySurfacePreset}
          onSurfaceChange={handleSurfaceChange}
          lighting={lighting}
          onLightingChange={handleLightingChange}
          atmosphere={atmosphere}
          onAtmosphereChange={handleAtmosphereChange}
          onGenerate={handleGenerate}
          onSave={handleSave}
          onExportStl={handleExportStl}
        />
      )}

      {showOrbitPalette ? (
        <OrbitPalette
          settings={orbitSettings}
          onSettingsChange={handleOrbitSettings}
          bodies={systemBodies}
          selectedId={selectedBodyId}
          onSelectBody={(id) => {
            if (collideSelectMoverId && id !== collideSelectMoverId) {
              handleConfirmCollideTarget(id)
              return
            }
            setSelectedBodyId(id)
          }}
          onOrbitChange={handlePlanetOrbit}
          collideSelectMoverId={collideSelectMoverId}
          onStartCollideSelect={handleStartCollideSelect}
          onCancelCollideSelect={handleCancelCollideSelect}
          onConfirmCollideTarget={handleConfirmCollideTarget}
          historyEntries={history}
          onClearSystem={() => {
            canvasRef.current?.cancelAccretion()
            setCollideSelectMoverId(null)
            setApproachPair(null)
            setSystemBodies([])
          }}
          onRemoveBody={handleRemoveBody}
          onRenameBody={handleRenameBody}
          onSaveBody={handleSaveBody}
          isBodySaved={(body) => savedSignatures.has(planetSignature(body))}
          systems={systems.map((s) => ({
            id: s.id,
            name: s.name,
            count: s.id === activeSystemId ? systemBodies.length : s.bodies.length,
          }))}
          activeSystemId={activeSystemId}
          onSwitchSystem={goToSystem}
          onAddSystem={addSystem}
          onRenameSystem={renameSystem}
          onDeleteSystem={deleteSystem}
          starKind={activeSystem.star}
          onStarKindChange={setSystemStar}
          collapsed={orbitPaletteCollapsed}
          onToggleCollapse={() => setOrbitPaletteCollapsed((v) => !v)}
        />
      ) : null}
    </div>
  )
}
