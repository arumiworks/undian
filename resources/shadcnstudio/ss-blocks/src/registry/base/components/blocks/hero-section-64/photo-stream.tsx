'use client'

import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

import {
  CanvasTexture,
  DynamicDrawUsage,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  VideoTexture,
  WebGLRenderer
} from 'three'
import type { MotionValue } from 'motion/react'

import { LENS, STREAM, WORKS } from '@/components/shadcn-studio/blocks/hero-section-64/data'
import type { FrameRectType } from '@/components/shadcn-studio/blocks/hero-section-64/data'

import {
  CARD_FRAGMENT,
  CARD_VERTEX,
  VEIL_FRAGMENT,
  VEIL_VERTEX,
  VIDEO_FRAGMENT,
  VIDEO_VERTEX
} from '@/components/shadcn-studio/blocks/hero-section-64/stream-shaders'

type Props = {
  panelRef: RefObject<HTMLElement | null>

  pillRef: RefObject<HTMLDivElement | null>
  pillX: MotionValue<number>
  pillY: MotionValue<number>

  active: boolean
  reduceMotion: boolean

  paused: boolean

  hiddenFrame: number

  locked: boolean

  dark: boolean
  onOpen: (tile: number, frame: number, rect: FrameRectType) => void
}

type ControlsType = { start: () => void; stop: () => void; invalidate: () => void }

const MAX_FRAMES = 120
const FOV = 30
const DESIGN_WIDTH = 1440
const TAU = Math.PI * 2
const DEG = Math.PI / 180

const ATLAS_COLUMNS = 8
const IMAGE_WIDTH = 400
const IMAGE_HEIGHT = Math.round(IMAGE_WIDTH / STREAM.aspect)
const GUTTER = 8
const CELL_WIDTH = IMAGE_WIDTH + GUTTER * 2
const CELL_HEIGHT = IMAGE_HEIGHT + GUTTER * 2
const ATLAS_ROWS = Math.ceil(WORKS.length / ATLAS_COLUMNS)

const UPLOAD_WINDOW = 400
const FADE_IN = 600

const DRAG_THRESHOLD = 6

const STRIDE = 12

const SPRINGS = 4

const ARC_SAMPLES = 256

const PAPER = '#ffffff'

const LOOKS = {
  light: { border: new Vector3(0.99, 0.985, 0.97), hairline: 0.14, veil: new Vector3(1, 1, 1) },
  dark: { border: new Vector3(0.12, 0.12, 0.11), hairline: -0.08, veil: new Vector3(0.055, 0.055, 0.05) }
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const smoothstep = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from), 0, 1)

  return t * t * (3 - 2 * t)
}

const approach = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)

const hash = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453

  return x - Math.floor(x)
}

const PhotoStream = (props: Props) => {
  const { panelRef, pillRef, pillX, pillY, active } = props

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const controlsRef = useRef<ControlsType | null>(null)
  const liveRef = useRef(props)

  useEffect(() => {
    liveRef.current = props
    controlsRef.current?.invalidate()
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const panel = panelRef.current

    if (!canvas || !panel) return

    let renderer: WebGLRenderer

    try {
      renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' })
    } catch {
      return
    }

    renderer.setClearColor(0x000000, 0)

    const scene = new Scene()
    const camera = new PerspectiveCamera(FOV, 1, 1, 10000)
    const stage = panel.querySelector<HTMLElement>('[data-stream="stage"]')
    const field = panel.querySelector<HTMLElement>('[data-stream="field"]')
    const copy = panel.querySelector<HTMLElement>('[data-stream="copy"]')
    const edge = panel.querySelector<HTMLElement>('[data-stream="edge"]')

    const atlas = document.createElement('canvas')

    atlas.width = ATLAS_COLUMNS * CELL_WIDTH
    atlas.height = ATLAS_ROWS * CELL_HEIGHT

    const context = atlas.getContext('2d')

    if (context) {
      context.fillStyle = PAPER
      context.fillRect(0, 0, atlas.width, atlas.height)
    }

    const texture = new CanvasTexture(atlas)

    texture.minFilter = LinearMipmapLinearFilter
    texture.magFilter = LinearFilter
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())

    const geometry = new InstancedBufferGeometry()
    const quad = [-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]

    geometry.setAttribute('position', new Float32BufferAttribute([...quad, ...quad], 3))
    geometry.setAttribute('aKind', new Float32BufferAttribute([0, 0, 0, 0, 1, 1, 1, 1], 1))
    geometry.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7])

    const instanced = (size: number) => {
      const attribute = new InstancedBufferAttribute(new Float32Array(MAX_FRAMES * size), size)

      attribute.setUsage(DynamicDrawUsage)

      return attribute
    }

    const offsets = instanced(3)
    const rotations = instanced(3)
    const sizes = instanced(2)
    const tiles = instanced(1)
    const looks = instanced(3)

    geometry.setAttribute('aOffset', offsets)
    geometry.setAttribute('aRot', rotations)
    geometry.setAttribute('aSize', sizes)
    geometry.setAttribute('aTile', tiles)
    geometry.setAttribute('aLook', looks)
    geometry.instanceCount = 0

    const cardMaterial = new ShaderMaterial({
      uniforms: {
        uAtlas: { value: texture },
        uGrid: { value: new Vector2(ATLAS_COLUMNS, ATLAS_ROWS) },
        uCell: { value: new Vector2(CELL_WIDTH / atlas.width, CELL_HEIGHT / atlas.height) },
        uImage: { value: new Vector2(IMAGE_WIDTH / atlas.width, IMAGE_HEIGHT / atlas.height) },
        uGutter: { value: new Vector2(GUTTER / atlas.width, GUTTER / atlas.height) },
        uBorder: { value: new Vector3() },
        uHairline: { value: 0 }
      },
      vertexShader: CARD_VERTEX,
      fragmentShader: CARD_FRAGMENT,
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false
    })

    const cards = new Mesh(geometry, cardMaterial)

    cards.frustumCulled = false
    cards.renderOrder = 1

    const bufferHeight = { value: 1 }
    const dpr = { value: 1 }
    const plane = new PlaneGeometry(2, 2)

    const veilMaterial = new ShaderMaterial({
      uniforms: {
        uBufferHeight: bufferHeight,
        uDpr: dpr,
        uQuad: { value: new Vector4() },
        uRect: { value: new Vector4() },
        uFeather: { value: 100 },
        uPaper: { value: new Vector3() }
      },
      vertexShader: VEIL_VERTEX,
      fragmentShader: VEIL_FRAGMENT,
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false
    })

    const veil = new Mesh(plane, veilMaterial)

    veil.frustumCulled = false
    veil.renderOrder = 2

    const videos: (HTMLVideoElement | null)[] = WORKS.map(() => null)
    const videoTextures: (VideoTexture | null)[] = WORKS.map(() => null)

    const videoMaterial = new ShaderMaterial({
      uniforms: {
        uVideo: { value: null },
        uOffset: { value: new Vector3() },
        uRot: { value: new Vector3() },
        uSize: { value: new Vector2() },
        uAlpha: { value: 0 },
        uBorder: cardMaterial.uniforms.uBorder,
        uHairline: cardMaterial.uniforms.uHairline
      },
      vertexShader: VIDEO_VERTEX,
      fragmentShader: VIDEO_FRAGMENT,
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false
    })

    const videoGeometry = new PlaneGeometry(1, 1)
    const videoMesh = new Mesh(videoGeometry, videoMaterial)

    videoMesh.frustumCulled = false
    videoMesh.renderOrder = 1.5
    videoMesh.visible = false
    scene.add(videoMesh)

    let videoFrame = -1
    let videoFade = 0

    scene.add(cards, veil)

    const weight = new Float32Array(MAX_FRAMES)
    const hover = new Float32Array(MAX_FRAMES)
    const angleCos = new Float32Array(MAX_FRAMES)
    const angleSin = new Float32Array(MAX_FRAMES)
    const reach = new Float32Array(MAX_FRAMES)
    const growth = new Float32Array(MAX_FRAMES)
    const rise = new Float32Array(MAX_FRAMES)
    const askew = new Float32Array(MAX_FRAMES)
    const depth = new Float32Array(MAX_FRAMES)
    const hitX = new Float32Array(MAX_FRAMES)
    const hitY = new Float32Array(MAX_FRAMES)
    const hitWidth = new Float32Array(MAX_FRAMES)
    const hitHeight = new Float32Array(MAX_FRAMES)
    const hitTurn = new Float32Array(MAX_FRAMES)
    const hitAlpha = new Float32Array(MAX_FRAMES)
    const order = new Uint16Array(MAX_FRAMES)
    const scratch = new Float32Array(MAX_FRAMES * STRIDE)
    const arc = new Float32Array(ARC_SAMPLES + 1)
    const springPosition = new Float32Array(MAX_FRAMES * SPRINGS)
    const springVelocity = new Float32Array(MAX_FRAMES * SPRINGS)
    const stiffness = LENS.stiffness
    const damping = 2 * Math.sqrt(stiffness) * (1 - clamp(LENS.bounce, 0, 0.9))

    const spring = (slot: number, target: number, dt: number) => {
      springVelocity[slot] += (stiffness * (target - springPosition[slot]) - damping * springVelocity[slot]) * dt
      springPosition[slot] += springVelocity[slot] * dt

      return springPosition[slot]
    }

    for (let i = 0; i < MAX_FRAMES; i++) {
      const angle = hash(i + 1) * TAU

      angleCos[i] = Math.cos(angle)
      angleSin[i] = Math.sin(angle)
      reach[i] = 0.3 + 0.7 * Math.sqrt(hash(i + 31))
      growth[i] = 0.65 + 0.6 * hash(i + 151)
      rise[i] = 0.55 + 0.45 * hash(i + 181)
      askew[i] = (hash(i + 211) * 2 - 1) * STREAM.tilt * DEG
      order[i] = i
    }

    const layout = {
      width: 1,
      height: 1,
      unit: 1,
      distance: 1,
      stageTop: 0,
      stageBottom: 1,
      fieldTop: 0,
      fieldBottom: 1,
      frameWidth: 1,
      frameHeight: 1,
      margin: 0,
      spanX: 1,
      pathLength: 1,
      inset: 0,
      curveTop: 0,
      curveBottom: 1,
      floor: 1,
      count: 0
    }

    const ribbonPoint = { x: 0, y: 0, z: 0 }

    const pointer = {
      x: 0,
      y: 0,
      inside: false,
      touching: false,
      fine: false,
      overCopy: false
    }

    const lens = { x: 0, y: 0, strength: 0, vx: 0, vy: 0 }
    const press = { id: -1, startX: 0, lastX: 0, lastTime: 0, dragging: false, velocity: 0, pending: 0 }
    let rectLeft = 0
    let rectTop = 0
    let rectStale = true
    let needsRender = true
    let frame = 0
    let last = 0
    let alive = 0
    let flow = 0
    let glide = 0
    let intro = -1
    let hovered = -1
    let pillMode = ''
    let cursor = ''

    const ribbon = (s: number) => {
      const recede = STREAM.depth * layout.unit

      ribbonPoint.x = -layout.margin + s * layout.spanX

      const across = ribbonPoint.x / layout.width
      const from = STREAM.dropFrom / 100
      const to = Math.max(STREAM.dropTo / 100, from + 0.05)
      const t = clamp((across - from) / (to - from), 0, 1)

      const curve = t * t * t * (t * (t * 6 - 15) + 10)

      ribbonPoint.y = layout.curveTop + (layout.curveBottom - layout.curveTop) * curve
      ribbonPoint.z = -recede * (1 - s) * (1 - s) + recede * 0.18 * Math.sin(Math.PI * s)
    }

    const alongCurve = (share: number) => {
      const target = share * layout.pathLength
      let low = 0
      let high = ARC_SAMPLES

      while (high - low > 1) {
        const middle = (low + high) >> 1

        if (arc[middle] < target) low = middle
        else high = middle
      }

      const span = arc[high] - arc[low] || 1

      return (low + (target - arc[low]) / span) / ARC_SAMPLES
    }

    const resize = () => {
      const rect = panel.getBoundingClientRect()
      const width = Math.max(1, rect.width)
      const height = Math.max(1, rect.height)
      const stageRect = stage?.getBoundingClientRect()
      const fieldRect = field?.getBoundingClientRect()
      const copyRect = copy?.getBoundingClientRect()

      layout.inset = edge ? edge.getBoundingClientRect().left - rect.left : 0

      layout.width = width
      layout.height = height
      layout.unit = clamp(width / DESIGN_WIDTH, 0.66, 1.2)
      layout.stageTop = stageRect ? stageRect.top - rect.top : 0
      layout.stageBottom = stageRect ? stageRect.bottom - rect.top : height
      layout.fieldTop = fieldRect ? fieldRect.top - rect.top : 0
      layout.fieldBottom = fieldRect ? fieldRect.bottom - rect.top : height
      layout.frameHeight = STREAM.frameHeight * layout.unit

      const highest = layout.stageTop + layout.frameHeight * 0.6

      const isWide = window.innerWidth >= 1024

      layout.floor = isWide ? layout.fieldBottom : layout.stageBottom

      const lowest = isWide
        ? layout.fieldBottom - layout.frameHeight * 0.9
        : layout.stageBottom - layout.frameHeight * 0.9

      layout.curveTop = highest + ((lowest - highest) * STREAM.start) / 100
      layout.curveBottom = highest + ((lowest - highest) * STREAM.end) / 100
      layout.frameWidth = layout.frameHeight * STREAM.aspect
      layout.margin = layout.frameWidth * 4
      layout.spanX = width + layout.margin * 2

      ribbon(0)

      let previousX = ribbonPoint.x
      let previousY = ribbonPoint.y
      let length = 0

      for (let k = 1; k <= ARC_SAMPLES; k++) {
        ribbon(k / ARC_SAMPLES)
        length += Math.hypot(ribbonPoint.x - previousX, ribbonPoint.y - previousY)
        arc[k] = length
        previousX = ribbonPoint.x
        previousY = ribbonPoint.y
      }

      layout.pathLength = Math.max(1, length)

      const count = Math.min(MAX_FRAMES, Math.ceil(layout.pathLength / (layout.frameWidth * (1 + STREAM.gap))))

      if (count !== layout.count) {
        layout.count = count

        for (let i = 0; i < MAX_FRAMES; i++) order[i] = i
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(width, height, false)

      layout.distance = height / 2 / Math.tan((FOV / 2) * DEG)
      camera.aspect = width / height
      camera.position.set(0, 0, layout.distance)
      camera.far = layout.distance * 4
      camera.updateProjectionMatrix()

      bufferHeight.value = renderer.domElement.height
      dpr.value = renderer.domElement.width / width

      veil.visible = Boolean(copyRect)

      if (copyRect) {
        const feather = 56 * layout.unit
        const left = copyRect.left - rect.left - 12
        const top = copyRect.top - rect.top + 16
        const right = copyRect.right - rect.left + 12
        const bottom = Math.min(copyRect.bottom - rect.top + 12, layout.fieldBottom)

        veilMaterial.uniforms.uFeather.value = feather
        veilMaterial.uniforms.uRect.value.set(left, top, right, bottom)
        veilMaterial.uniforms.uQuad.value.set(
          ((left - feather) / width) * 2 - 1,
          1 - ((bottom + feather) / height) * 2,
          ((right + feather) / width) * 2 - 1,
          1 - ((top - feather) / height) * 2
        )
      }

      rectStale = true
      needsRender = true
    }

    const readyAt = new Float64Array(WORKS.length)
    const drawn = new Uint8Array(WORKS.length)
    let loaded = 0
    let pendingUpload = false
    let pendingSince = 0
    let disposed = false

    WORKS.forEach((work, tile) => {
      const image = new Image()

      image.decoding = 'async'
      image.crossOrigin = 'anonymous'
      image.src = work.poster
      image
        .decode()
        .then(() => {
          if (disposed || !context) return

          const x = (tile % ATLAS_COLUMNS) * CELL_WIDTH
          const y = Math.floor(tile / ATLAS_COLUMNS) * CELL_HEIGHT

          context.drawImage(image, x, y, CELL_WIDTH, CELL_HEIGHT)
          context.drawImage(image, x + GUTTER, y + GUTTER, IMAGE_WIDTH, IMAGE_HEIGHT)
          drawn[tile] = 1
          loaded += 1

          if (!pendingUpload) pendingSince = performance.now()
          pendingUpload = true
        })
        .catch(() => {})
    })

    const readyCount = () => {
      let count = 0

      for (let tile = 0; tile < WORKS.length; tile++) if (readyAt[tile]) count++

      return count
    }

    const pick = (x: number, y: number) => {
      for (let j = layout.count - 1; j >= 0; j--) {
        const i = order[j]

        if (hitAlpha[i] < 0.5) continue

        const dx = x - hitX[i]
        const dy = y - hitY[i]
        const cos = Math.cos(hitTurn[i])
        const sin = Math.sin(hitTurn[i])

        if (Math.abs(dx * cos + dy * sin) < hitWidth[i] / 2 && Math.abs(dy * cos - dx * sin) < hitHeight[i] / 2) {
          return i
        }
      }

      return -1
    }

    const open = (i: number) => {
      liveRef.current.onOpen(i % WORKS.length, i, {
        x: hitX[i],
        y: hitY[i],
        width: hitWidth[i],
        height: hitHeight[i],
        rotate: hitTurn[i] / DEG
      })
    }

    const videoFor = (tile: number) => {
      const existing = videos[tile]

      if (existing) return existing

      const video = document.createElement('video')

      video.muted = true
      video.loop = true
      video.playsInline = true
      video.preload = 'auto'
      video.crossOrigin = 'anonymous'
      video.src = WORKS[tile].video

      const videoTexture = new VideoTexture(video)

      videoTexture.minFilter = LinearFilter
      videoTexture.generateMipmaps = false
      videos[tile] = video
      videoTextures[tile] = videoTexture

      return video
    }

    const rewind = (frameIndex: number) => {
      const video = frameIndex >= 0 ? videos[frameIndex % WORKS.length] : null

      if (!video) return

      video.pause()
      video.currentTime = 0
    }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)

      const dt = Math.min(0.05, (now - last) / 1000)
      const { reduceMotion: reduced, paused, hiddenFrame, locked, dark } = liveRef.current
      const look = dark ? LOOKS.dark : LOOKS.light
      const { width, height, unit, distance, count } = layout

      cardMaterial.uniforms.uBorder.value.copy(look.border)
      cardMaterial.uniforms.uHairline.value = look.hairline
      veilMaterial.uniforms.uPaper.value.copy(look.veil)

      last = now
      alive += dt

      if (pendingUpload && (loaded === WORKS.length || now - pendingSince > UPLOAD_WINDOW)) {
        texture.needsUpdate = true
        pendingUpload = false

        for (let tile = 0; tile < WORKS.length; tile++) if (drawn[tile] && !readyAt[tile]) readyAt[tile] = now

        needsRender = true
      }

      if (intro < 0 && (readyCount() >= Math.min(10, WORKS.length) || alive > 2.5)) intro = 0
      if (intro >= 0 && intro < 1) intro = reduced ? 1 : Math.min(1, intro + dt / STREAM.intro)

      const introDone = intro >= 1
      const eased = 1 - Math.pow(1 - Math.max(intro, 0), 3)
      const front = -0.08 + 1.3 * eased

      const inField =
        pointer.inside && !locked && !pointer.overCopy && pointer.y > layout.fieldTop && pointer.y < layout.fieldBottom

      let targetX = lens.x
      let targetY = lens.y
      let targetStrength = 0

      if (!reduced && inField) {
        targetX = pointer.x
        targetY = pointer.y
        targetStrength = press.dragging ? 0.5 : 1
      }

      if (lens.strength < 0.02 && targetStrength > 0) {
        lens.x = targetX
        lens.y = targetY
      }

      const previousX = lens.x
      const previousY = lens.y
      const follow = approach(inField ? 12 : 3.5, dt)

      lens.x += (targetX - lens.x) * follow
      lens.y += (targetY - lens.y) * follow
      lens.strength += (targetStrength - lens.strength) * approach(targetStrength > lens.strength ? 3 : 2, dt)

      if (dt > 0) {
        const settle = approach(5, dt)

        lens.vx += (clamp((lens.x - previousX) / dt, -1000, 1000) - lens.vx) * settle
        lens.vy += (clamp((lens.y - previousY) / dt, -1000, 1000) - lens.vy) * settle
      }

      const drift = paused || reduced ? 0 : STREAM.speed * unit
      const dragStep = press.pending * approach(26, dt)

      press.pending -= dragStep

      if (!press.dragging) glide *= Math.exp((-dt * 1.2) / Math.max(LENS.glide, 0.05))
      if (reduced) glide = 0

      flow += Math.max(0, dt * (drift + glide) + dragStep) / layout.pathLength
      flow -= Math.floor(flow)

      const radius = LENS.radius * unit
      const scatter = LENS.scatter * unit
      const lift = 160 * unit

      const lower = radius * LENS.lower
      const margin = 18 * unit
      let fading = false
      let moving = false

      for (let i = 0; i < count; i++) {
        let share = i / count + flow

        share -= Math.floor(share)

        const s = alongCurve(share)

        ribbon(Math.min(s + 0.004, 1))

        const aheadX = ribbonPoint.x
        const aheadY = ribbonPoint.y
        const aheadZ = ribbonPoint.z

        ribbon(s)

        const x = ribbonPoint.x
        const y = ribbonPoint.y
        const z = ribbonPoint.z
        const pathSpin = -Math.atan2(aheadY - y, aheadX - x) * 0.6
        const pathTurn = -Math.atan2(aheadZ - z, aheadX - x) * 0.85
        const reveal = introDone ? 1 : 1 - smoothstep(front - 0.18, front, s)
        const tile = i % WORKS.length
        const ready = readyAt[tile] ? Math.min(1, (now - readyAt[tile]) / FADE_IN) : 0

        const appear = reveal * (1 - (1 - ready) * (1 - ready))

        hover[i] += ((i === hovered ? 1 : 0) - hover[i]) * approach(10, dt)

        const h = hover[i]
        const dx = x - lens.x
        const dy = y - lens.y
        const distanceToLens = Math.sqrt(dx * dx + dy * dy)
        const target = lens.strength * appear * (1 - smoothstep(radius * 0.1, radius, distanceToLens))
        const current = weight[i]
        const w = current + (target - current) * approach(target > current ? LENS.rise : LENS.settle, dt)
        const e = w * w * (3 - 2 * w)

        weight[i] = w

        const slot = i * SPRINGS

        const goalX = e * (dx * LENS.spread + angleCos[i] * reach[i] * scatter * 0.15 + lens.vx * LENS.drag)
        const reachY = e * (angleSin[i] * reach[i] * scatter * 0.5 + lens.vy * LENS.drag + lower)
        const half = layout.frameHeight * (1 + e * (LENS.grow - 1) * growth[i]) * 0.55
        const overTop = Math.max(0, layout.fieldTop + margin - (y + reachY - half))
        const overBottom = Math.max(0, y + reachY + half - (layout.floor - margin))
        const goalY = reachY + overTop - overBottom
        const offsetX = spring(slot, goalX, dt)
        const offsetY = spring(slot + 1, goalY, dt)
        const raised = spring(slot + 2, e * rise[i] * lift + h * 34 * unit, dt)
        const grown = spring(slot + 3, e * (LENS.grow - 1) * growth[i] + h * 0.08, dt)

        if (Math.abs(springVelocity[slot]) + Math.abs(springVelocity[slot + 1]) > 0.5) moving = true

        const finalZ = z * (1 - e) + raised

        const perspective = distance / (distance - finalZ)
        const screenX = x + offsetX
        const screenY = y + offsetY + (1 - appear) * 26 * unit
        const scale = (0.3 + 0.7 * appear) * (1 + Math.max(grown, -0.5))

        const turn = (pathSpin + askew[i]) * (1 - e)

        const edgeFade =
          smoothstep(layout.inset * 0.2, layout.inset + layout.frameWidth * 1.5, screenX) *
          (1 - smoothstep(width - layout.inset - layout.frameWidth * 1.5, width - layout.inset * 0.2, screenX))

        const alpha = i === hiddenFrame ? 0 : appear * edgeFade
        const base = i * STRIDE

        if (ready > 0 && ready < 1) fading = true

        scratch[base] = (screenX - width / 2) / perspective
        scratch[base + 1] = (height / 2 - screenY) / perspective
        scratch[base + 2] = finalZ
        scratch[base + 3] = 0
        scratch[base + 4] = pathTurn * (1 - e)
        scratch[base + 5] = turn
        scratch[base + 6] = layout.frameWidth * scale
        scratch[base + 7] = layout.frameHeight * scale
        scratch[base + 8] = tile
        scratch[base + 9] = alpha
        scratch[base + 10] = 1
        scratch[base + 11] = 0.3 + 0.7 * e
        depth[i] = finalZ + e

        hitX[i] = screenX
        hitY[i] = screenY
        hitWidth[i] = layout.frameWidth * scale * perspective
        hitHeight[i] = layout.frameHeight * scale * perspective
        hitTurn[i] = -turn
        hitAlpha[i] = alpha
      }

      for (let i = 1; i < count; i++) {
        const index = order[i]
        let j = i - 1

        while (j >= 0 && depth[order[j]] > depth[index]) {
          order[j + 1] = order[j]
          j--
        }

        order[j + 1] = index
      }

      for (let j = 0; j < count; j++) {
        const base = order[j] * STRIDE

        offsets.array[j * 3] = scratch[base]
        offsets.array[j * 3 + 1] = scratch[base + 1]
        offsets.array[j * 3 + 2] = scratch[base + 2]
        rotations.array[j * 3] = scratch[base + 3]
        rotations.array[j * 3 + 1] = scratch[base + 4]
        rotations.array[j * 3 + 2] = scratch[base + 5]
        sizes.array[j * 2] = scratch[base + 6]
        sizes.array[j * 2 + 1] = scratch[base + 7]
        tiles.array[j] = scratch[base + 8]
        looks.array[j * 3] = scratch[base + 9]
        looks.array[j * 3 + 1] = scratch[base + 10]
        looks.array[j * 3 + 2] = scratch[base + 11]
      }

      geometry.instanceCount = count
      offsets.needsUpdate = true
      rotations.needsUpdate = true
      sizes.needsUpdate = true
      tiles.needsUpdate = true
      looks.needsUpdate = true

      const overField = inField && pointer.fine
      const next = overField && !press.dragging ? pick(pointer.x, pointer.y) : -1

      if (next !== hovered) {
        hovered = next

        if (next >= 0) videoFor(next % WORKS.length)
      }

      if (videoFrame !== hovered && videoFade < 0.02) {
        rewind(videoFrame)
        videoFrame = hovered
      }

      if (videoFrame >= 0) {
        const tile = videoFrame % WORKS.length
        const video = videos[tile]
        const base = videoFrame * STRIDE
        const isLive = videoFrame === hovered && (video?.readyState ?? 0) >= 2

        if (video && videoFrame === hovered && video.paused) video.play().catch(() => {})

        videoFade += ((isLive ? 1 : 0) - videoFade) * approach(14, dt)
        videoMaterial.uniforms.uVideo.value = videoTextures[tile]
        videoMaterial.uniforms.uOffset.value.set(scratch[base], scratch[base + 1], scratch[base + 2])
        videoMaterial.uniforms.uRot.value.set(scratch[base + 3], scratch[base + 4], scratch[base + 5])
        videoMaterial.uniforms.uSize.value.set(scratch[base + 6], scratch[base + 7])
        videoMaterial.uniforms.uAlpha.value = videoFade * scratch[base + 9]
      } else videoFade = 0

      videoMesh.visible = videoFade > 0.01

      const mode = !overField ? '' : press.dragging ? 'drag' : hovered >= 0 ? 'open' : 'drag'
      const nextCursor = !overField ? '' : press.dragging ? 'grabbing' : hovered >= 0 ? 'pointer' : 'grab'

      if (mode !== pillMode && pillRef.current) {
        pillMode = mode
        pillRef.current.dataset.mode = mode || 'off'
      }

      if (nextCursor !== cursor) {
        cursor = nextCursor
        panel.style.cursor = nextCursor
      }

      if (overField) {
        pillX.set(pointer.x)
        pillY.set(pointer.y)
      }

      const settling = lens.strength > 0.001 || press.dragging || moving || videoMesh.visible

      if (reduced && !needsRender && !fading && !settling && introDone) return

      needsRender = false
      renderer.render(scene, camera)
    }

    const start = () => {
      if (frame) return

      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      rewind(videoFrame)
      videoFrame = -1
      videoFade = 0
    }

    controlsRef.current = {
      start,
      stop,
      invalidate: () => {
        needsRender = true
      }
    }

    const locate = (event: PointerEvent) => {
      if (rectStale) {
        const rect = panel.getBoundingClientRect()

        rectLeft = rect.left
        rectTop = rect.top
        rectStale = false
      }

      pointer.x = event.clientX - rectLeft
      pointer.y = event.clientY - rectTop
    }

    const inFieldAt = () => pointer.y > layout.fieldTop && pointer.y < layout.fieldBottom

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' && !pointer.touching) return

      locate(event)
      pointer.inside = true
      pointer.fine = event.pointerType !== 'touch'

      pointer.overCopy = Boolean((event.target as Element).closest?.('[data-stream="copy"], [data-stream="aside"]'))

      if (press.id !== event.pointerId) return

      const dx = event.clientX - press.lastX

      if (!press.dragging && Math.abs(event.clientX - press.startX) > DRAG_THRESHOLD) {
        press.dragging = true
        panel.setPointerCapture(event.pointerId)
      }

      if (press.dragging) {
        const elapsed = Math.max(1, event.timeStamp - press.lastTime)

        press.pending += dx
        press.velocity = press.velocity * 0.6 + (dx / elapsed) * 1000 * 0.4
      }

      press.lastX = event.clientX
      press.lastTime = event.timeStamp
    }

    const handleDown = (event: PointerEvent) => {
      if (event.button !== 0) return

      locate(event)

      if (liveRef.current.locked || !inFieldAt() || (event.target as HTMLElement).closest('a, button')) return

      press.id = event.pointerId
      press.startX = event.clientX
      press.lastX = event.clientX
      press.lastTime = event.timeStamp
      press.dragging = false
      press.velocity = 0

      if (event.pointerType === 'touch') {
        pointer.touching = true
        pointer.inside = true
      }
    }

    const release = (event: PointerEvent, isClick: boolean) => {
      if (press.id === event.pointerId) {
        if (press.dragging) glide = clamp(press.velocity, -3000, 3000)
        else if (isClick) {
          const i = pick(pointer.x, pointer.y)

          if (i >= 0) open(i)
        }

        press.id = -1
        press.dragging = false
      }

      if (event.pointerType === 'touch') {
        pointer.touching = false
        pointer.inside = false
      }
    }

    const handleUp = (event: PointerEvent) => release(event, true)
    const handleCancel = (event: PointerEvent) => release(event, false)

    const handleLeave = (event: PointerEvent) => {
      if (event.pointerType !== 'touch' && press.id < 0) pointer.inside = false
    }

    const handleScroll = () => {
      rectStale = true
    }

    const observer = new ResizeObserver(resize)

    observer.observe(panel)
    resize()

    panel.addEventListener('pointermove', handleMove, { passive: true })
    panel.addEventListener('pointerdown', handleDown, { passive: true })
    panel.addEventListener('pointerup', handleUp, { passive: true })
    panel.addEventListener('pointercancel', handleCancel, { passive: true })
    panel.addEventListener('pointerleave', handleLeave, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      disposed = true
      stop()
      controlsRef.current = null
      observer.disconnect()
      panel.style.cursor = ''
      panel.removeEventListener('pointermove', handleMove)
      panel.removeEventListener('pointerdown', handleDown)
      panel.removeEventListener('pointerup', handleUp)
      panel.removeEventListener('pointercancel', handleCancel)
      panel.removeEventListener('pointerleave', handleLeave)
      window.removeEventListener('scroll', handleScroll)
      geometry.dispose()
      plane.dispose()
      cardMaterial.dispose()
      veilMaterial.dispose()
      texture.dispose()
      videoGeometry.dispose()
      videoMaterial.dispose()
      videoTextures.forEach(videoTexture => videoTexture?.dispose())
      videos.forEach(video => video?.removeAttribute('src'))
      renderer.dispose()
    }
  }, [panelRef, pillRef, pillX, pillY])

  useEffect(() => {
    const controls = controlsRef.current

    if (!controls || !active) return

    controls.start()

    return () => controls.stop()
  }, [active])

  return <canvas ref={canvasRef} aria-hidden className='pointer-events-none absolute inset-0 size-full' />
}

export default PhotoStream
