// Shared "wisp" shading for smoke / haze point sprites.
//
// Soft round sprites stacked together read as blurry cotton. Instead, every fragment rebuilds its
// own world position (sprite centre + camera right/up × radius) and samples ONE continuous 3D
// noise field there. Neighbouring sprites therefore show the same structure, and together they
// draw a coherent volume of folded sheets and fine filaments (nebula-like), not a pile of discs.

/** Vertex helpers: pass the sprite's world centre and world radius to the fragment shader. */
export const WISP_VERT_PARS = /* glsl */ `
  varying vec3 vWispCenter;
  varying float vWispRadius;
`

/** Call in main() after computing gl_Position; `sizeWorld` is the sprite's world diameter. */
export const wispVertMain = (sizeWorld: string) => /* glsl */ `
  vWispCenter = (modelMatrix * vec4(position, 1.0)).xyz;
  vWispRadius = ${sizeWorld} * 0.5;
`

export const WISP_FRAG_PARS = /* glsl */ `
  varying vec3 vWispCenter;
  varying float vWispRadius;
  uniform float uWispTime;
  uniform float uWispScale;

  float wHash(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }
  float wNoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(wHash(i), wHash(i + vec3(1, 0, 0)), f.x), mix(wHash(i + vec3(0, 1, 0)), wHash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(wHash(i + vec3(0, 0, 1)), wHash(i + vec3(1, 0, 1)), f.x), mix(wHash(i + vec3(0, 1, 1)), wHash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z
    );
  }
  float wFbm(vec3 p) {
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      s += wNoise(p) * a;
      p = p * 2.07 + vec3(1.7, 9.2, 3.1);
      a *= 0.5;
    }
    return s / 0.9375;
  }

  // World position of this fragment on the camera-facing sprite.
  vec3 wispWorld() {
    vec2 pc = gl_PointCoord * 2.0 - 1.0;
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    return vWispCenter + (right * pc.x - up * pc.y) * vWispRadius;
  }

  // x = density (0..1), y = filament highlight (0..1).
  vec2 wispField(vec3 w) {
    vec3 q = w * uWispScale + vec3(0.0, uWispTime * 0.05, uWispTime * 0.02);
    // Domain warp: billows fold over themselves.
    vec3 d = vec3(wFbm(q), wFbm(q + vec3(5.2, 1.3, 2.8)), wFbm(q + vec3(1.7, 9.2, 4.1))) - 0.5;
    float body = wFbm(q * 1.4 + d * 2.4);
    // Ridged noise along the warped field → thin bright filaments and sharp fold edges.
    float ridge = 1.0 - abs(wFbm(q * 2.6 + d * 3.2 + vec3(3.3)) * 2.0 - 1.0);
    ridge = pow(ridge, 4.0);
    float density = smoothstep(0.38, 0.72, body + ridge * 0.25);
    return vec2(density, ridge);
  }
`
