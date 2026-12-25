import * as THREE from 'three/webgpu'
import { attribute, instanceColor, vec3 } from './tsl'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { buildFormations, flow, FLOW, rand } from './formations'

export type Tone = 'light' | 'dark' | 'ember'
export const TONES: Tone[] = ['light', 'light', 'light', 'dark', 'light', 'ember', 'light', 'dark']
const BG = ['#f5f5f7', '#ffffff', '#ffffff', '#000000', '#f5f5f7', '#ff5a1f', '#ffffff', '#000000'].map((c) => {
  const n = parseInt(c.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
})

type Pose = { x: number; y: number; s: number; rx: number; ry: number }
// Where the object sits for each chapter, wide screens then phones.
const WIDE: Pose[] = [
  { x: 0, y: -1.2, s: 0.66, rx: 0.42, ry: -0.78 },
  { x: 2.5, y: 0, s: 0.74, rx: 0.36, ry: -0.6 },
  { x: 2.05, y: 0, s: 0.8, rx: 0.42, ry: -0.62 },
  { x: -2.15, y: 0, s: 0.92, rx: 0.2, ry: 0.4 },
  { x: 2.35, y: -0.1, s: 0.66, rx: 0.6, ry: -0.5 },
  { x: -2.1, y: 0, s: 0.86, rx: 0.1, ry: 0.35 },
  { x: 2.1, y: -0.05, s: 0.84, rx: 0.5, ry: -0.72 },
  { x: -2.3, y: 0.05, s: 0.8, rx: 0.12, ry: 0.5 },
]
const TALL: Pose[] = [
  { x: 0, y: -1.36, s: 0.44, rx: 0.46, ry: -0.78 },
  { x: 0, y: 1.35, s: 0.34, rx: 0.36, ry: -0.6 },
  { x: 0, y: 1.05, s: 0.42, rx: 0.42, ry: -0.62 },
  { x: 0, y: 1.05, s: 0.48, rx: 0.2, ry: 0.4 },
  { x: 0, y: 1.0, s: 0.4, rx: 0.6, ry: -0.5 },
  { x: 0, y: 1.1, s: 0.43, rx: 0.1, ry: 0.35 },
  { x: 0, y: 1.05, s: 0.43, rx: 0.5, ry: -0.72 },
  { x: 0, y: 1.6, s: 0.27, rx: 0.12, ry: 0.5 },
]
const LAMP = [0, 2, 12, 20, 0, 0, 0, 0]
const FLOOR = [-2.35, -2.9, -2.9, -2.9, -1.35, -2.9, -2.4, -2.5]

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = (x: number) => x * x * (3 - 2 * x)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

export type Engine = { dispose(): void }

export async function createEngine(
  canvas: HTMLCanvasElement,
  backdrop: HTMLElement,
  onActive: (i: number, settled: boolean) => void,
  reduced: boolean,
): Promise<Engine> {
  const phone = Math.min(innerWidth, innerHeight) < 600
  const n = phone ? 8 : 12
  const N = n ** 3
  const forms = buildFormations(n)

  const renderer = new THREE.WebGPURenderer({
    canvas, antialias: true, alpha: true,
    forceWebGL: new URLSearchParams(location.search).has('webgl'),
  })
  await renderer.init()
  let dpr = Math.min(devicePixelRatio, phone ? 1.75 : 2)
  renderer.setPixelRatio(dpr)
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = THREE.NoToneMapping // keeps the orange saturated
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60)
  camera.position.set(0, 0, 11)

  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
  scene.environmentIntensity = 0.85

  const sun = new THREE.DirectionalLight('#ffffff', 2.1)
  sun.position.set(-4, 7, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 22 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.02
  sun.shadow.radius = 9
  scene.add(sun, sun.target)
  const rim = new THREE.DirectionalLight('#cfe0ff', 1.1)
  rim.position.set(6, 2, -5)
  scene.add(rim)

  const fill = new THREE.DirectionalLight('#ffffff', 1.5)
  fill.position.set(5, 1.5, 9)
  scene.add(fill)

  const group = new THREE.Group()
  scene.add(group)
  const lamp = new THREE.PointLight('#ff2600', 0, 7, 1.8)
  group.add(lamp)

  const geo = new RoundedBoxGeometry(1, 1, 1, phone ? 2 : 3, 0.09)
  const glowAttr = new THREE.InstancedBufferAttribute(new Float32Array(N), 1).setUsage(THREE.DynamicDrawUsage)
  const tintAttr = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('glow', glowAttr)
  geo.setAttribute('tint', tintAttr)
  const mat = new THREE.MeshPhysicalNodeMaterial({ metalness: 0.82, roughness: 0.34, clearcoat: 0.2, clearcoatRoughness: 0.3 })
  const tint = instanceColor()
  mat.colorNode = tint
  mat.emissiveNode = tint.mul(attribute('glow', 'float')) as unknown as ReturnType<typeof vec3>
  const mesh = new THREE.InstancedMesh(geo, mat, N)
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  mesh.frustumCulled = false
  mesh.castShadow = mesh.receiveShadow = true
  group.add(mesh)

  // Incoming attacks for the security chapter.
  const A = phone ? 26 : 48
  const darts = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 1, 0.2), new THREE.MeshBasicNodeMaterial({ color: '#8fc7ff' }), A)
  darts.frustumCulled = false
  darts.visible = false
  group.add(darts)

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowNodeMaterial({ color: '#000000', opacity: 0.12, transparent: true }))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  // ---- scroll -> formation -------------------------------------------------
  let stops: { a: number; b: number }[] = []
  let covers: { top: number; bottom: number }[] = []
  let wide = 1
  const measure = () => {
    const w = innerWidth, h = canvas.clientHeight || innerHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    wide = clamp((w / h - 0.8) / 0.55)
    const box = (el: Element) => {
      const r = el.getBoundingClientRect()
      return { top: r.top + scrollY, bottom: r.bottom + scrollY }
    }
    stops = [...document.querySelectorAll('[data-form]')].map((el) => {
      const r = box(el)
      return { a: r.top, b: Math.max(r.top, r.bottom - innerHeight) }
    })
    covers = [...document.querySelectorAll('[data-cover]')].map(box)
  }
  const observer = new ResizeObserver(measure)
  observer.observe(document.body)
  addEventListener('resize', measure)
  measure()

  let turnBy = 0
  const target = () => {
    const y = scrollY
    let f = 0
    turnBy = 0
    for (let i = 0; i < stops.length; i++) {
      const s = stops[i]
      if (y >= s.a) {
        f = i
        turnBy = s.b > s.a ? clamp((y - s.a) / (s.b - s.a)) : 0
      } else if (i > 0) {
        const from = Math.max(stops[i - 1].b, s.a - innerHeight)
        if (y > from) f = i - 1 + clamp((y - from) / (s.a - from))
        break
      }
    }
    return f
  }

  // ---- pointer -------------------------------------------------------------
  const ptr = new THREE.Vector2(9, 9), ptrNow = new THREE.Vector2(0, 0)
  let force = 0, moved = -9
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
    moved = performance.now() / 1000
  }
  addEventListener('pointermove', onMove, { passive: true })
  const ray = new THREE.Raycaster()
  const ro = new THREE.Vector3(), rd = new THREE.Vector3(), inv = new THREE.Matrix4()

  // ---- per frame -----------------------------------------------------------
  const delay = Float32Array.from({ length: N }, (_, i) => rand(i, 11))
  const arc = Float32Array.from({ length: N * 3 }, (_, i) => rand(i, 12) - 0.5)
  const M = new THREE.Matrix4(), p = new THREE.Vector3(), s = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 0, 1), dir = new THREE.Vector3()

  let f = target(), active = -1, settled = false, last = performance.now(), intro = reduced ? 1 : 0, spin = 0
  let slow = 0, frames = 0, covered = false

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    const raw = now - last
    last = now
    const time = now / 1000

    const want = target()
    f = reduced ? Math.round(want) : f + (want - f) * (1 - Math.exp(-dt * 7))
    if (Math.abs(want - f) < 0.0004) f = want
    const near = Math.round(f)
    // Copy only appears once the blocks have mostly landed.
    const landed = Math.abs(f - near) < 0.26
    if (near !== active || landed !== settled) onActive((active = near), (settled = landed))

    // Nothing to draw while an opaque section fills the screen.
    const y0 = scrollY, y1 = y0 + innerHeight
    const hide = covers.some((c) => c.top <= y0 && c.bottom >= y1)
    if (hide) { covered = true; return }
    if (covered) { covered = false; f = want }

    const i0 = Math.min(forms.length - 1, Math.floor(f)), i1 = Math.min(forms.length - 1, i0 + 1)
    const k = f - i0, K = smooth(k)
    if (!reduced || time < 1) intro = Math.min(1, intro + dt / 2.1)

    const c0 = BG[i0], c1 = BG[i1], kb = smooth(clamp((k - 0.36) / 0.28))
    backdrop.style.backgroundColor = `rgb(${c0.map((c, j) => Math.round(mix(c, c1[j], kb))).join(' ')})`

    if (i0 === FLOW || i1 === FLOW) flow(forms[FLOW], reduced ? 0 : time)

    // Pose
    const pose = (i: number, key: keyof Pose) => mix(TALL[i][key], WIDE[i][key], wide)
    const P = (key: keyof Pose) => mix(pose(i0, key), pose(i1, key), K)
    ptrNow.lerp(ptr.x > 5 ? new THREE.Vector2() : ptr, 1 - Math.exp(-dt * 4))
    spin += (turnBy - spin) * (1 - Math.exp(-dt * 6))
    const drift = reduced ? 0 : Math.sin(time * 0.35) * 0.09
    const fit = mix(1, clamp(camera.aspect / 1.6, 0.78, 1), wide) // squarer screens get a smaller object
    const scale = P('s') * fit
    group.position.set(P('x') * fit, P('y') + (reduced ? 0 : Math.sin(time * 0.7) * 0.03), 0)
    group.rotation.set(P('rx') - ptrNow.y * 0.07, P('ry') + drift + ptrNow.x * 0.14 + spin * 0.55 + Math.sin(k * Math.PI) * 0.5, 0)
    group.scale.setScalar(scale)
    group.updateMatrixWorld()
    ground.position.y = group.position.y + mix(FLOOR[i0], FLOOR[i1], K) * scale
    sun.target.position.copy(group.position)
    sun.position.set(group.position.x - 4, group.position.y + 7, 6)
    lamp.intensity = mix(LAMP[i0], LAMP[i1], K) * scale * scale * (0.9 + Math.sin(time * 1.8) * 0.1)

    // Pointer ray in object space: nearby blocks lean out of its way.
    force += ((time - moved < 1.2 && !reduced ? 1 : 0) - force) * (1 - Math.exp(-dt * 5))
    camera.updateMatrixWorld()
    ray.setFromCamera(ptr.x > 5 ? ptrNow : ptr, camera)
    inv.copy(group.matrixWorld).invert()
    ro.copy(ray.ray.origin).applyMatrix4(inv)
    rd.copy(ray.ray.direction).transformDirection(inv)

    const F = forms[i0], G = forms[i1], mats = mesh.instanceMatrix.array as Float32Array, tints = tintAttr.array as Float32Array, glows = glowAttr.array as Float32Array
    const SPREAD = 0.75
    for (let i = 0; i < N; i++) {
      const j = i * 3, h = i * 4
      const t = k === 0 ? 0 : clamp(k * (1 + SPREAD) - delay[i] * SPREAD)
      const E = smooth(t), air = Math.sin(E * Math.PI)
      p.set(mix(F.pos[j], G.pos[j], E), mix(F.pos[j + 1], G.pos[j + 1], E), mix(F.pos[j + 2], G.pos[j + 2], E))
      s.set(mix(F.scl[j], G.scl[j], E), mix(F.scl[j + 1], G.scl[j + 1], E), mix(F.scl[j + 2], G.scl[j + 2], E))
      qa.fromArray(F.quat, h)
      if (E > 0) qa.slerp(qb.fromArray(G.quat, h), E)
      if (air > 0) {
        p.x += arc[j] * air * 1.5
        p.y += arc[j + 1] * air * 1.5
        p.z += arc[j + 2] * air * 1.5
      }
      // Slow breathing on the assembled shapes
      if (!reduced) {
        const w = 1 + Math.sin(time * 1.1 + p.x * 1.3 + p.y * 1.7) * 0.006
        p.multiplyScalar(w)
      }
      if (force > 0.01) {
        const ax = p.x - ro.x, ay = p.y - ro.y, az = p.z - ro.z
        const along = ax * rd.x + ay * rd.y + az * rd.z
        const nx = ax - rd.x * along, ny = ay - rd.y * along, nz = az - rd.z * along
        const d2 = nx * nx + ny * ny + nz * nz
        if (d2 < 0.8) {
          const g = (1 - d2 / 0.8) ** 2 * 0.2 * force / Math.sqrt(d2 + 0.02)
          p.x += nx * g - rd.x * g * 0.35
          p.y += ny * g - rd.y * g * 0.35
          p.z += nz * g - rd.z * g * 0.35
        }
      }
      if (intro < 1) {
        const a = 1 - (1 - clamp(intro * 1.7 - delay[i] * 0.7)) ** 4
        p.multiplyScalar(1 + (1 - a) * 1.8)
        p.y += (1 - a) * 1.2
        s.multiplyScalar(a)
      }
      M.compose(p, qa, s).toArray(mats, i * 16)
      tints[j] = mix(F.col[j], G.col[j], E)
      tints[j + 1] = mix(F.col[j + 1], G.col[j + 1], E)
      tints[j + 2] = mix(F.col[j + 2], G.col[j + 2], E)
      glows[i] = mix(F.glow[i], G.glow[i], E)
    }
    mesh.instanceMatrix.needsUpdate = tintAttr.needsUpdate = glowAttr.needsUpdate = true

    const siege = reduced ? 0 : clamp(1 - Math.abs(f - 3) * 2.2)
    darts.visible = siege > 0
    if (siege > 0) {
      for (let i = 0; i < A; i++) {
        const cyc = time * (0.28 + rand(i, 20) * 0.22) + rand(i, 21)
        const lap = Math.floor(cyc), t = cyc - lap
        const h = rand(i + lap * 37, 22) * 2 - 1, a = rand(i + lap * 37, 23) * Math.PI * 2, r = Math.sqrt(1 - h * h)
        dir.set(r * Math.cos(a), h, r * Math.sin(a))
        // Keep the streaks out of the copy: right on wide screens, below on phones.
        if (wide > 0.5 && dir.x > 0.2) dir.x = -dir.x
        if (wide <= 0.5) dir.y = Math.abs(dir.y)
        const hit = t > 0.7, u = hit ? (t - 0.7) / 0.3 : t / 0.7
        const dist = hit ? 2.12 + u * 0.7 : mix(5.6, 2.12, u * u)
        const w = 0.02 * siege * (hit ? 1 - u : clamp(u * 4))
        p.copy(dir).multiplyScalar(dist)
        if (hit) p.addScaledVector(T1.set(-dir.z, 0.3, dir.x), u * 0.9)
        qa.setFromUnitVectors(up, dir)
        darts.setMatrixAt(i, M.compose(p, qa, s.set(w, w, hit ? w * 2 : w * 16)))
      }
      darts.instanceMatrix.needsUpdate = true
    }

    renderer.render(scene, camera)

    // Drop resolution if the machine cannot keep up.
    if (raw < 200 && ++frames > 60) {
      slow = slow * 0.95 + raw * 0.05
      if (slow > 26 && dpr > 1) {
        dpr = Math.max(1, dpr - 0.25)
        renderer.setPixelRatio(dpr)
        measure()
        slow = 16
        frames = 0
      }
    }
  }
  const T1 = new THREE.Vector3()
  renderer.setAnimationLoop(frame)

  return {
    dispose() {
      renderer.setAnimationLoop(null)
      observer.disconnect()
      removeEventListener('resize', measure)
      removeEventListener('pointermove', onMove)
      geo.dispose()
      mat.dispose()
      renderer.dispose()
    },
  }
}
