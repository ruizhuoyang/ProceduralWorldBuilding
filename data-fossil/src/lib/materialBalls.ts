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

function renderAll(size: number): Partial<Record<SurfaceKind, string>> {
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
    const params: FossilParams = {
      ...DEFAULT_FOSSIL_PARAMS,
      digits: '1208',
      detail: 22,
      stoneColors: preset.colors,
      colorAlts: preset.colorAlts,
      heightBlend: preset.heightBlend,
      surface: { ...preset.material },
    }
    const built = buildFossilGeometry(params)
    const material = createStoneMaterial()
    enableStoneNoiseMaterial(material)
    applyStoneNoiseParams(material, {
      colors: params.stoneColors,
      colorAlts: params.colorAlts,
      seed: built.seed,
      normalStrength: params.normalStrength,
      noiseScale: 2.4,
      heightBlend: params.heightBlend,
      radiusMin: built.radiusMin,
      radiusMax: built.radiusMax,
      surface: params.surface,
      seaRadius: built.seaRadius,
    })
    // This context has its own environment texture (PMREM maps are per GL context).
    applySurfacePhysical(material, params.surface, env)
    const mesh = new THREE.Mesh(built.geometry, material)
    mesh.rotation.set(0.25, 0.6, 0)
    scene.add(mesh)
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
      // Let the main scene get its first frames out before compiling six more programs.
      window.setTimeout(() => {
        try {
          resolve(renderAll(size))
        } catch {
          resolve({})
        }
      }, 120)
    })
  }
  return cache
}
