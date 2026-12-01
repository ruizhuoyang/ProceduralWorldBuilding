import * as THREE from 'three'
import {
  IMPRINT_PROFILE_SAMPLES,
  defaultCircularProfile,
  normalizeImprintProfile,
} from './fossilImprint'
import { PLANET_SCAR_MAX } from './planetFormation'
import { buildIcePlates, ICE_PLATE_COUNT } from './iceShell'
import { STONE_COLOR_MAX, normalizeColorAlts, normalizeStoneColors } from './types'
import {
  applySurfacePhysical,
  surfaceKindId,
  surfaceRefraction,
  type SurfaceMaterial,
} from './surfaceMaterial'
import { buildPlateCentres, buildRiftCentres, PLATE_MAX, RIFT_MAX } from './cracks'

const CACHE_KEY = 'data-fossil-stone-noise-v19-rifts'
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
  uSparkle: { value: number }
  uEscape: { value: number }
  uPlates: { value: THREE.Vector3[] }
  uRefract: { value: number }
  uIor: { value: number }
  uBands: { value: number }
  uTime: { value: number }
  /** 1 = liquid surface sloshes; 0 = held still (surface walk, so the ground matches the raycast). */
  uSlosh: { value: number }
  /** 0..1: how far the networks have grown out from their centres. */
  uCrackGrow: { value: number }
  /** 0 off · 1 cracked (rifts + plates). */
  uCrackMode: { value: number }
  uCrackOrigin: { value: THREE.Vector3 }
  uRiftPts: { value: THREE.Vector3[] }
  uRiftCount: { value: number }
  uPlatePts: { value: THREE.Vector3[] }
  uPlateCount: { value: number }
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
    uSparkle: { value: 0 },
    uEscape: { value: 0 },
    uPlates: { value: Array.from({ length: ICE_PLATE_COUNT }, () => new THREE.Vector3(0, 1, 0)) },
    uRefract: { value: 0 },
    uIor: { value: 1.5 },
    uBands: { value: 0 },
    uTime: { value: 0 },
    uSlosh: { value: 1 },
    uCrackGrow: { value: 1 },
    uCrackMode: { value: 0 },
    uCrackOrigin: { value: new THREE.Vector3(0, 1, 0) },
    uRiftPts: { value: Array.from({ length: RIFT_MAX }, () => new THREE.Vector3(0, 1, 0)) },
    uRiftCount: { value: 0 },
    uPlatePts: { value: Array.from({ length: PLATE_MAX }, () => new THREE.Vector3(0, 1, 0)) },
    uPlateCount: { value: 0 },
  }
  material.userData.stoneUniforms = uniforms

  // One key for every stone material. three.js still runs onBeforeCompile once per material
  // (so each keeps its own uniforms — scars, palette, surface), but materials with the same
  // feature set share one compiled GPU program instead of compiling a copy per planet.
  material.customProgramCacheKey = () => CACHE_KEY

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
    shader.uniforms.uSparkle = uniforms.uSparkle
    shader.uniforms.uEscape = uniforms.uEscape
    shader.uniforms.uPlates = uniforms.uPlates
    shader.uniforms.uRefract = uniforms.uRefract
    shader.uniforms.uIor = uniforms.uIor
    shader.uniforms.uBands = uniforms.uBands
    shader.uniforms.uTime = uniforms.uTime
    shader.uniforms.uSlosh = uniforms.uSlosh
    shader.uniforms.uCrackGrow = uniforms.uCrackGrow
    shader.uniforms.uCrackMode = uniforms.uCrackMode
    shader.uniforms.uRiftPts = uniforms.uRiftPts
    shader.uniforms.uRiftCount = uniforms.uRiftCount
    shader.uniforms.uCrackOrigin = uniforms.uCrackOrigin
    shader.uniforms.uPlatePts = uniforms.uPlatePts
    shader.uniforms.uPlateCount = uniforms.uPlateCount

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vObjectPos;
        varying vec3 vObjectNormal;
        uniform float uTime;
        uniform float uSlosh;
        // Shader permutations: each surface class compiles only its own branch.
        #ifndef STONE_KIND
          #define STONE_KIND 1
        #endif
        #define KIND_METAL 0
        #define KIND_ROCK 1
        #define KIND_CRYSTAL 2
        #define KIND_LIQUID 3
        #define KIND_ICE 4
        #define KIND_GAS 5
        `,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        #if STONE_KIND == KIND_LIQUID
          // Liquid: the whole surface slowly sloshes along its normal.
          float w = sin(transformed.x * 3.1 + uTime * 0.8)
            * sin(transformed.y * 2.6 - uTime * 0.6)
            * sin(transformed.z * 2.9 + uTime * 0.7);
          transformed += normalize(objectNormal) * w * 0.035 * uSlosh;
        #endif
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
        uniform float uSparkle;
        uniform float uEscape;
        uniform vec3 uPlates[${ICE_PLATE_COUNT}];
        uniform float uRefract;
        uniform float uIor;
        uniform float uBands;
        uniform float uTime;
        uniform mat3 normalMatrix;
        uniform float uCrackGrow;
        uniform int uCrackMode;
        uniform vec3 uCrackOrigin;
        uniform vec3 uRiftPts[${RIFT_MAX}];
        uniform int uRiftCount;
        uniform vec3 uPlatePts[${PLATE_MAX}];
        uniform int uPlateCount;

        // Shader permutations: each surface class compiles only its own branch.
        #ifndef STONE_KIND
          #define STONE_KIND 1
        #endif
        #define KIND_METAL 0
        #define KIND_ROCK 1
        #define KIND_CRYSTAL 2
        #define KIND_LIQUID 3
        #define KIND_ICE 4
        #define KIND_GAS 5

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

        vec3 gasRotY(vec3 p, float a) {
          float c = cos(a);
          float s = sin(a);
          return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z);
        }

        // One flow-map sample of the gas envelope: x = belt/zone value, y = fine streaks.
        // drift = how far this latitude has been carried along its jet (radians).
        vec2 gasSample(vec3 n, float drift, float evolve) {
          vec3 so = seedOff();
          vec3 p = gasRotY(n, drift);
          float B = max(uBands, 1.0);
          // Shear is strongest at belt / zone edges, where opposite jets roll into eddies.
          float shear = abs(cos(n.y * B * 3.14159));
          // Zonal anisotropy: features stretched east-west, squeezed north-south.
          vec3 a = vec3(p.x * 1.7, p.y * 5.0, p.z * 1.7) + so;
          vec3 q = vec3(
            fbm3(a + vec3(0.0, 0.0, evolve)),
            fbm3(a + vec3(5.2, 1.3, -evolve)),
            fbm3(a + vec3(-3.1, 7.7, evolve * 0.7))
          ) - 0.5;
          // Second warp pass: folds the first into curls (Kelvin-Helmholtz rolls on the edges).
          vec3 a2 = a * 2.1 + q * (2.2 + 3.4 * shear);
          vec2 r = vec2(fbm3(a2 + vec3(1.7, 9.2, evolve)), fbm3(a2 + vec3(8.3, 2.8, -evolve))) - 0.5;
          float lat = n.y + q.y * 0.05 + r.x * (0.03 + 0.1 * shear);
          // Irregular belts and zones: part regular jets, part noise along latitude (uneven widths).
          float prof = fbm3(vec3(3.1, lat * B * 1.15, 7.3) + so.yzx);
          float band = mix(0.5 + 0.5 * sin(lat * B * 3.14159 + q.x * 1.2), prof, 0.5);
          band = clamp((band - 0.5) * 1.7 + 0.5 + r.y * 0.3, 0.0, 1.0);
          // Thin streaks stretched along latitude (fast, laminar flow inside a band).
          float fine = fbm3(vec3(p.x * 3.0 + r.x * 2.0, lat * 80.0, p.z * 3.0 + r.y * 2.0) + so);
          return vec2(band, fine);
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
          #if STONE_KIND == KIND_GAS
            // Flowing envelope. Zonal jets alternate direction band by band (belts vs zones);
            // the pattern is advected along them with a two-phase flow map (samples half a
            // cycle apart, crossfaded) so it keeps flowing without the noise smearing out.
            float B = max(uBands, 1.0);
            float lat = npos0.y;
            float jet = sin(lat * B * 3.14159) * (0.55 + 0.45 * (1.0 - abs(lat)));
            float cyc = uTime / 11.0;
            float ph0 = fract(cyc);
            float ph1 = fract(cyc + 0.5);
            float w0 = 1.0 - abs(2.0 * ph0 - 1.0);
            float evolve = uTime * 0.012;
            vec2 g = gasSample(npos0, jet * 0.6 * (ph0 - 0.5), evolve) * w0
              + gasSample(npos0, jet * 0.6 * (ph1 - 0.5), evolve) * (1.0 - w0);
            c = sampleHeightLut(smoothstep(0.06, 0.94, g.x));
            c *= 0.86 + 0.26 * g.y;
            // Polar hoods: darker and dustier.
            c = mix(c, c * 0.74, smoothstep(0.62, 0.96, abs(lat)));
            // One great storm: an oval vortex that spins faster toward its eye, with spiral arms
            // and a pale collar where it shoulders the neighbouring band.
            float sa = fract(uSeed * 0.000137) * 6.28318;
            vec3 stormC = normalize(vec3(cos(sa), -0.32, sin(sa)));
            vec3 east = normalize(cross(vec3(0.0, 1.0, 0.0), stormC));
            vec3 north = cross(stormC, east);
            vec3 d = npos0 - stormC;
            vec2 q = vec2(dot(d, east) * 0.55, dot(d, north));
            float r = length(q);
            float spin = uTime * 0.32 * (1.0 - smoothstep(0.0, 0.15, r)) + r * 24.0;
            float cs = cos(spin);
            float sn = sin(spin);
            vec2 rq = vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y);
            float swirl = fbm3(vec3(rq * 24.0, 7.1) + seedOff());
            float storm = 1.0 - smoothstep(0.07, 0.125, r);
            float collar = smoothstep(0.075, 0.11, r) * (1.0 - smoothstep(0.11, 0.16, r));
            c = mix(c, uColors[0] * 1.06, collar * 0.45);
            c = mix(c, mix(lastColor() * 0.8, lastColor() * 1.2, swirl), storm * 0.9);
            roughnessOut = roughness;
            metalOut = 0.0;
            grainOut = 0.0;
          #elif STONE_KIND == KIND_METAL
            // Oxidised patina patches: rougher, non-metallic, tinted by the last swatch.
            float pat = smoothstep(0.52, 0.72, fbm3(pos * uNoiseScale * 1.4 + seedOff() + vec3(3.1, 7.7, 1.9)));
            c = mix(c, lastColor(), pat * 0.85);
            metalOut = mix(1.0, 0.12, pat);
            roughnessOut = mix(roughnessOut, 0.85, pat);
            grainOut = mix(0.35, 1.0, pat);
          #elif STONE_KIND == KIND_CRYSTAL
            // Smoky phantom zones inside the quartz; faces stay polished.
            float ph = smoothstep(0.45, 0.7, fbm3(pos * 1.6 + seedOff()));
            c = mix(c, lastColor(), ph * 0.8);
            grainOut = 0.0;
          #elif STONE_KIND == KIND_LIQUID
            // Clear water body: colour only tints what is refracted, drifting with the flow.
            float drift = fbm3(pos * 1.2 + seedOff() + vec3(uTime * 0.05, -uTime * 0.03, uTime * 0.04));
            c = sampleHeightLut(drift);
            grainOut = 0.0;
            metalOut = 0.0;
          #elif STONE_KIND == KIND_ICE
            // Snowball crust. Fractures are iso-lines of a domain-warped noise field, so they
            // meander and branch like real ice cracks instead of tiling the globe into plates.
            vec3 fp = pos * 1.5 + seedOff();
            vec3 fw = vec3(
              fbm3(fp * 1.3 + vec3(3.1, 0.0, 0.0)),
              fbm3(fp * 1.3 + vec3(0.0, 7.7, 0.0)),
              fbm3(fp * 1.3 + vec3(0.0, 0.0, 1.9))
            ) - 0.5;
            // Low-octave field → a few long, gently wandering main fractures.
            float fieldA = noise3(fp * 0.8 + fw * 1.1) * 0.75 + noise3(fp * 1.7 + fw * 1.4 + vec3(5.0)) * 0.25;
            float lineA = abs(fieldA - 0.5);
            // Finer branching cracks only in some regions (shattered zones), not everywhere.
            float shatter = smoothstep(0.56, 0.7, fbm3(pos * 1.2 + seedOff() + vec3(2.0, 9.0, 4.0)));
            float lineB = abs(noise3(fp * 3.0 + fw * 2.0 + vec3(9.1, 2.2, 5.6)) - 0.5);
            float crackCore = max(
              1.0 - smoothstep(0.002, 0.008, lineA),
              (1.0 - smoothstep(0.0015, 0.006, lineB)) * shatter * 0.7
            );
            float crackBand = max(
              1.0 - smoothstep(0.008, 0.04, lineA),
              (1.0 - smoothstep(0.006, 0.025, lineB)) * shatter * 0.45
            );
            // Wind-packed snow: long sastrugi streaks and drift mottling over the whole crust.
            vec3 ws = pos * vec3(3.0, 14.0, 3.0) + seedOff();
            float drift = fbm3(ws + vec3(fbm3(pos * 4.0 + seedOff()) * 2.0));
            float mottle = fbm3(pos * 11.0 + seedOff() + vec3(4.2, 1.1, 7.3));
            vec3 snow = mix(vec3(0.86, 0.9, 0.94), vec3(0.98, 0.985, 0.99), smoothstep(0.3, 0.75, drift));
            c = mix(c, snow, 0.7);
            c *= 0.95 + 0.06 * mottle;
            // Grey, wind-scoured patches (older firn showing through thin snow).
            float scour = smoothstep(0.56, 0.8, fbm3(pos * 1.7 + seedOff() + vec3(5.0, 2.0, 8.0)));
            c = mix(c, c * vec3(0.8, 0.84, 0.88), scour * 0.55);
            // Snow-mountain relief: steep faces (normal tipped away from "up") hold cool blue-grey
            // shade, flat benches and crests stay bright — sculpted even under soft studio light.
            float steep = 1.0 - dot(normalize(vObjectNormal), npos0);
            float face = smoothstep(0.03, 0.3, steep);
            c = mix(c, c * vec3(0.66, 0.74, 0.84), face * 0.75);
            // Blue glacier ice exposed on some scarp faces and along the larger cracks.
            float blue = smoothstep(0.52, 0.74, fbm3(pos * 2.6 + seedOff() + vec3(11.0, 3.0, 6.0)));
            c = mix(c, vec3(0.46, 0.66, 0.8), blue * max(face, crackBand) * 0.6);
            c = mix(c, vec3(0.16, 0.3, 0.42), crackCore * 0.8);
            // Only the crack floors are bare, slightly smoother ice; snow stays chalky.
            roughnessOut = mix(max(roughnessOut, 0.86), 0.45, crackCore * 0.8);
            grainOut = mix(1.0, 0.45, crackCore);
          #endif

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
            // Cyclone spiral around the mark: log-spiral arms in the fossil's colour, winding
            // slowly into the imprint — readable from a distance on the surface walk.
            // Fixed ground footprint (~0.22 of a planet radius) so the arms read at walking scale.
            float sr = ang / 0.22;
            if (sr < 1.0) {
              float spiral = 0.5 + 0.5 * sin(theta * 2.0 - log(max(ang, 1e-4) / 0.22) * 6.0 + uTime * 0.25 + uScarSeed[si] * 0.013);
              float arms = smoothstep(0.45, 0.9, spiral + (edgeNoise - 0.5) * 0.4);
              float env = smoothstep(0.03, 0.2, sr) * (1.0 - smoothstep(0.6, 1.0, sr));
              // Dark, stained arms with paler gaps between them.
              c = mix(c, uScarColor[si] * 0.55, arms * env * 0.75);
              c = mix(c, min(vec3(1.0), c * 1.12), (1.0 - arms) * env * 0.35);
            }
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
          float h, hx, hy, micro;
          #if STONE_KIND == KIND_LIQUID
            // Broad flowing swells: what makes the refraction ripple like image-1 liquid glass.
            vec3 fl = vec3(uTime * 0.09, -uTime * 0.05, uTime * 0.07) + seedOff();
            h = fbm3(pos * 1.3 + fl);
            hx = fbm3((pos + t1 * e) * 1.3 + fl);
            hy = fbm3((pos + t2 * e) * 1.3 + fl);
            micro = 1.8;
          #else
            h = grainHeight(pos);
            hx = grainHeight(pos + t1 * e);
            hy = grainHeight(pos + t2 * e);
            micro = uGrain * 0.35 * grainMul;
          #endif
          vec3 n = normalize(geoN - t1 * ((hx - h) * micro * 2.4) - t2 * ((hy - h) * micro * 2.4));
          #if STONE_KIND == KIND_CRYSTAL
            // Growth striations: fine parallel ridges across every face (like quartz prism faces).
            vec3 axis = normalize(vec3(0.15, 1.0, 0.25));
            float st = sin(dot(pos, axis) * 140.0 + fbm3(pos * 6.0) * 4.0);
            n = normalize(n + t1 * st * 0.008);
          #endif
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
        vec3 crackEmit = vec3(0.0);
        #if STONE_KIND != KIND_GAS && STONE_KIND != KIND_LIQUID
          if (uCrackMode > 0) {
            vec3 cq = normalize(vObjectPos);
            // Jagged, broken edges: fine jitter for the rough lip, a coarser one so long
            // borders kink like snapped crust instead of running ruler-straight.
            vec3 jn = vec3(noise3(cq * 140.0), noise3(cq * 140.0 + 17.3), noise3(cq * 140.0 + 41.9)) - 0.5;
            vec3 jm = vec3(noise3(cq * 34.0 + 5.1), noise3(cq * 34.0 + 13.9), noise3(cq * 34.0 + 27.7)) - 0.5;
            vec3 pq = normalize(cq + jn * 0.01 + jm * 0.025);
            // Voronoi edge distance at two scales: F2 - F1 is 0 exactly on a border.
            float r1 = 1e3; float r2 = 1e3;
            for (int i = 0; i < ${RIFT_MAX}; i++) {
              if (i >= uRiftCount) break;
              float d = length(pq - uRiftPts[i]);
              if (d < r1) { r2 = r1; r1 = d; } else if (d < r2) { r2 = d; }
            }
            float p1 = 1e3; float p2 = 1e3;
            for (int i = 0; i < ${PLATE_MAX}; i++) {
              if (i >= uPlateCount) break;
              float d = length(pq - uPlatePts[i]);
              if (d < p1) { p2 = p1; p1 = d; } else if (d < p2) { p2 = d; }
            }
            // The cracks open as a front sweeping out from the first impact point; rifts lead,
            // the small plate cracks follow just behind.
            float front = acos(clamp(dot(cq, uCrackOrigin), -1.0, 1.0));
            float openR = clamp((uCrackGrow * 3.6 - front) / 0.4, 0.0, 1.0);
            // Rifts: wide and uneven (they gape in places, pinch in others).
            float riftHalf = 0.034 * (0.55 + 0.9 * noise3(cq * 5.0 + 2.3));
            float rx = (r2 - r1) / max(riftHalf * openR, 1e-4) + (1.0 - openR) * 2.0;
            // Fine cracks: not a closed net. They branch off the rifts and run part-way across
            // the plates, thinning to a point where the crust held: only some plate borders
            // crack, mostly near a rift, and each crack tapers out instead of joining up.
            float riftDist = r2 - r1;
            float nearRift = exp(-riftDist / 0.16);
            float spread = noise3(cq * 3.1 + 7.7) * 0.7 + noise3(cq * 7.3 + 1.9) * 0.3;
            float reach = clamp(nearRift * 1.2 + (spread - 0.47) * 2.4, 0.0, 1.0);
            reach = reach * reach * (3.0 - 2.0 * reach);
            // They also grow outward from the rift after it has opened.
            float openP = clamp((uCrackGrow * 3.6 - 0.35 - front - riftDist * 3.0) / 0.5, 0.0, 1.0);
            float plateHalf = 0.009 * (0.45 + 0.9 * noise3(cq * 16.0)) * reach;
            float px = reach < 0.04
              ? 1e3
              : (p2 - p1) / max(plateHalf * openP, 1e-5) + (1.0 - openP) * 2.0;
            float cx = min(rx, px);
            float hot = rx <= px ? 2.6 : 0.55;
            if (openR > 0.0) {
              // Heat bleeding out of the rifts onto the crust around them.
              crackEmit += vec3(1.0, 0.32, 0.06) * exp(-rx * 0.45) * 0.26 * openR;
            }
            if (cx < 1.9) {
              // Darkened, slightly sunken lip around the gap.
              float lip = 1.0 - smoothstep(1.0, 1.9, cx);
              stoneColor *= 1.0 - lip * 0.32;
              if (cx < 1.0) {
                // Looking down into the gap: a thin broken crust edge catching light, a dark
                // shadowed wall, a dim red mantle below it, and a hot seam right at the bottom.
                float edge = smoothstep(1.0, 0.9, cx) * (1.0 - smoothstep(0.86, 0.74, cx));
                float wall = smoothstep(0.9, 0.62, cx);
                float mantle = smoothstep(0.5, 0.22, cx);
                float seam = smoothstep(0.2, 0.0, cx);
                vec3 crust = mix(stoneColor, vec3(0.62, 0.5, 0.38), 0.5) * 0.9;
                vec3 col = mix(stoneColor * 0.55, crust, edge);
                col = mix(col, vec3(0.07, 0.055, 0.05), wall);
                col = mix(col, vec3(0.26, 0.08, 0.035), mantle);
                col = mix(col, vec3(0.2, 0.06, 0.02), seam);
                stoneColor = col;
                crackEmit += vec3(1.0, 0.38, 0.08) * seam * 1.1 * hot + vec3(0.6, 0.15, 0.03) * mantle * 0.18 * hot;
                stoneRoughness = max(stoneRoughness, 0.92);
                stoneMetal = 0.0;
              }
            }
          }
        #endif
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
          // Each facet gets its own small tilt (hashed from its constant face normal), so
          // neighbouring faces catch the light differently — a cut-gem sparkle, not a dome.
          vec3 fk = floor(geoN * 37.0);
          vec3 jit = vec3(hash13(fk + 1.7), hash13(fk + 9.3), hash13(fk + 23.1)) - 0.5;
          geoN = normalize(geoN + jit * 0.45);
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
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `
        #include <emissivemap_fragment>
        totalEmissiveRadiance += crackEmit;
        vec3 stoneV = normalize(vViewPosition);
        float stoneFacing = clamp(dot(normal, stoneV), 0.0, 1.0);
        #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
          if (uRefract > 0.0) {
            // See the studio *through* the body: refract the view ray into the env map.
            vec3 nW = inverseTransformDirection(normal, viewMatrix);
            vec3 vW = inverseTransformDirection(stoneV, viewMatrix);
            vec3 rDir = refract(-vW, nW, 1.0 / max(uIor, 1.0001));
            vec3 seen = textureCubeUV(envMap, envMapRotation * rDir, clamp(roughnessFactor + 0.05, 0.0, 1.0)).rgb;
            float edge = pow(1.0 - stoneFacing, 2.0);
            totalEmissiveRadiance += seen * stoneColor * uRefract * envMapIntensity * (1.0 - edge * 0.6);
          }
        #endif
        if (uRefract > 0.0) {
          // Body glow: light scattered inside the clear volume. In space nothing bright sits
          // behind the planet, so without this a clear liquid reads as black glass.
          totalEmissiveRadiance += stoneColor * uRefract * (0.04 + 0.1 * stoneFacing);
        }
        #if STONE_KIND == KIND_GAS
          // Hazy upper atmosphere: warm scattering at the limb, brighter with more circling gas.
          totalEmissiveRadiance += vec3(1.0, 0.72, 0.48) * pow(1.0 - stoneFacing, 2.2) * (0.12 + uEscape * 0.45);
        #endif
        #if STONE_KIND == KIND_ICE
          // Thin icy haze: a soft blue-white halo at the limb (snowball glow).
          totalEmissiveRadiance += vec3(0.62, 0.8, 1.0) * pow(1.0 - stoneFacing, 3.2) * 0.32;
        #endif
        if (uSparkle > 0.0) {
          // Glints: sparse points everywhere, dense granular dust toward the rim (image-2 edge).
          float rim = pow(1.0 - stoneFacing, 2.5);
          float hs = hash13(floor(vObjectPos * 150.0) + vec3(17.0, 3.0, 9.0));
          #if STONE_KIND == KIND_CRYSTAL
            float glint = step(0.997 - rim * 0.02, hs);
          #else
            float glint = step(0.997 - rim * 0.16, hs);
          #endif
          float twinkle = 0.55 + 0.45 * sin(uTime * 2.5 + hs * 60.0);
          vec3 tint = fract(hs * 91.7) > 0.72 ? vec3(1.0, 0.62, 0.32) : vec3(0.85, 0.93, 1.0);
          totalEmissiveRadiance += glint * twinkle * tint * uSparkle * (0.6 + rim * 2.0);
        }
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
  if (params.surface) {
    if (params.surface.kind === 'ice') {
      const plates = buildIcePlates(params.seed || 1)
      plates.forEach((pt, i) => uniforms.uPlates.value[i]!.set(pt[0], pt[1], pt[2]))
    }
    const kindId = surfaceKindId(params.surface.kind)
    if (material.defines?.STONE_KIND !== kindId) {
      // Switching class swaps the shader permutation (a different, smaller program).
      material.defines = { ...(material.defines ?? {}), STONE_KIND: kindId }
      material.needsUpdate = true
    }
    uniforms.uBands.value = params.surface.bands
    uniforms.uSparkle.value = params.surface.sparkle
    uniforms.uEscape.value = params.surface.escape
    uniforms.uRefract.value = surfaceRefraction(params.surface)
    uniforms.uIor.value = params.surface.ior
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

/**
 * Surface walk: treat the body as solid ground. The liquid stops sloshing (the walker's foot
 * comes from the static mesh, so a moving surface would swallow the camera), transmission is
 * switched off (there is nothing inside a planet to see through to), and both faces render so
 * the lens never peeks through the crust as floating shards. Restored when the walk ends.
 */
export function setStoneWalkSolid(material: THREE.MeshStandardMaterial, on: boolean) {
  const uniforms = getUniforms(material)
  if (!uniforms) return
  type Saved = { transmission: number; refract: number; env: number; walkEnv: number }
  let saved = material.userData.walkSaved as Saved | undefined
  if (on) {
    const phys = material instanceof THREE.MeshPhysicalMaterial ? material : null
    if (!saved) {
      saved = { transmission: phys?.transmission ?? 0, refract: uniforms.uRefract.value, env: material.envMapIntensity, walkEnv: -1 }
      material.userData.walkSaved = saved
    }
    // A rebuild during the walk re-applies the preset: pick those values up as the new base.
    if (phys && phys.transmission > 0) saved.transmission = phys.transmission
    if (uniforms.uRefract.value > 0) saved.refract = uniforms.uRefract.value
    if (material.envMapIntensity !== saved.walkEnv) saved.env = material.envMapIntensity
    uniforms.uSlosh.value = 0
    uniforms.uRefract.value = 0
    if (phys) phys.transmission = 0
    // Down on the surface, grazing angles would mirror the bright studio box everywhere.
    saved.walkEnv = Math.min(saved.env, 0.3)
    material.envMapIntensity = saved.walkEnv
    if (material.side !== THREE.DoubleSide) {
      material.side = THREE.DoubleSide
      material.needsUpdate = true
    }
    material.userData.walkSolid = true
    return
  }
  // Only undo what the walk changed (interior view sets its own BackSide on this material).
  if (!material.userData.walkSolid) return
  uniforms.uSlosh.value = 1
  if (saved) {
    if (material instanceof THREE.MeshPhysicalMaterial) material.transmission = saved.transmission
    uniforms.uRefract.value = saved.refract
    material.envMapIntensity = saved.env
  }
  delete material.userData.walkSaved
  delete material.userData.walkSolid
  if (material.side === THREE.DoubleSide) {
    material.side = THREE.FrontSide
    material.needsUpdate = true
  }
}

/** Advance animated surfaces (gas-giant bands, sea mottling). */
export function setStoneTime(material: THREE.Material, seconds: number) {
  const uniforms = (material.userData as { stoneUniforms?: StoneUniforms }).stoneUniforms
  if (uniforms) uniforms.uTime.value = seconds
}

/**
 * Top-bar Cracks: crack this stone along its Voronoi rifts and plates (seeded by its digits),
 * or clear the cracks. Unchanged calls are free; on an animating material the cracks open as
 * a front spreading from the first rift instead of appearing at once.
 */
export function setStoneCracks(material: THREE.Material, seed: number, on: boolean) {
  const uniforms = (material.userData as { stoneUniforms?: StoneUniforms }).stoneUniforms
  if (!uniforms) return
  const key = on ? String(seed) : ''
  if (material.userData.crackKey === key) return
  const firstTime = material.userData.crackKey === undefined
  material.userData.crackKey = key
  if (!key) {
    uniforms.uCrackMode.value = 0
    return
  }
  uniforms.uCrackMode.value = 1
  const rifts = buildRiftCentres(seed)
  rifts.forEach((p, i) => uniforms.uRiftPts.value[i]!.copy(p))
  uniforms.uRiftCount.value = rifts.length
  const plates = buildPlateCentres(seed)
  plates.forEach((p, i) => uniforms.uPlatePts.value[i]!.copy(p))
  uniforms.uPlateCount.value = plates.length
  // The cracks spread out from the middle of the first rift cell's border region.
  uniforms.uCrackOrigin.value.copy(rifts[0]!)
  // Materials that animate (the editor's stone) crack open over time; others appear cracked.
  uniforms.uCrackGrow.value = material.userData.crackAnimate && !firstTime ? 0 : 1
}

/** Copy one stone's crack state onto another material (the shatter chunks use a clone). */
export function copyStoneCracks(from: THREE.Material, to: THREE.Material) {
  const a = (from.userData as { stoneUniforms?: StoneUniforms }).stoneUniforms
  const b = (to.userData as { stoneUniforms?: StoneUniforms }).stoneUniforms
  if (!a || !b) return
  b.uCrackMode.value = a.uCrackMode.value
  b.uCrackGrow.value = a.uCrackGrow.value
  b.uCrackOrigin.value.copy(a.uCrackOrigin.value)
  a.uRiftPts.value.forEach((p, i) => b.uRiftPts.value[i]!.copy(p))
  b.uRiftCount.value = a.uRiftCount.value
  a.uPlatePts.value.forEach((p, i) => b.uPlatePts.value[i]!.copy(p))
  b.uPlateCount.value = a.uPlateCount.value
}

/** Advance crack growth (editor stone). Call every frame; ~2.6 s from intact to fully cracked. */
export function stepStoneCracks(material: THREE.Material, dt: number) {
  const uniforms = (material.userData as { stoneUniforms?: StoneUniforms }).stoneUniforms
  if (!uniforms || uniforms.uCrackGrow.value >= 1) return
  uniforms.uCrackGrow.value = Math.min(1, uniforms.uCrackGrow.value + Math.min(dt, 0.05) / 2.6)
}
