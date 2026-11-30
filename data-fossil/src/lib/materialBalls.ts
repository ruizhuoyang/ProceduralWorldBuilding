// Material-ball thumbnails for the surface palette, like a render package's material browser.
// Each ball is a real render of that preset (same builder + stone shader + studio env),
// made once in a throwaway WebGL context and cached as data URLs.
import * as THREE from 'three'
import { buildFossilGeometry } from './buildFossilGeometry'
import { applyStoneNoiseParams, enableStoneNoiseMaterial } from './stoneNoiseMaterial'
import {
  applySurfacePhysical,
  createStoneMaterial,
  createStudioEnvironment,
  SURFACE_PRESETS,
  type SurfaceKind,
} from './surfaceMaterial'
import { DEFAULT_FOSSIL_PARAMS, type FossilParams } from './types'

let cache: Promise<Partial<Record<SurfaceKind, string>>> | null = null

const nextSlice = () => new Promise<void>((r) => window.setTimeout(r, 0))

function presetParams(preset: (typeof SURFACE_PRESETS)[number]): FossilParams {
  return {
    ...DEFAULT_FOSSIL_PARAMS,
    digits: '1208',
    detail: 22,
    stoneColors: preset.colors,
    colorAlts: preset.colorAlts,
    heightBlend: preset.heightBlend,
    surface: { ...preset.material },
  }
}

function presetMaterial(params: FossilParams, seed: number, rMin: number, rMax: number, env: THREE.Texture | null) {
  const material = createStoneMaterial()
  enableStoneNoiseMaterial(material)
  applyStoneNoiseParams(material, {
    colors: params.stoneColors,
    colorAlts: params.colorAlts,
    seed,
    normalStrength: params.normalStrength,
    noiseScale: 2.4,
    heightBlend: params.heightBlend,
    radiusMin: rMin,
    radiusMax: rMax,
    surface: params.surface,
  })
  if (env) applySurfacePhysical(material, params.surface, env)
  return material
}

/**
 * Compile every surface variant on the main renderer in the background (KHR_parallel_shader_compile
 * via compileAsync), so the first click on a material does not stall the page on a shader compile.
 */
export async function prewarmSurfacePrograms(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
) {
  for (const preset of SURFACE_PRESETS) {
    const params = presetParams(preset)
    const built = buildFossilGeometry({ ...params, detail: 8 })
    const material = presetMaterial(params, built.seed, built.radiusMin, built.radiusMax, null)
    const mesh = new THREE.Mesh(built.geometry, material)
    try {
      await renderer.compileAsync(mesh, camera, scene)
    } catch {
      /* best effort */
    }
    built.geometry.dispose()
    material.dispose()
    await nextSlice()
  }
}

async function renderAll(size: number): Promise<Partial<Record<SurfaceKind, string>>> {
  const out: Partial<Record<SurfaceKind, string>> = {}
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1)
  renderer.setSize(size, size)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const env = createStudioEnvironment(renderer)
  scene.add(new THREE.AmbientLight(0xd4d1cb, 0.7))
  const key = new THREE.DirectionalLight(0xfff0e0, 1.6)
  key.position.set(3, 3.5, 3)
  const rim = new THREE.DirectionalLight(0xffc98f, 0.9)
  rim.position.set(-2.5, 1.5, -3)
  scene.add(key, rim)

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 20)
  camera.position.set(0.9, 0.55, 4.6)
  camera.lookAt(0, 0, 0)

  for (const preset of SURFACE_PRESETS) {
    const params = presetParams(preset)
    const built = buildFossilGeometry(params)
    // This context has its own environment texture (PMREM maps are per GL context).
    const material = presetMaterial(params, built.seed, built.radiusMin, built.radiusMax, env)
    const mesh = new THREE.Mesh(built.geometry, material)
    mesh.rotation.set(0.25, 0.6, 0)
    scene.add(mesh)
    // Compile off the main thread where supported, then yield so the UI stays responsive.
    try {
      await renderer.compileAsync(scene, camera)
    } catch {
      /* fall back to the synchronous compile inside render() */
    }
    renderer.clear()
    renderer.render(scene, camera)
    try {
      out[preset.kind] = renderer.domElement.toDataURL('image/png')
    } catch {
      /* leave this ball as the CSS fallback */
    }
    scene.remove(mesh)
    built.geometry.dispose()
    material.dispose()
    await nextSlice()
  }

  env.dispose()
  renderer.dispose()
  renderer.forceContextLoss()
  return out
}

/** Render (once) and cache the six material balls. */
export function getMaterialBalls(size = 160): Promise<Partial<Record<SurfaceKind, string>>> {
  if (!cache) {
    cache = new Promise((resolve) => {
      // Let the main scene get its first frames out before compiling more programs.
      window.setTimeout(() => {
        renderAll(size).then(resolve, () => resolve({}))
      }, 400)
    })
  }
  return cache
}
