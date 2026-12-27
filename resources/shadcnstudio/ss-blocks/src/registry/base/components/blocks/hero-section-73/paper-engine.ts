import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  ClampToEdgeWrapping,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer
} from 'three'
import { cubicBezier } from 'motion/react'

import { PAPER_3D, STAGE, TIMING } from '@/components/shadcn-studio/blocks/hero-section-73/data'
import type { ReceiptType } from '@/components/shadcn-studio/blocks/hero-section-73/data'
import { TEXTURE, drawReceipt } from '@/components/shadcn-studio/blocks/hero-section-73/paper-texture'

// Integrated once into a table, so any point can be found by its arc length `s` from the slot. Units are design px:
// origin at the slot, y up, z toward the camera
type CurveType = {
  hang: number
  length: number
  lean: number
  ys: Float32Array
  zs: Float32Array
  angles: Float32Array
}

// One point of the path: position, tangent (down the paper) and the front normal (the printed side's facing)
type CurvePointType = {
  y: number
  z: number
  ty: number
  tz: number
  ny: number
  nz: number
}

// Table resolution, in design px of arc length
const STEP = 2

const toRadians = (degrees: number) => (degrees * Math.PI) / 180

// The bend's angle profile: zero curvature at both ends, steepest in the middle
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)

/**
 * `bendY` is where the bend starts (negative: below the slot), `bendLength` how much paper it takes to turn, `endDeg`
 * the paper's final angle from straight down (90 runs flat toward you) and `runLength` how far it carries on after
 */
const makeCurve = (
  bendY: number,
  leanDeg: number,
  bendLength: number,
  endDeg: number,
  runLength: number
): CurveType => {
  const lean = toRadians(leanDeg)
  const end = toRadians(endDeg)
  const hang = -bendY / Math.cos(lean)
  const length = hang + bendLength + runLength
  const count = Math.ceil(length / STEP) + 2
  const ys = new Float32Array(count)
  const zs = new Float32Array(count)
  const angles = new Float32Array(count)
  let y = 0
  let z = 0

  for (let index = 0; index < count; index++) {
    const s = index * STEP
    const angle = s <= hang ? lean : lean + (end - lean) * ease(Math.min(1, (s - hang) / bendLength))

    ys[index] = y
    zs[index] = z
    angles[index] = angle
    y -= Math.cos(angle) * STEP
    z += Math.sin(angle) * STEP
  }

  return { hang, length, lean, ys, zs, angles }
}

const createCurvePoint = (): CurvePointType => ({ y: 0, z: 0, ty: -1, tz: 0, ny: 0, nz: 1 })

// Writes the point at arc length `s` into `out` (no allocation: it runs for every vertex, every frame)
const sampleCurve = (curve: CurveType, s: number, out: CurvePointType) => {
  let angle: number

  if (s <= 0) {
    angle = curve.lean
    out.y = -Math.cos(angle) * s
    out.z = Math.sin(angle) * s
  } else {
    const last = curve.ys.length - 1
    const position = s / STEP
    const index = Math.min(Math.floor(position), last - 1)
    const t = Math.min(position - index, position >= last ? position - index : 1)

    angle = curve.angles[index] + (curve.angles[index + 1] - curve.angles[index]) * Math.min(t, 1)
    out.y = curve.ys[index] + (curve.ys[index + 1] - curve.ys[index]) * t
    out.z = curve.zs[index] + (curve.zs[index + 1] - curve.zs[index]) * t
  }

  out.ty = -Math.cos(angle)
  out.tz = Math.sin(angle)
  out.ny = Math.sin(angle)
  out.nz = Math.cos(angle)
}

export type EngineHooksType = {
  onCut: () => void
  onGlowOff: () => void
  onJobDone: (id: number) => void
}

export type PrintRequestType = {
  id: number
  duration: number
}

type SheetType = {
  mesh: Mesh
  material: ShaderMaterial
  geometry: BufferGeometry
  positions: Float32Array
  arcs: Float32Array
  canvas: HTMLCanvasElement
  texture: CanvasTexture

  // Paper fed out of the slot so far; the whole sheet once printed
  fed: number

  // Paper pushed out past that: a download's nudge before the cut
  extra: number

  // A cut sheet only: when it was cut, paper wound into the roll, how far it has fallen and drifted sideways
  cutAt: number
  rolled: number
  drift: number
  drop: number
}

// Mesh resolution: columns across the paper and rows down it, every `ROW_STEP` design px
const COLUMNS = 16
const ROW_STEP = 4
const ROWS = 820

// How far the paper runs on past the bend, so its end is always out of frame
const RUN_LENGTH = 1400

// The roll: core radius, growth per turn, and how much faster one end winds than the other (a slightly skewed roll)
const ROLL_CORE = 9
const ROLL_GROWTH = 3.4 / (Math.PI * 2)
const ROLL_SKEW = 0.14

// Light mostly from the front, a little above and left: paper turning toward you turns away from it and shades
const LIGHT = new Vector3(-0.35, 0.5, 0.79).normalize()

const FEED_EASE = cubicBezier(0.3, 0.05, 0.28, 1)
const INTRO_EASE = cubicBezier(0.33, 0, 0.12, 1)
const NUDGE_EASE = cubicBezier(0.45, 0, 0.2, 1)
const SWEEP_EASE = cubicBezier(0.25, 0.1, 0.25, 1)

// The reprint sweep's resting value: past the end of any sheet, so all the ink shows
const SWEEP_OFF = 1e5

// The cut sheet: the curl winds quickly at first and slows while gravity takes the sheet down out of frame
const ROLL_EASE = cubicBezier(0.25, 0.6, 0.35, 1)

// How far the falling sheet drifts sideways per design px it falls, and how far it sits in front of the new strip
const FALL_DRIFT = 0.05
const FALL_LIFT = 2.5

// The wake's rings: how many can move at once, how fast they spread and how long they last
const WAKE_RINGS = 6
const WAKE_SPEED = 240
const WAKE_LIFE = 1.4

// Spring tuning for the swing, the twist and the lift toward the cursor
const SWAY = { stiffness: (Math.PI * 2 * 0.55) ** 2, damping: 2 * 0.09 * Math.PI * 2 * 0.55 }
const TWIST = { stiffness: (Math.PI * 2 * 0.85) ** 2, damping: 2 * 0.12 * Math.PI * 2 * 0.85 }
const LIFT = { stiffness: (Math.PI * 2 * 1.6) ** 2, damping: 2 * 0.38 * Math.PI * 2 * 1.6 }

const VERTEX_SHADER = /* glsl */ `
  attribute float aArc;
  varying vec2 vUv;
  varying float vArc;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vUv = uv;
    vArc = aArc;
    vNormal = normal;
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uLight;
  uniform vec3 uCamera;
  uniform float uLength;
  uniform float uTextureLength;
  uniform float uHang;
  uniform vec2 uPointer;
  uniform float uSheen;
  uniform float uInk;
  uniform float uSweep;
  varying vec2 vUv;
  varying float vArc;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    float q = vUv.y * uTextureLength;
    float tooth = 2.6 * (1.0 - abs(fract(vUv.x * 39.6) * 2.0 - 1.0));

    if (vArc < 0.0 || q < tooth || q > uLength - tooth) discard;

    bool front = gl_FrontFacing;
    vec3 n = normalize(vNormal) * (front ? 1.0 : -1.0);
    vec3 view = normalize(uCamera - vPosition);
    float diffuse = max(dot(n, uLight), 0.0);
    float gloss = pow(max(dot(reflect(-uLight, n), view), 0.0), 20.0);
    float blur = clamp((vPosition.z - 150.0) / 120.0, 0.0, 3.5);
    vec4 ink = texture2D(uMap, front ? vUv : vec2(1.0 - vUv.x, vUv.y), blur - 0.35);
    float develop = smoothstep(0.0, 52.0, vArc);
    float reprint = uInk * (1.0 - smoothstep(uSweep - 70.0, uSweep, vArc));
    vec3 paper = vec3(0.97, 0.962, 0.938);
    vec3 color = mix(paper, ink.rgb, ink.a * mix(0.08, 1.0, develop) * reprint * (front ? 1.0 : 0.07));

    if (!front) color *= vec3(0.9, 0.895, 0.87);

    float across = abs(vUv.x - 0.5) * 2.0;
    float pixel = fwidth(vUv.x) * 2.0;
    float hanging = 1.0 - smoothstep(uHang - 90.0, uHang + 20.0, vArc);
    float guide = step(abs(across - 0.934), pixel * 0.7 + 0.0012) * step(mod(q, 6.0), 1.4) * hanging;
    float turned = smoothstep(80.0, 520.0, vPosition.z);

    color *= 1.0 - 0.09 * smoothstep(0.8, 1.0, across) - 0.14 * turned * smoothstep(0.3, 1.0, across);
    color *= 1.0 - 0.38 * smoothstep(1.0 - 2.4 * pixel, 1.0, across);
    color *= 1.0 - 0.22 * guide;

    float slot = 1.0 - 0.62 * exp(-vArc / 13.0) - 0.15 * exp(-vArc / 70.0);
    vec3 lit = color * (0.62 + 0.43 * diffuse) * slot;
    vec2 toPointer = (vPosition.xy - uPointer) / vec2(130.0, 150.0);

    lit += vec3(0.62, 0.86, 0.3) * 0.11 * exp(-vArc / 20.0) + gloss * 0.05;
    lit += vec3(1.0, 1.0, 0.97) * uSheen * exp(-dot(toPointer, toPointer)) * (front ? 1.0 : 0.0);

    float head = (uSweep - vArc) / 9.0;

    lit += vec3(0.62, 0.86, 0.3) * 0.16 * exp(-head * head) * step(uSweep, 9000.0) * (front ? 1.0 : 0.0);
    gl_FragColor = vec4(lit, 1.0);
  }
`

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

// Plain three.js, no React. It draws only while something moves
export const createPaperEngine = (container: HTMLElement, initialHooks: EngineHooksType) => {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 2, 8000)
  const point = createCurvePoint()
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const pointer = new Vector2(0, -400)

  let hooks = initialHooks
  let curve: CurveType = makeCurve(-560, PAPER_3D.leanDeg, PAPER_3D.bendLength, PAPER_3D.endDeg, RUN_LENGTH)
  let sheetLength = curve.length
  let scale = 1
  let rect: DOMRect | null = null
  let frame = 0
  let isActive = false
  let isIntroPending = false
  let isDisposed = false
  let last = 0
  let receipt: ReceiptType | null = null

  let feed: {
    start: number
    duration: number
    from?: number
    ease: (t: number) => number
    onDone?: () => void
  } | null = null

  let nudge: { start: number } | null = null
  let reprint: { start: number; from: number; isPainted: boolean } | null = null
  let ink = 1
  let sweep = SWEEP_OFF
  let jobId: number | null = null

  let sway = 0
  let swayVelocity = 0
  let swayTarget = 0
  let twist = 0
  let twistVelocity = 0
  let twistTarget = 0
  let lift = 0
  let liftVelocity = 0
  let liftTarget = 0
  let liftX = 0
  let liftQ = 0
  let liftAimX = 0
  let liftAimQ = 0
  let sheen = 0
  let pointerX: number | null = null
  let pointerTime = 0

  // The wake: rings a moving cursor leaves in the paper, in a small fixed pool reused oldest first
  const wakeX = new Float32Array(WAKE_RINGS)
  const wakeQ = new Float32Array(WAKE_RINGS)
  const wakeStart = new Float32Array(WAKE_RINGS).fill(-10)
  const activeX = new Float32Array(WAKE_RINGS)
  const activeQ = new Float32Array(WAKE_RINGS)
  const activeAge = new Float32Array(WAKE_RINGS)
  let wakeNext = 0
  let wakeLastX = 0
  let wakeLastQ = 0
  let wakeLastTime = 0

  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = LinearSRGBColorSpace
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'
  renderer.domElement.style.display = 'block'
  container.appendChild(renderer.domElement)

  const createSheet = (): SheetType => {
    const count = (COLUMNS + 1) * (ROWS + 1)
    const positions = new Float32Array(count * 3)
    const uvs = new Float32Array(count * 2)
    const arcs = new Float32Array(count)
    const indices: number[] = []

    for (let row = 0; row <= ROWS; row++) {
      for (let column = 0; column <= COLUMNS; column++) {
        const index = row * (COLUMNS + 1) + column

        uvs[index * 2] = column / COLUMNS
        uvs[index * 2 + 1] = (row * ROW_STEP) / TEXTURE.length

        if (row < ROWS && column < COLUMNS)
          indices.push(index, index + COLUMNS + 1, index + 1, index + 1, index + COLUMNS + 1, index + COLUMNS + 2)
      }
    }

    const geometry = new BufferGeometry()

    geometry.setAttribute('position', new BufferAttribute(positions, 3))
    geometry.setAttribute('uv', new BufferAttribute(uvs, 2))
    geometry.setAttribute('aArc', new BufferAttribute(arcs, 1))
    geometry.setIndex(indices)

    const canvas = document.createElement('canvas')

    canvas.width = Math.round(TEXTURE.width * TEXTURE.scale)
    canvas.height = Math.round(TEXTURE.length * TEXTURE.scale)

    const texture = new CanvasTexture(canvas)

    texture.flipY = false
    texture.wrapS = ClampToEdgeWrapping
    texture.wrapT = ClampToEdgeWrapping
    texture.minFilter = LinearMipmapLinearFilter
    texture.magFilter = LinearFilter
    texture.anisotropy = anisotropy

    const material = new ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      side: DoubleSide,
      uniforms: {
        uMap: { value: texture },
        uLight: { value: LIGHT },
        uCamera: { value: camera.position },
        uLength: { value: sheetLength },
        uTextureLength: { value: TEXTURE.length },
        uHang: { value: curve.hang },
        uPointer: { value: pointer },
        uSheen: { value: 0 },
        uInk: { value: 1 },
        uSweep: { value: SWEEP_OFF }
      }
    })

    const mesh = new Mesh(geometry, material)

    mesh.frustumCulled = false
    scene.add(mesh)

    return {
      mesh,
      material,
      geometry,
      positions,
      arcs,
      canvas,
      texture,
      fed: 0,
      extra: 0,
      cutAt: -1,
      rolled: 0,
      drift: 0,
      drop: 0
    }
  }

  let current = createSheet()
  let previous = createSheet()

  previous.mesh.visible = false

  const paint = (sheet: SheetType) => {
    if (!receipt) return

    drawReceipt(sheet.canvas, receipt)
    sheet.texture.needsUpdate = true
  }

  const layoutLive = (sheet: SheetType, now: number) => {
    const { positions, arcs } = sheet
    const hidden = sheetLength - sheet.fed - sheet.extra
    const spread = 2 * 150 * 150
    let rings = 0

    // Gathered once per frame, so the vertex loop only reads numbers
    for (let index = 0; index < WAKE_RINGS; index++) {
      const age = now - wakeStart[index]

      if (age >= 0 && age < WAKE_LIFE) {
        activeX[rings] = wakeX[index]
        activeQ[rings] = wakeQ[index]
        activeAge[rings] = age
        rings++
      }
    }

    for (let row = 0; row <= ROWS; row++) {
      const q = row * ROW_STEP
      const s = q - hidden

      sampleCurve(curve, s, point)

      const hang = Math.min(Math.max(s, 0), curve.hang)
      const along = hang / curve.hang
      const dq = q - liftQ
      const arc = q > sheetLength ? -1 : s

      for (let column = 0; column <= COLUMNS; column++) {
        const index = row * (COLUMNS + 1) + column
        const x = (column / COLUMNS - 0.5) * TEXTURE.width
        const dx = x - liftX
        let raise = lift * PAPER_3D.lift * Math.exp(-(dx * dx + dq * dq) / spread) * along

        for (let ring = 0; ring < rings; ring++) {
          const rx = x - activeX[ring]
          const rq = q - activeQ[ring]
          const age = activeAge[ring]
          const off = Math.sqrt(rx * rx + rq * rq) - (WAKE_SPEED * age + 8)

          raise += PAPER_3D.wake * Math.exp(-age * 2.6) * Math.exp(-(off * off) / 900) * Math.min(1, along * 4)
        }

        positions[index * 3] = x + sway * hang
        positions[index * 3 + 1] = point.y + point.ny * raise
        positions[index * 3 + 2] = point.z + point.nz * raise + twist * x * along
        arcs[index] = arc
      }
    }
  }

  // Never moves toward the camera, so perspective can't blow it up
  const layoutCut = (sheet: SheetType) => {
    const { positions, arcs } = sheet

    for (let column = 0; column <= COLUMNS; column++) {
      const across = column / COLUMNS - 0.5
      const x = across * TEXTURE.width
      const rolled = sheet.rolled * (1 + ROLL_SKEW * across * 2)
      const outer = Math.sqrt(ROLL_CORE * ROLL_CORE + 2 * ROLL_GROWTH * rolled)

      sampleCurve(curve, rolled + sheet.extra, point)

      const cy = point.y
      const cz = point.z
      const ty = point.ty
      const tz = point.tz
      const ny = point.ny
      const nz = point.nz

      for (let row = 0; row <= ROWS; row++) {
        const q = row * ROW_STEP
        const index = row * (COLUMNS + 1) + column

        if (q < rolled) {
          const phi = (outer - Math.sqrt(Math.max(outer * outer - 2 * ROLL_GROWTH * (rolled - q), 0))) / ROLL_GROWTH
          const radius = outer - ROLL_GROWTH * phi
          const cos = Math.cos(phi)
          const sin = Math.sin(phi)

          positions[index * 3 + 1] = cy + ny * outer - radius * (ny * cos + ty * sin) - sheet.drop
          positions[index * 3 + 2] = cz + nz * outer - radius * (nz * cos + tz * sin) + FALL_LIFT
        } else {
          sampleCurve(curve, q + sheet.extra, point)
          positions[index * 3 + 1] = point.y - sheet.drop
          positions[index * 3 + 2] = point.z + FALL_LIFT
        }

        positions[index * 3] = x + sheet.drift
        arcs[index] = q > sheetLength ? -1 : 1e4
      }
    }
  }

  const commit = (sheet: SheetType) => {
    sheet.geometry.attributes.position.needsUpdate = true
    sheet.geometry.attributes.aArc.needsUpdate = true
    sheet.geometry.computeVertexNormals()
  }

  const step = (dt: number) => {
    swayVelocity += (-SWAY.stiffness * (sway - swayTarget) - SWAY.damping * swayVelocity) * dt
    sway += swayVelocity * dt
    twistVelocity += (-TWIST.stiffness * (twist - twistTarget) - TWIST.damping * twistVelocity) * dt
    twist += twistVelocity * dt
    liftVelocity += (LIFT.stiffness * (liftTarget - lift) - LIFT.damping * liftVelocity) * dt
    lift += liftVelocity * dt
    liftX += (liftAimX - liftX) * Math.min(1, dt * 9)
    liftQ += (liftAimQ - liftQ) * Math.min(1, dt * 9)
    sheen += (liftTarget * PAPER_3D.sheen - sheen) * Math.min(1, dt * 6)
  }

  const isWaking = (now: number) => {
    for (let index = 0; index < WAKE_RINGS; index++) if (now - wakeStart[index] < WAKE_LIFE) return true

    return false
  }

  const isSettled = () =>
    Math.abs(sway - swayTarget) + Math.abs(swayVelocity) < 1e-5 &&
    Math.abs(twist - twistTarget) + Math.abs(twistVelocity) < 1e-4 &&
    Math.abs(lift - liftTarget) + Math.abs(liftVelocity) < 0.002 &&
    Math.abs(liftAimX - liftX) + Math.abs(liftAimQ - liftQ) < 0.5 &&
    Math.abs(sheen - liftTarget * PAPER_3D.sheen) < 0.001

  const tick = (time: number) => {
    frame = 0

    const now = time / 1000
    const dt = Math.min(now - last, 1 / 30)
    let isBusy = false

    last = now
    step(dt)

    if (feed) {
      const progress = clamp01((now - feed.start) / feed.duration)
      const from = feed.from ?? 0

      current.fed = from + (sheetLength - from) * feed.ease(progress)
      isBusy = true

      if (progress >= 1) {
        const done = feed.onDone

        feed = null
        done?.()
      }
    }

    if (nudge) {
      const progress = clamp01((now - nudge.start) / TIMING.nudge)
      const pushed = PAPER_3D.nudge * NUDGE_EASE(progress)

      previous.extra = pushed
      current.fed = pushed
      isBusy = true

      if (progress >= 1) {
        nudge = null
        hooks.onCut()
      }
    }

    if (reprint) {
      const elapsed = now - reprint.start

      isBusy = true

      if (!reprint.isPainted) {
        ink = reprint.from * (1 - clamp01(elapsed / PAPER_3D.reprintOut))

        if (elapsed >= PAPER_3D.reprintOut) {
          paint(current)
          reprint = { start: now, from: 1, isPainted: true }
          ink = 1
          sweep = 0
        }
      } else {
        const progress = clamp01(elapsed / PAPER_3D.reprintSweep)

        sweep = SWEEP_EASE(progress) * Math.min(sheetLength, TEXTURE.length)

        if (progress >= 1) {
          reprint = null
          sweep = SWEEP_OFF
        }
      }

      current.material.uniforms.uInk.value = ink
      current.material.uniforms.uSweep.value = sweep
    }

    if (previous.mesh.visible) {
      const elapsed = now - previous.cutAt
      const tug = 0.1

      isBusy = true

      if (elapsed > 0) {
        const progress = clamp01((elapsed - tug) / PAPER_3D.rollAway)
        const falling = Math.max(0, elapsed - tug)
        const gravity = (2 * (curve.hang + 760)) / PAPER_3D.rollAway ** 2
        const fall = 0.5 * gravity * falling * falling

        previous.drop = 5 * Math.min(1, elapsed / tug) + fall
        previous.drift = fall * FALL_DRIFT
        previous.rolled = curve.hang * 0.9 * ROLL_EASE(progress)

        if (progress >= 1) previous.mesh.visible = false
      }

      if (previous.mesh.visible) {
        layoutCut(previous)
        commit(previous)
      }
    }

    current.material.uniforms.uSheen.value = sheen
    layoutLive(current, now)
    commit(current)
    renderer.render(scene, camera)

    if (isActive && !isDisposed && (isBusy || isWaking(now) || !isSettled())) frame = requestAnimationFrame(tick)
  }

  const wake = () => {
    if (frame || !isActive || isDisposed) return

    last = performance.now() / 1000
    frame = requestAnimationFrame(tick)
  }

  const startIntro = () => {
    isIntroPending = false
    feed = {
      start: performance.now() / 1000 + TIMING.introDelay,
      duration: TIMING.introFeed,
      ease: INTRO_EASE,
      onDone: () => {
        swayVelocity += 0.006
      }
    }
    wake()
  }

  const handlePointerMove = (event: PointerEvent) => {
    rect ??= container.getBoundingClientRect()

    const x = (event.clientX - rect.left - rect.width / 2) / scale
    const q = (event.clientY - rect.top) / scale - STAGE.paperTop
    const isOver = Math.abs(x) < TEXTURE.width / 2 + 24 && q > 0 && q < curve.hang + 60 && !feed

    if (isOver) {
      const time = event.timeStamp

      const side = Math.max(-1, Math.min(1, x / (TEXTURE.width / 2)))
      const seconds = time / 1000

      if (pointerX !== null && time > pointerTime) {
        const speed = Math.max(-3, Math.min(3, (x - pointerX) / (time - pointerTime)))

        swayVelocity += speed * 0.009 * PAPER_3D.flick * (q / curve.hang)
        twistVelocity -= speed * 0.018 * PAPER_3D.flick
      }

      swayTarget = side * 0.016 * PAPER_3D.lean
      twistTarget = side * 0.07 * PAPER_3D.lean

      const travelled = Math.hypot(x - wakeLastX, q - wakeLastQ)

      if (travelled > 34 && seconds - wakeLastTime > 0.07) {
        wakeX[wakeNext] = x
        wakeQ[wakeNext] = q
        wakeStart[wakeNext] = performance.now() / 1000
        wakeNext = (wakeNext + 1) % WAKE_RINGS
        wakeLastX = x
        wakeLastQ = q
        wakeLastTime = seconds
      }

      if (liftTarget === 0) {
        liftX = x
        liftQ = q
      }

      pointerX = x
      pointerTime = time
      liftAimX = x
      liftAimQ = q
      liftTarget = 1
      pointer.set(x, -q)
    } else {
      pointerX = null
      liftTarget = 0
      swayTarget = 0
      twistTarget = 0
    }

    wake()
  }

  const handleScroll = () => {
    rect = null
  }

  const resize = () => {
    const width = container.clientWidth
    const height = container.clientHeight

    if (!width || !height) return

    const visible = height / scale
    const distance = PAPER_3D.cameraDistance
    const wasFed = current.fed >= sheetLength - 0.5

    // Off-axis: the eye sits low (near the bottom) while the frame still maps the paper's plane pixel for pixel
    const eye = -(visible - PAPER_3D.horizonFromBottom - STAGE.paperTop)
    const near = camera.near / distance
    const half = (width / scale / 2) * near

    camera.position.set(0, eye, distance)
    camera.lookAt(0, eye, 0)
    camera.updateMatrixWorld()
    camera.projectionMatrix.makePerspective(
      -half,
      half,
      (STAGE.paperTop - eye) * near,
      (STAGE.paperTop - visible - eye) * near,
      camera.near,
      camera.far
    )
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height, false)

    curve = makeCurve(
      -(visible - PAPER_3D.bendFromBottom - STAGE.paperTop),
      PAPER_3D.leanDeg,
      PAPER_3D.bendLength,
      PAPER_3D.endDeg,
      RUN_LENGTH
    )
    sheetLength = curve.length

    for (const sheet of [current, previous]) {
      sheet.material.uniforms.uLength.value = sheetLength
      sheet.material.uniforms.uHang.value = curve.hang
    }

    if (wasFed && !feed) current.fed = sheetLength

    wake()
  }

  const observer = new ResizeObserver(() => {
    rect = null
    resize()
  })

  observer.observe(container)
  window.addEventListener('pointermove', handlePointerMove, { passive: true })
  window.addEventListener('scroll', handleScroll, { passive: true })

  return {
    setHooks: (next: EngineHooksType) => {
      hooks = next
    },

    setScale: (next: number) => {
      scale = next
      rect = null
      resize()
    },

    setActive: (next: boolean) => {
      isActive = next

      if (next && isIntroPending) startIntro()

      if (next) wake()
      else if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    },

    intro: () => {
      isIntroPending = true

      if (isActive) startIntro()
    },

    setReceipt: (next: ReceiptType) => {
      receipt = next

      if (jobId !== null) return

      // Nothing on screen to animate yet (before the first feed, or off screen): just draw it
      if (!isActive || current.fed < 1) {
        paint(current)

        return
      }

      // Already fading out: the new document is picked up when it's drawn; otherwise fade from what shows now
      if (!reprint || reprint.isPainted) reprint = { start: performance.now() / 1000, from: ink, isPainted: false }

      wake()
    },

    print: (request: PrintRequestType, next: ReceiptType) => {
      const now = performance.now() / 1000
      const outgoing = current

      receipt = next
      jobId = request.id
      liftTarget = 0
      swayTarget = 0
      twistTarget = 0

      // A reprint in flight gives way: the sheet leaving is cut with its ink as it is now, fully shown
      reprint = null
      ink = 1
      sweep = SWEEP_OFF

      for (const sheet of [current, previous]) {
        sheet.material.uniforms.uInk.value = 1
        sheet.material.uniforms.uSweep.value = SWEEP_OFF
      }

      nudge = { start: now }
      current = previous
      previous = outgoing
      previous.cutAt = now + TIMING.nudge + TIMING.cut * 0.8
      previous.extra = 0
      previous.rolled = 0
      previous.drift = 0
      previous.drop = 0
      previous.mesh.visible = true
      current.fed = 0
      current.extra = 0
      current.mesh.visible = true
      current.material.uniforms.uSheen.value = 0
      previous.material.uniforms.uSheen.value = 0
      paint(current)

      feed = {
        start: now + TIMING.nudge + TIMING.cut + 0.3,
        duration: request.duration,
        from: PAPER_3D.nudge,
        ease: FEED_EASE,
        onDone: () => {
          jobId = null
          swayVelocity += 0.008
          hooks.onGlowOff()
          hooks.onJobDone(request.id)
        }
      }
      wake()
    },

    repaint: () => {
      if (jobId === null) paint(current)

      wake()
    },

    dispose: () => {
      isDisposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('scroll', handleScroll)

      for (const sheet of [current, previous]) {
        sheet.geometry.dispose()
        sheet.texture.dispose()
        sheet.material.dispose()
      }

      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}

export type PaperEngineType = ReturnType<typeof createPaperEngine>
