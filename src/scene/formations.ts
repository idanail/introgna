import * as THREE from 'three/webgpu'

/** One arrangement of all N blocks: position, scale, rotation, colour, glow. */
export type Formation = {
  pos: Float32Array
  scl: Float32Array
  quat: Float32Array
  col: Float32Array
  glow: Float32Array
}

const lin = (hex: string) => new THREE.Color(hex)
const TITANIUM = lin('#b9b6b0')
const SILVER = lin('#dcdcdc')
const STEEL = lin('#8d8f95')
const GRAPHITE = lin('#2b2c30')
const EMBER = lin('#ff3c00')

const SIDE = 3 // world size of the assembled cube
/** Half-width, in blocks, of the glowing core. */
const coreOf = (n: number) => (n >= 12 ? 3 : 2)

const empty = (n: number): Formation => ({
  pos: new Float32Array(n * 3),
  scl: new Float32Array(n * 3),
  quat: new Float32Array(n * 4).map((_, i) => (i % 4 === 3 ? 1 : 0)),
  col: new Float32Array(n * 3).fill(0.6),
  glow: new Float32Array(n),
})

const v = new THREE.Vector3()
const q = new THREE.Quaternion()
const e = new THREE.Euler()
const m = new THREE.Matrix4()
const Z = new THREE.Vector3(0, 0, 1)

function put(f: Formation, i: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, c: THREE.Color, glow = 0) {
  f.pos.set([x, y, z], i * 3)
  f.scl.set([sx, sy, sz], i * 3)
  f.col.set([c.r, c.g, c.b], i * 3)
  f.glow[i] = glow
}
const turn = (f: Formation, i: number, r: THREE.Quaternion) => f.quat.set([r.x, r.y, r.z, r.w], i * 4)

/** Deterministic pseudo-random, so every visit looks the same. */
export const rand = (i: number, salt = 0) => {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return s - Math.floor(s)
}

function eachCell(n: number, fn: (i: number, x: number, y: number, z: number) => void) {
  const c = (n - 1) / 2
  let i = 0
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) fn(i++, x - c, y - c, z - c)
}

/** The business today: a solid cube, one corner breaking open. */
function cube(n: number): Formation {
  const f = empty(n ** 3)
  const cell = SIDE / n
  const max = (n - 1) / 2
  eachCell(n, (i, x, y, z) => {
    const u = (x + y + z) / max // 3 at the near top corner
    const over = Math.max(0, u - 1.62)
    const push = over ** 1.35 * 0.62
    const wob = over > 0 ? 0.35 + rand(i) * 0.9 : 0
    put(
      f, i,
      x * cell + push * wob + (rand(i, 1) - 0.5) * over * 0.35,
      y * cell + push * wob * 1.15 + (rand(i, 2) - 0.5) * over * 0.35,
      z * cell + push * wob + (rand(i, 3) - 0.5) * over * 0.35,
      cell * 0.95, cell * 0.95, cell * 0.95,
      u > 1.36 && u <= 1.62 ? EMBER : rand(i, 4) > 0.95 ? STEEL : TITANIUM,
      u > 1.36 && u <= 1.62 ? 0.8 : 0,
    )
    if (over > 0) {
      e.set((rand(i, 5) - 0.5) * over * 1.6, (rand(i, 6) - 0.5) * over * 1.6, (rand(i, 7) - 0.5) * over * 1.6)
      turn(f, i, q.setFromEuler(e))
    }
  })
  return f
}

/** Taken apart: the same cube, separated floor by floor. */
function slices(n: number): Formation {
  const f = empty(n ** 3)
  const cell = SIDE / n
  const c = (n - 1) / 2
  eachCell(n, (i, x, y, z) => {
    const a = (y / c) * 0.62
    const cos = Math.cos(a), sin = Math.sin(a)
    const inner = Math.max(Math.abs(x), Math.abs(z)) < n * 0.22
    put(f, i, (x * cos + z * sin) * cell, y * cell * 1.42, (-x * sin + z * cos) * cell, cell * 0.93, cell * 0.62, cell * 0.93, inner ? EMBER : TITANIUM, inner ? 0.35 : 0)
    turn(f, i, q.setFromAxisAngle(v.set(0, 1, 0), a))
  })
  return f
}

/** AI: everything opens around a glowing core. */
function core(n: number): Formation {
  const f = empty(n ** 3)
  const cell = SIDE / n
  eachCell(n, (i, x, y, z) => {
    const d = Math.max(Math.abs(x), Math.abs(y), Math.abs(z))
    if (d < coreOf(n)) return put(f, i, x * cell * 0.98, y * cell * 0.98, z * cell * 0.98, cell * 0.94, cell * 0.94, cell * 0.94, EMBER, 0.45)
    // Beyond the core the blocks thin out into a sphere and vanish at its edge.
    const r = Math.hypot(x, y, z) / (n / 2)
    const k = 1.12 + r * 0.42
    const z1 = cell * Math.max(0, 0.86 - Math.max(0, r - 0.5) * 1.15)
    put(f, i, x * cell * k, y * cell * k, z * cell * k, z1, z1, z1, rand(i) > 0.93 ? GRAPHITE : SILVER)
  })
  return f
}

/** Security: the core, sealed inside a shell of plates. */
function shield(n: number): Formation {
  const N = n ** 3
  const f = empty(N)
  const cell = SIDE / n
  const R = 2.02
  let k = 0
  const plates = N - (2 * coreOf(n)) ** 3
  const side = Math.sqrt((4 * Math.PI * R * R) / plates) * 0.74
  eachCell(n, (i, x, y, z) => {
    if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) < coreOf(n)) {
      return put(f, i, x * cell, y * cell, z * cell, cell * 0.94, cell * 0.94, cell * 0.94, EMBER, 0.6)
    }
    const h = 1 - (2 * (k + 0.5)) / plates
    const r = Math.sqrt(1 - h * h)
    const a = k * Math.PI * (3 - Math.sqrt(5))
    v.set(r * Math.cos(a), h, r * Math.sin(a))
    put(f, i, v.x * R, v.y * R, v.z * R, side, side, 0.07, k % 7 === 0 ? STEEL : TITANIUM)
    turn(f, i, q.setFromUnitVectors(Z, v))
    k++
  })
  return f
}

/** Consulting: a landscape with one clear route to the top. */
function terrain(n: number): Formation {
  const N = n ** 3
  const f = empty(N)
  const g = Math.floor(Math.sqrt(N))
  const size = 5.4
  const cell = size / g
  for (let i = 0; i < N; i++) {
    if (i >= g * g) { put(f, i, 0, -0.6, 0, 0, 0, 0, SILVER); continue }
    const u = (i % g) / (g - 1), w = Math.floor(i / g) / (g - 1) // 0..1, w grows towards the viewer
    const peak = Math.exp(-((u - 0.74) ** 2 + (w - 0.22) ** 2) * 9) * 2.1
    const hill = Math.exp(-((u - 0.2) ** 2 + (w - 0.3) ** 2) * 16) * 1.0
    const h = 0.16 + peak + hill + Math.abs(Math.sin(u * 9) * Math.cos(w * 8)) * 0.16
    const t = 1 - w
    const route = 0.16 + t * 0.74 + Math.sin(t * 7.2) * 0.13 * (1 - t)
    const on = w > 0.2 && Math.abs(u - route) < 0.6 / g + 0.012
    put(f, i, (u - 0.5) * size, h / 2 - 1.1 + (on ? 0.05 : 0), (w - 0.5) * size, cell * 0.9, h + (on ? 0.1 : 0), cell * 0.9, on ? EMBER : h > 1.5 ? SILVER : TITANIUM, on ? 0.45 : 0)
  }
  return f
}

const N1 = new THREE.Vector3(), T = new THREE.Vector3(), B = new THREE.Vector3(), P = new THREE.Vector3(), P2 = new THREE.Vector3()
const trackPoint = (a: number, out: THREE.Vector3) =>
  out.set(Math.sin(a) + 1.9 * Math.sin(2 * a), Math.cos(a) - 1.9 * Math.cos(2 * a), -Math.sin(3 * a)).multiplyScalar(0.72)

/** Automation: blocks travel around a knot that never stops. Rewritten every frame. */
export function flow(f: Formation, time: number) {
  const N = f.glow.length
  const lanes = 5
  const rows = Math.floor(N / lanes)
  for (let r = 0; r < rows; r++) {
    const a = ((r / rows) * Math.PI * 2 + time * 0.16) % (Math.PI * 2)
    trackPoint(a, P)
    trackPoint(a + 0.01, P2)
    T.subVectors(P2, P).normalize()
    N1.copy(P).normalize()
    B.crossVectors(T, N1).normalize()
    N1.crossVectors(B, T)
    q.setFromRotationMatrix(m.makeBasis(T, N1, B))
    const len = 0.105 * (200 / rows)
    for (let l = 0; l < lanes; l++) {
      const i = r * lanes + l
      const off = (l - (lanes - 1) / 2) * 0.17
      const dark = (r + l * 3) % 11 < 2
      const lift = dark ? 0.05 : 0
      put(f, i, P.x + B.x * off + N1.x * lift, P.y + B.y * off + N1.y * lift, P.z + B.z * off + N1.z * lift, len, 0.11, 0.15, dark ? GRAPHITE : SILVER)
      turn(f, i, q)
    }
  }
  for (let i = rows * lanes; i < N; i++) put(f, i, 0, 0, 0, 0, 0, 0, SILVER)
  return f
}

/** Full stack: clean layers, with the AI layer in the middle. */
function stack(n: number): Formation {
  const N = n ** 3
  const f = empty(N)
  const layers = 5
  const g = Math.floor(Math.sqrt(N / layers))
  const cell = 3.1 / g
  const tone = [GRAPHITE, TITANIUM, EMBER, SILVER, SILVER]
  for (let i = 0; i < N; i++) {
    const l = Math.floor(i / (g * g))
    if (l >= layers) { put(f, i, 0, 0, 0, 0, 0, 0, SILVER); continue }
    const k = i % (g * g)
    const x = (k % g) - (g - 1) / 2, z = Math.floor(k / g) - (g - 1) / 2
    const edge = Math.max(Math.abs(x), Math.abs(z)) > g / 2 - 1
    const h = l === 4 ? (rand(i, 9) > 0.8 ? 0.3 : 0.12) : 0.14
    put(f, i, x * cell, (l - 2) * 0.74 + h / 2, z * cell, cell * 0.93, h, cell * 0.93, l === 4 && edge ? TITANIUM : tone[l], l === 2 ? 0.45 : 0)
  }
  return f
}

/** Finale: rebuilt as the Introgna mark. */
function monogram(n: number): Formation {
  const N = n ** 3
  const f = empty(N)
    const [w, bar, d, stem] = N >= 1728 ? [16, 5, 7, 6] : [10, 3, 5, 4]
  const rows = Math.floor((N - 2 * w * bar * d) / (stem * d))
  const H = rows + bar * 2
  const cell = 3.7 / H
  let i = 0
  const add = (x: number, y: number, z: number, c: THREE.Color, g: number) =>
    put(f, i++, x * cell, (y - (H - 1) / 2) * cell, (z - (d - 1) / 2) * cell, cell * 0.95, cell * 0.95, cell * 0.95, c, g)
  for (let y = 0; y < H; y++) {
    const isBar = y < bar || y >= H - bar
    const width = isBar ? w : stem
    for (let x = 0; x < width; x++) for (let z = 0; z < d; z++) add(x - (width - 1) / 2, y, z, isBar ? TITANIUM : EMBER, isBar ? 0 : 0.5)
  }
  for (; i < N; ) put(f, i++, 0, 0, 0, 0, 0, 0, SILVER)
  return f
}

export const FLOW = 5
export function buildFormations(n: number): Formation[] {
  return [cube(n), slices(n), core(n), shield(n), terrain(n), flow(empty(n ** 3), 0), stack(n), monogram(n)]
}
