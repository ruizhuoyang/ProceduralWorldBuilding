// Show Mapping as an annotated plate: every digit region gets a framed close-up of the stone at
// that spot, set in a column beside the planet and tied to its exact point by a leader line —
// like a mission photo sheet of a moon's craters. Panels on the far side of the planet dim.
import * as THREE from 'three'

export type CalloutItem = {
  index: number
  digit: number
  bump: number
  /** Surface point of the region, rock-local. */
  local: THREE.Vector3
  /** Region direction, rock-local (unit). */
  dir: THREE.Vector3
}

export type MappingCallouts = {
  root: HTMLDivElement
  svg: SVGSVGElement
  items: CalloutItem[]
  panels: HTMLDivElement[]
  imgs: HTMLImageElement[]
  lines: SVGLineElement[]
  rings: SVGCircleElement[]
  key: string
  needsCapture: boolean
}

const SVG_NS = 'http://www.w3.org/2000/svg'
const PANEL = 112
const CAPTION = 30

function latLon(v: THREE.Vector3) {
  const n = v.clone().normalize()
  const lat = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(n.y, -1, 1)))
  const lon = THREE.MathUtils.radToDeg(Math.atan2(n.z, n.x))
  return `${Math.abs(lat).toFixed(0)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lon).toFixed(0)}°${lon >= 0 ? 'E' : 'W'}`
}

export function createMappingCallouts(container: HTMLElement, items: CalloutItem[], key: string): MappingCallouts {
  const root = document.createElement('div')
  root.className = 'map-callouts'
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.classList.add('map-callouts__svg')
  root.appendChild(svg)
  const panels: HTMLDivElement[] = []
  const imgs: HTMLImageElement[] = []
  const lines: SVGLineElement[] = []
  const rings: SVGCircleElement[] = []
  for (const it of items) {
    const line = document.createElementNS(SVG_NS, 'line')
    line.classList.add('map-callouts__line')
    svg.appendChild(line)
    lines.push(line)
    const ring = document.createElementNS(SVG_NS, 'circle')
    ring.classList.add('map-callouts__ring')
    ring.setAttribute('r', '5')
    svg.appendChild(ring)
    rings.push(ring)

    const panel = document.createElement('div')
    panel.className = 'map-callout'
    const num = document.createElement('span')
    num.className = 'map-callout__num'
    num.textContent = String(it.index + 1)
    const img = document.createElement('img')
    img.className = 'map-callout__img'
    img.alt = ''
    img.draggable = false
    const cap = document.createElement('div')
    cap.className = 'map-callout__cap'
    const title = document.createElement('b')
    title.textContent = `Digit ${it.digit}`
    const meta = document.createElement('span')
    meta.textContent = `${latLon(it.dir)} · +${it.bump.toFixed(2)}`
    cap.append(title, meta)
    panel.append(num, img, cap)
    root.appendChild(panel)
    panels.push(panel)
    imgs.push(img)
  }
  container.appendChild(root)
  return { root, svg, items, panels, imgs, lines, rings, key, needsCapture: true }
}

export function setCalloutImages(c: MappingCallouts, urls: string[]) {
  urls.forEach((u, i) => {
    if (c.imgs[i]) c.imgs[i]!.src = u
  })
}

const _w = new THREE.Vector3()
const _p = new THREE.Vector3()
const _center = new THREE.Vector3()
const _toCam = new THREE.Vector3()

/** Re-lay the panels each frame: anchors follow the (possibly spinning) rock. */
export function updateMappingCallouts(
  c: MappingCallouts,
  camera: THREE.Camera,
  rock: THREE.Object3D,
  container: HTMLElement,
) {
  const rect = container.getBoundingClientRect()
  const W = rect.width
  const H = rect.height
  if (W <= 0 || H <= 0) return
  c.svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
  // Keep the right column clear of an open side palette.
  let rightLimit = W
  const palette = container.parentElement?.querySelector('.controls') as HTMLElement | null
  if (palette && palette.offsetParent) {
    const pr = palette.getBoundingClientRect()
    if (pr.left > rect.left + W * 0.4) rightLimit = pr.left - rect.left - 12
  }
  rock.getWorldPosition(_center)
  _p.copy(_center).project(camera)
  const cx = (_p.x * 0.5 + 0.5) * W

  type Spot = { i: number; sx: number; sy: number; front: boolean }
  const spots: Spot[] = c.items.map((it, i) => {
    rock.localToWorld(_w.copy(it.local))
    _toCam.copy(camera.position).sub(_w).normalize()
    const out = _w.clone().sub(_center).normalize()
    const front = out.dot(_toCam) > 0.05
    _p.copy(_w).project(camera)
    return { i, sx: (_p.x * 0.5 + 0.5) * W, sy: (-_p.y * 0.5 + 0.5) * H, front }
  })
  let left = spots.filter((s) => s.sx < cx)
  let right = spots.filter((s) => s.sx >= cx)
  const perSide = Math.max(1, Math.ceil(spots.length / 2))
  // Balance the columns so neither overflows.
  while (left.length > perSide + 1) right.push(left.pop()!)
  while (right.length > perSide + 1) left.push(right.pop()!)
  left = left.sort((a, b) => a.sy - b.sy)
  right = right.sort((a, b) => a.sy - b.sy)

  const top = 92
  const bottom = H - 96
  const place = (col: Spot[], x: number, inner: number) => {
    const n = col.length
    if (n === 0) return
    const step = Math.min(PANEL + CAPTION + 18, (bottom - top) / n)
    const block = step * n
    const y0 = top + Math.max(0, (bottom - top - block) / 2)
    col.forEach((s, k) => {
      const panel = c.panels[s.i]!
      const y = y0 + k * step
      const scale = Math.min(1, (step - 10) / (PANEL + CAPTION))
      panel.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
      panel.style.transformOrigin = inner > x ? 'left top' : 'right top'
      panel.classList.toggle('is-back', !s.front)
      const line = c.lines[s.i]!
      const ly = y + (PANEL * scale) / 2
      const lx = inner > x ? x + PANEL * scale : x + PANEL - PANEL * scale
      line.setAttribute('x1', String(inner > x ? lx : x + PANEL - PANEL * scale))
      line.setAttribute('y1', String(ly))
      line.setAttribute('x2', String(s.sx))
      line.setAttribute('y2', String(s.sy))
      line.classList.toggle('is-back', !s.front)
      const ring = c.rings[s.i]!
      ring.setAttribute('cx', String(s.sx))
      ring.setAttribute('cy', String(s.sy))
      ring.classList.toggle('is-back', !s.front)
    })
  }
  place(left, 24, W)
  place(right, Math.max(24, rightLimit - 24 - PANEL), 0)
}

export function disposeMappingCallouts(c: MappingCallouts | null | undefined) {
  c?.root.remove()
}
