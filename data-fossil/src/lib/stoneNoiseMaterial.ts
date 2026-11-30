import * as THREE from 'three'
import {
  IMPRINT_PROFILE_SAMPLES,
  defaultCircularProfile,
  normalizeImprintProfile,
} from './fossilImprint'
import { PLANET_SCAR_MAX } from './planetFormation'
import { STONE_COLOR_MAX, normalizeColorAlts, normalizeStoneColors } from './types'
import { applySurfacePhysical, surfaceKindId, type SurfaceMaterial } from './surfaceMaterial'

const CACHE_KEY = 'data-fossil-stone-noise-v14-surface'
const PROFILE_FLOATS = PLANET_SCAR_MAX * IMPRINT_PROFILE_SAMPLES

export type StoneScarParams = {
  localPoint: [number, number, number]
  color: string
  radius?: number
  imprintProfile?: number[]
  imprintSeed?: number
}

export type StoneNoiseParams = {
  colors: string[]
  colorAlts?: number[]
  seed: number
  normalStrength: number
  noiseScale?: number
  heightBlend?: number
  radiusMin?: number
  radiusMax?: number
  scars?: StoneScarParams[]
  /** Surface class + BSDF channels. Omitted = keep the material's current surface. */
  surface?: SurfaceMaterial
  /** Flat sea radius from the builder (0 = dry). */
  seaRadius?: number
}

type StoneUniforms = {
  uColors: { value: THREE.Vector3[] }
  uStops: { value: number[] }
  uColorCount: { value: number }
  uSeed: { value: number }
  uGrain: { value: number }
  uNoiseScale: { value: number }
  uHeightBlend: { value: number }
  uRadiusMin: { value: number }
  uRadiusMax: { value: number }
  uScarPos: { value: THREE.Vector3[] }
  uScarColor: { value: THREE.Vector3[] }
  uScarRadius: { value: number[] }
  uScarSeed: { value: number[] }
  uScarProfile: { value: Float32Array }
  uScarCount: { value: number }
  uKind: { value: number }
  uSeaRadius: { value: number }
  uBands: { value: number }
  uTime: { value: number }
}

function hexToVec3(hex: string): THREE.Vector3 {
  const n = Number.parseInt(hex.replace('#', '').slice(0, 6), 16)
  if (!Number.isFinite(n)) return new THREE.Vector3(0.69, 0.667, 0.635)
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
}

function writePalette(target: THREE.Vector3[], colors: string[]) {
  const list = normalizeStoneColors(colors)
  for (let i = 0; i < STONE_COLOR_MAX; i++) {
    const hex = list[Math.min(i, list.length - 1)]!
    target[i]!.copy(hexToVec3(hex))
  }
}

function writeStops(target: number[], alts: number[], count: number) {
  const stops = normalizeColorAlts(alts, count)
  for (let i = 0; i < STONE_COLOR_MAX; i++) {
    target[i] = stops[Math.min(i, stops.length - 1)] ?? 0
  }
}

function getUniforms(material: THREE.MeshStandardMaterial): StoneUniforms | undefined {
  return material.userData.stoneUniforms as StoneUniforms | undefined
}

/**
 * Patch MeshStandardMaterial so albedo / roughness / normals come from
 * object-space 3D fBm — no 2D plate, no triplanar seams.
 */
export function enableStoneNoiseMaterial(material: THREE.MeshStandardMaterial): void {
  // Declares fragment `normalMatrix` when we also assign a dummy later? We inject it ourselves.
  material.normalMapType = THREE.ObjectSpaceNormalMap

  const colors = Array.from({ length: STONE_COLOR_MAX }, () => new THREE.Vector3(0.69, 0.667, 0.635))
  const uniforms: StoneUniforms = {
    uColors: { value: colors },
    uStops: { value: Array.from({ length: STONE_COLOR_MAX }, (_, i) => (i === 0 ? 0 : 1)) },
    uColorCount: { value: 1 },
    uSeed: { value: 1 },
    uGrain: { value: 0.9 },
    uNoiseScale: { value: 2.4 },
    uHeightBlend: { value: 0.45 },
    uRadiusMin: { value: 0.4 },
    uRadiusMax: { value: 1.75 },
    uScarPos: {
      value: Array.from({ length: PLANET_SCAR_MAX }, () => new THREE.Vector3(0, 1, 0)),
    },
    uScarColor: {
      value: Array.from({ length: PLANET_SCAR_MAX }, () => new THREE.Vector3(0.69, 0.667, 0.635)),
    },
    uScarRadius: { value: Array.from({ length: PLANET_SCAR_MAX }, () => 0.75) },
    uScarSeed: { value: Array.from({ length: PLANET_SCAR_MAX }, () => 1) },
    uScarProfile: { value: new Float32Array(PROFILE_FLOATS).fill(1) },
    uScarCount: { value: 0 },
    uKind: { value: 1 },
    uSeaRadius: { value: 0 },
    uBands: { value: 0 },
    uTime: { value: 0 },
  }
  material.userData.stoneUniforms = uniforms

  // Unique key per material so scar uniforms are not shared across planets.
  const programId = `${CACHE_KEY}-${Math.random().toString(36).slice(2, 9)}`
  material.customProgramCacheKey = () => programId

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uColors = uniforms.uColors
    shader.uniforms.uStops = uniforms.uStops
    shader.uniforms.uColorCount = uniforms.uColorCount
    shader.uniforms.uSeed = uniforms.uSeed
    shader.uniforms.uGrain = uniforms.uGrain
    shader.uniforms.uNoiseScale = uniforms.uNoiseScale
    shader.uniforms.uHeightBlend = uniforms.uHeightBlend
    shader.uniforms.uRadiusMin = uniforms.uRadiusMin
    shader.uniforms.uRadiusMax = uniforms.uRadiusMax
    shader.uniforms.uScarPos = uniforms.uScarPos
    shader.uniforms.uScarColor = uniforms.uScarColor
    shader.uniforms.uScarRadius = uniforms.uScarRadius
    shader.uniforms.uScarSeed = uniforms.uScarSeed
    shader.uniforms.uScarProfile = uniforms.uScarProfile
    shader.uniforms.uScarCount = uniforms.uScarCount
    shader.uniforms.uKind = uniforms.uKind
    shader.uniforms.uSeaRadius = uniforms.uSeaRadius
    shader.uniforms.uBands = uniforms.uBands
    shader.uniforms.uTime = uniforms.uTime

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vObjectPos;
        varying vec3 vObjectNormal;
        `,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        vObjectPos = transformed;
        `,
      )
      .replace(
        '#include <defaultnormal_vertex>',
        /* glsl */ `
        #include <defaultnormal_vertex>
        vObjectNormal = normalize(objectNormal);
        `,
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vObjectPos;
        varying vec3 vObjectNormal;
        uniform vec3 uColors[${STONE_COLOR_MAX}];
        uniform float uStops[${STONE_COLOR_MAX}];
        uniform int uColorCount;
        uniform float uSeed;
        uniform float uGrain;
        uniform float uNoiseScale;
        uniform float uHeightBlend;
        uniform float uRadiusMin;
        uniform float uRadiusMax;
        uniform vec3 uScarPos[${PLANET_SCAR_MAX}];
        uniform vec3 uScarColor[${PLANET_SCAR_MAX}];
        uniform float uScarRadius[${PLANET_SCAR_MAX}];
        uniform float uScarSeed[${PLANET_SCAR_MAX}];
        uniform float uScarProfile[${PROFILE_FLOATS}];
        uniform int uScarCount;
        uniform float uKind;
        uniform float uSeaRadius;
        uniform float uBands;
        uniform float uTime;
        uniform mat3 normalMatrix;

        // Surface classes (see surfaceMaterial.ts SURFACE_KINDS order).
        bool isKind(float k) { return abs(uKind - k) < 0.5; }
        #define K_METAL 0.0
        #define K_ROCK 1.0
        #define K_CRYSTAL 2.0
        #define K_OCEAN 3.0
        #define K_ICE 4.0
        #define K_GAS 5.0

        vec3 lastColor() {
          vec3 c = uColors[0];
          for (int i = 0; i < ${STONE_COLOR_MAX}; i++) {
            if (i >= uColorCount) break;
            c = uColors[i];
          }
          return c;
        }

        float sampleScarProfile(int si, float theta) {
          float t = fract(theta / 6.28318530718 + 0.5) * float(${IMPRINT_PROFILE_SAMPLES});
          int i0 = int(floor(t));
          int i1 = (i0 + 1) >= ${IMPRINT_PROFILE_SAMPLES} ? 0 : i0 + 1;
          float f = fract(t);
          int base = si * ${IMPRINT_PROFILE_SAMPLES};
          return mix(uScarProfile[base + i0], uScarProfile[base + i1], f);
        }

        vec3 seedOff() {
          return vec3(
            fract(uSeed * 0.0001234) * 47.0,
            fract(uSeed * 0.0003456) * 53.0,
            fract(uSeed * 0.0005678) * 59.0
          );
        }

        float hash13(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.zyx + 31.32);
          return fract((p.x + p.y) * p.z);
        }

        float noise3(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float n000 = hash13(i);
          float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
          float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
          float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
          float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
          float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
          float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
          float n111 = hash13(i + vec3(1.0, 1.0, 1.0));
          return mix(
            mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
            mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
            f.z
          );
        }

        float fbm3(vec3 p) {
          float amp = 0.5;
          float freq = 1.0;
          float sum = 0.0;
          float norm = 0.0;
          for (int i = 0; i < 5; i++) {
            sum += noise3(p * freq) * amp;
            norm += amp;
            amp *= 0.5;
            freq *= 2.0;
          }
          return sum / max(norm, 1e-5);
        }

        float fieldAt(vec3 p, float ox, float oy, float oz) {
          vec3 o = vec3(ox, oy, oz) + seedOff();
          return fbm3(p * 2.4 + o) * 0.7 + fbm3(p * 5.1 + o.yzx) * 0.3;
        }

        vec3 sampleHeightLut(float t) {
          int n = uColorCount;
          if (n <= 1) return uColors[0];
          float x = clamp(t, 0.0, 1.0);
          int lo = 0;
          int hi = 0;
          float loT = -1.0e9;
          float hiT = 1.0e9;
          bool hasLo = false;
          bool hasHi = false;
          for (int i = 0; i < ${STONE_COLOR_MAX}; i++) {
            if (i >= n) break;
            float s = uStops[i];
            if (s <= x && s >= loT) { lo = i; loT = s; hasLo = true; }
            if (s >= x && s <= hiT) { hi = i; hiT = s; hasHi = true; }
          }
          if (!hasLo) return uColors[hi];
          if (!hasHi) return uColors[lo];
          float span = hiT - loT;
          float f = span < 1e-4 ? 0.0 : clamp((x - loT) / span, 0.0, 1.0);
          return mix(uColors[lo], uColors[hi], f);
        }

        vec3 mixPalette(vec3 p) {
          if (uColorCount <= 1) return uColors[0];
          float bestW = -1.0e9;
          float secondW = -1.0e9;
          int best = 0;
          int second = 0;
          for (int i = 0; i < ${STONE_COLOR_MAX}; i++) {
            if (i >= uColorCount) break;
            float w = fieldAt(p, float(i) * 19.17, float(i) * 11.31, float(i) * 7.63);
            if (w > bestW) {
              second = best;
              secondW = bestW;
              best = i;
              bestW = w;
            } else if (w > secondW) {
              second = i;
              secondW = w;
            }
          }
          float gap = bestW - secondW;
          float edge = clamp(1.0 - gap * 4.5, 0.0, 1.0);
          if (edge < 0.04) return uColors[best];
          return mix(uColors[best], uColors[second], edge * 0.45);
        }

        vec3 stoneAlbedo(vec3 pos, out float roughnessOut, out float metalOut, out float grainOut) {
          metalOut = 1.0;
          grainOut = 1.0;
          vec3 p = pos * uNoiseScale + seedOff();
          float n1 = fbm3(p * 2.2);
          float n2 = fbm3(p * 5.5 + vec3(17.3, 4.1, 9.8));
          float h = fbm3(p * 7.0 + vec3(8.2, 1.5, 14.6));

          vec3 mottled = mixPalette(pos * uNoiseScale);
          float elev = clamp(
            (length(pos) - uRadiusMin) / max(uRadiusMax - uRadiusMin, 0.001),
            0.0,
            1.0
          );
          elev = smoothstep(0.0, 1.0, elev);
          vec3 banded = sampleHeightLut(elev);
          vec3 base = mix(mottled, banded, clamp(uHeightBlend, 0.0, 1.0));
          vec3 dark = base * 0.78;
          vec3 mid = base;
          vec3 light = min(vec3(1.0), base * 1.05);

          float midMask = clamp((n1 - 0.15) * 0.7 + 0.35, 0.0, 1.0);
          float dustMask = clamp((n2 - 0.35) * 0.55 + 0.15, 0.0, 1.0);

          vec3 c = mix(dark, mid, midMask);
          c = mix(c, light, dustMask);

          float pore = 0.94 + h * 0.08;
          c *= pore;

          roughnessOut = clamp(0.72 + n1 * 0.14 - dustMask * 0.1, 0.2, 1.0);
          // BSDF roughness slider: rock (0.8) reproduces the original stone exactly;
          // glossy classes keep proportionally less of the stone's roughness variation.
          roughnessOut = clamp(roughness + (roughnessOut - 0.8) * (roughness / 0.8), 0.02, 1.0);

          vec3 npos0 = normalize(pos);
          if (isKind(K_GAS)) {
            // Banded envelope: latitude bands warped by turbulence, slow zonal drift, one storm.
            float lat = npos0.y;
            float lon = atan(npos0.z, npos0.x);
            float turb = fbm3(pos * 2.3 + seedOff() + vec3(uTime * 0.015, 0.0, 0.0));
            float wob = fbm3(vec3(lat * 9.0, uTime * 0.01, 3.7) + seedOff());
            float t = 0.5 + 0.5 * sin((lat + (turb - 0.5) * 0.16) * max(uBands, 1.0) * 3.14159 + wob * 2.2);
            c = sampleHeightLut(t);
            float streak = fbm3(vec3(lon * 2.0 + uTime * 0.04 * (1.0 + lat * 3.0), lat * 55.0, 1.3) + seedOff());
            c *= 0.9 + 0.16 * streak;
            float sa = fract(uSeed * 0.000137) * 6.28318;
            vec3 stormC = normalize(vec3(cos(sa), -0.32, sin(sa)));
            vec3 east = normalize(cross(vec3(0.0, 1.0, 0.0), stormC));
            vec3 north = cross(stormC, east);
            vec3 d = npos0 - stormC;
            vec2 q = vec2(dot(d, east) * 0.55, dot(d, north));
            float r = length(q);
            float swirl = fbm3(vec3(atan(q.y, q.x) * 1.5 + r * 30.0 - uTime * 0.3, r * 12.0, 7.1) + seedOff());
            float storm = 1.0 - smoothstep(0.07, 0.13, r);
            c = mix(c, mix(lastColor() * 0.85, lastColor() * 1.15, swirl), storm * 0.9);
            roughnessOut = roughness;
            metalOut = 0.0;
            grainOut = 0.0;
          } else if (isKind(K_METAL)) {
            // Oxidised patina patches: rougher, non-metallic, tinted by the last swatch.
            float pat = smoothstep(0.52, 0.72, fbm3(pos * uNoiseScale * 1.4 + seedOff() + vec3(3.1, 7.7, 1.9)));
            c = mix(c, lastColor(), pat * 0.85);
            metalOut = mix(1.0, 0.12, pat);
            roughnessOut = mix(roughnessOut, 0.85, pat);
            grainOut = mix(0.35, 1.0, pat);
          } else if (isKind(K_CRYSTAL)) {
            // Smoky phantom zones inside the quartz; faces stay polished.
            float ph = smoothstep(0.45, 0.7, fbm3(pos * 1.6 + seedOff()));
            c = mix(c, lastColor(), ph * 0.8);
            grainOut = 0.0;
          } else if (isKind(K_ICE)) {
            // Fracture veins (ridged noise) in the last, deepest blue swatch.
            float ridge = 1.0 - abs(fbm3(pos * uNoiseScale * 1.2 + seedOff()) * 2.0 - 1.0);
            float vein = smoothstep(0.9, 0.985, ridge);
            c = mix(c, lastColor() * 0.8, vein * 0.85);
            roughnessOut = mix(roughnessOut, roughnessOut * 0.5, vein);
            grainOut = 0.4;
          }

          if (uSeaRadius > 0.0) {
            // Flooded ground sits exactly on the sea radius: glossy water with depth mottling.
            float rr = length(pos);
            float water = 1.0 - smoothstep(uSeaRadius * 1.0008, uSeaRadius * 1.006, rr);
            float depthN = fbm3(pos * 3.0 + seedOff() + vec3(uTime * 0.02));
            vec3 deep = uColors[0];
            vec3 shallow = uColorCount > 1 ? uColors[1] : uColors[0] * 1.6;
            vec3 waterC = mix(deep, shallow, smoothstep(0.35, 0.8, depthN) * 0.55);
            float foam = smoothstep(uSeaRadius * 1.0008, uSeaRadius * 1.004, rr) * (1.0 - smoothstep(uSeaRadius * 1.004, uSeaRadius * 1.012, rr));
            c = mix(c, waterC, water);
            c = mix(c, vec3(0.88, 0.92, 0.92), foam * 0.35);
            roughnessOut = mix(roughnessOut, 0.05, water);
            grainOut = mix(grainOut, 0.12, water);
            metalOut = mix(metalOut, 0.0, water);
          }

          // Fossil Imprints: silhouette stamps in the incoming fossil color / grain.
          vec3 npos = normalize(pos);
          for (int si = 0; si < ${PLANET_SCAR_MAX}; si++) {
            if (si >= uScarCount) break;
            vec3 scarN = normalize(uScarPos[si]);
            float ang = acos(clamp(dot(npos, scarN), -1.0, 1.0));
            float rad = max(uScarRadius[si], 0.35);
            // Tangent frame matches CPU scarTangentBasis.
            vec3 scarT = normalize(cross(vec3(0.0, 1.0, 0.0), scarN));
            if (length(scarT) < 0.2) scarT = normalize(cross(vec3(1.0, 0.0, 0.0), scarN));
            vec3 scarB = cross(scarN, scarT);
            float theta = atan(dot(npos, scarB), dot(npos, scarT));
            float prof = sampleScarProfile(si, theta);
            float edge = rad * mix(0.42, 1.0, prof);
            // Soft outline following the fossil contour (readable from orbit + surface).
            float edgeNoise = fbm3(pos * uNoiseScale * 2.4 + seedOff() + float(si) * 7.3 + uScarSeed[si] * 0.001);
            float warp = (edgeNoise - 0.5) * edge * 0.18;
            float angW = max(0.0, ang + warp);
            float halo = 1.0 - smoothstep(edge * 0.55, edge * 1.18, angW);
            float core = 1.0 - smoothstep(edge * 0.08, edge * 0.72, angW);
            float fall = max(core, halo * 0.78);
            if (fall <= 0.001) continue;
            float grain = fbm3(pos * uNoiseScale * 3.4 + seedOff() + float(si) * 5.1 + uScarSeed[si] * 0.002);
            // Extra fossil-texture mottling inside the stamp.
            float fossilGrain = fbm3(pos * uNoiseScale * 5.1 + vec3(uScarSeed[si] * 0.01) + seedOff());
            float rockMask = mix(0.86, 1.0, grain) * fall;
            vec3 scarTint = mix(uScarColor[si], min(vec3(1.0), uScarColor[si] * 1.2), fossilGrain * 0.6);
            scarTint = mix(scarTint, scarTint * 0.82, (1.0 - core) * 0.35);
            c = mix(c, scarTint, clamp(rockMask, 0.0, 1.0));
            roughnessOut = mix(roughnessOut, 0.94, rockMask * 0.7);
          }

          return clamp(c, 0.0, 1.0);
        }

        float grainHeight(vec3 pos) {
          vec3 p = pos * uNoiseScale * 7.0 + seedOff() + vec3(8.2, 1.5, 14.6);
          return fbm3(p);
        }

        vec3 stoneNormal(vec3 pos, vec3 geoN, float grainMul) {
          float e = 0.035;
          vec3 t1 = normalize(cross(geoN, vec3(0.0, 1.0, 0.0)));
          if (length(t1) < 0.2) t1 = normalize(cross(geoN, vec3(1.0, 0.0, 0.0)));
          vec3 t2 = normalize(cross(geoN, t1));
          float h = grainHeight(pos);
          float hx = grainHeight(pos + t1 * e);
          float hy = grainHeight(pos + t2 * e);
          float micro = uGrain * 0.35 * grainMul;
          vec3 n = normalize(geoN - t1 * ((hx - h) * micro * 2.4) - t2 * ((hy - h) * micro * 2.4));
          if (isKind(K_CRYSTAL)) {
            // Growth striations: fine parallel ridges across every face (like quartz prism faces).
            vec3 axis = normalize(vec3(0.15, 1.0, 0.25));
            float st = sin(dot(pos, axis) * 140.0 + fbm3(pos * 6.0) * 4.0);
            n = normalize(n + t1 * st * 0.025);
          }
          return n;
        }
        `,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        float stoneRoughness = roughness;
        float stoneMetal = 1.0;
        float stoneGrainMul = 1.0;
        vec3 stoneColor = stoneAlbedo(vObjectPos, stoneRoughness, stoneMetal, stoneGrainMul);
        diffuseColor.rgb *= stoneColor;
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        float roughnessFactor = stoneRoughness;
        `,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        /* glsl */ `
        float metalnessFactor = metalness * stoneMetal;
        `,
      )
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `
        vec3 geoN = normalize(vObjectNormal);
        #ifdef FLAT_SHADED
          // Crystal facets: true face normal from screen derivatives, kept pointing outward.
          geoN = normalize(cross(dFdx(vObjectPos), dFdy(vObjectPos)));
          if (dot(geoN, vObjectPos) < 0.0) geoN = -geoN;
        #endif
        vec3 triN = stoneNormal(vObjectPos, geoN, stoneGrainMul);
        #ifdef FLIP_SIDED
          triN = - triN;
        #endif
        #ifdef DOUBLE_SIDED
          triN = triN * faceDirection;
        #endif
        normal = normalize(normalMatrix * triN);
        `,
      )

    material.userData.stoneShader = shader
  }

  material.needsUpdate = true
}

export function applyStoneNoiseParams(material: THREE.MeshStandardMaterial, params: StoneNoiseParams) {
  const uniforms = getUniforms(material)
  if (!uniforms) return
  const colors = normalizeStoneColors(params.colors)
  writePalette(uniforms.uColors.value, colors)
  writeStops(uniforms.uStops.value, params.colorAlts ?? [], colors.length)
  uniforms.uColorCount.value = colors.length
  uniforms.uSeed.value = params.seed || 1
  uniforms.uGrain.value = params.normalStrength
  uniforms.uNoiseScale.value = params.noiseScale ?? 2.4
  uniforms.uHeightBlend.value = params.heightBlend ?? 0.45
  uniforms.uRadiusMin.value = params.radiusMin ?? 0.4
  uniforms.uRadiusMax.value = params.radiusMax ?? 1.75
  if (params.seaRadius !== undefined) uniforms.uSeaRadius.value = params.seaRadius
  if (params.surface) {
    uniforms.uKind.value = surfaceKindId(params.surface.kind)
    uniforms.uBands.value = params.surface.bands
    if (params.surface.seaLevel <= 0) uniforms.uSeaRadius.value = 0
    applySurfacePhysical(material, params.surface)
  }

  const scars = (params.scars ?? []).slice(0, PLANET_SCAR_MAX)
  uniforms.uScarCount.value = scars.length
  const profileData = uniforms.uScarProfile.value
  for (let i = 0; i < PLANET_SCAR_MAX; i++) {
    const scar = scars[i]
    const base = i * IMPRINT_PROFILE_SAMPLES
    if (!scar) {
      uniforms.uScarPos.value[i]!.set(0, 1, 0)
      uniforms.uScarColor.value[i]!.set(0.69, 0.667, 0.635)
      uniforms.uScarRadius.value[i] = 0.75
      uniforms.uScarSeed.value[i] = 1
      const flat = defaultCircularProfile()
      for (let k = 0; k < IMPRINT_PROFILE_SAMPLES; k++) profileData[base + k] = flat[k]!
      continue
    }
    const p = new THREE.Vector3(...scar.localPoint)
    if (p.lengthSq() < 1e-8) p.set(0, 1, 0)
    uniforms.uScarPos.value[i]!.copy(p.normalize())
    uniforms.uScarColor.value[i]!.copy(hexToVec3(scar.color))
    uniforms.uScarRadius.value[i] = scar.radius ?? 0.9 + (i % 3) * 0.08
    uniforms.uScarSeed.value[i] = scar.imprintSeed ?? i * 17 + 1
    const profile = normalizeImprintProfile(scar.imprintProfile)
    for (let k = 0; k < IMPRINT_PROFILE_SAMPLES; k++) profileData[base + k] = profile[k]!
  }
}

/** Advance animated surfaces (gas-giant bands, sea mottling). */
export function setStoneTime(material: THREE.Material, seconds: number) {
  const uniforms = (material.userData as { stoneUniforms?: StoneUniforms }).stoneUniforms
  if (uniforms) uniforms.uTime.value = seconds
}
