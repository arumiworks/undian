'use client'

import { createContext, useContext, useLayoutEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'

import { Canvas, useFrame } from '@react-three/fiber'
import type { RootState } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import {
  BufferAttribute,
  CanvasTexture,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Fog,
  MathUtils,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Shape,
  CurvePath,
  LineCurve3,
  QuadraticBezierCurve3,
  RepeatWrapping,
  Spherical,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3
} from 'three'
import type { BufferGeometry, Group, InstancedMesh, MeshBasicMaterial } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

import { SCENE, SERVICES } from '@/components/shadcn-studio/blocks/hero-section-78/data'
import type { ServiceKind, ThemeType } from '@/components/shadcn-studio/blocks/hero-section-78/data'

// Floor
const HALF = Math.floor(SCENE.tiles / 2)
const TILE = 1 - SCENE.gap
const TILE_HEIGHT = 0.22

// The camera's final view, and the direction it faces the set from
const CAMERA_FINAL = new Vector3(7.6, 11.2, 11.8)
const ORBIT_END = new Spherical().setFromVector3(CAMERA_FINAL)
const FACING = ORBIT_END.theta

const SERVICE_TILES: Record<ServiceKind, [number, number]> = {
  cluster: [-5, -1],
  training: [0, -5],
  storage: [-1, 4],
  api: [4, 0]
}

// Which way each service lies from the hub along the grid, and the seam (across that direction) its tube runs in;
// the four seams form a pinwheel round the hub's centre, so no two tubes cross
const SERVICE_AXES: Record<ServiceKind, { along: Vector3; across: Vector3 }> = {
  cluster: { along: new Vector3(-1, 0, 0), across: new Vector3(0, 0, -0.5) },
  training: { along: new Vector3(0, 0, -1), across: new Vector3(0.5, 0, 0) },
  storage: { along: new Vector3(0, 0, 1), across: new Vector3(-0.5, 0, 0) },
  api: { along: new Vector3(1, 0, 0), across: new Vector3(0, 0, 0.5) }
}

// How high the hub's block and a service's block rise out of the floor, and how large the hardware stands on a block
const HUB_LIFT = 0.42

// No tint for the hub's block (the service blocks' light blue tint is in the theme palette below)
const FLOOR_TINT = new Color('#ffffff')

type Palette = { studio: string; floor: string; clay: string; serviceTint: Color; ambient: number; key: number }

const PALETTES: Record<ThemeType, Palette> = {
  light: {
    studio: '#f3f4f7',
    floor: SCENE.floor,
    clay: '#fdfdff',
    serviceTint: new Color('#dbe6ff'),
    ambient: 1.15,
    key: 1.35
  },
  dark: {
    studio: '#0f1524',
    floor: '#1f2739',
    clay: '#e9eef9',

    // Above 1, so the tint lifts the dark floor colour to a clear slate blue instead of darkening it further
    serviceTint: new Color().setRGB(1.9, 2.3, 3.6),
    ambient: 0.6,
    key: 1.15
  }
}

// Hands the current palette to every material inside the canvas
const PaletteContext = createContext<Palette>(PALETTES.light)

const SERVICE_LIFT = 0.26
const HARDWARE_SCALE = 1.45

const RAISED: { x: number; z: number; lift: number; service: number }[] = [
  ...[-1, 0, 1].flatMap(x => [-1, 0, 1].map(z => ({ x, z, lift: HUB_LIFT, service: -1 }))),
  ...SERVICES.flatMap((service, index) => {
    const [x, z] = SERVICE_TILES[service.kind]

    return [0, 1].flatMap(dx => [0, 1].map(dz => ({ x: x + dx, z: z + dz, lift: SERVICE_LIFT, service: index })))
  })
]

const FLOOR: [number, number][] = []

for (let x = -HALF; x <= HALF; x++) {
  for (let z = -HALF; z <= HALF; z++) {
    if (!RAISED.some(tile => tile.x === x && tile.z === z)) FLOOR.push([x, z])
  }
}

// The centre of a service's 2×2 block
const tileAt = (kind: ServiceKind) => new Vector3(SERVICE_TILES[kind][0] + 0.5, 0, SERVICE_TILES[kind][1] + 0.5)

// Where each label's tail points: the top of its hardware, centred on its block; the tag floats just above it
const LABEL_SPOTS: Record<ServiceKind, Vector3> = {
  cluster: tileAt('cluster').setY(1.2),
  training: tileAt('training').setY(0.95),
  storage: tileAt('storage').setY(1.32),
  api: tileAt('api').setY(1.05)
}

// The cloud floats well above the hub, so the tubes can drop out of its underside to each service
const CLOUD_Y = 1.75
const CLOUD_SCALE = 0.95

// Leans the cloud back a little toward the raised camera, so its face and the logo on it read front-on
const CLOUD_LEAN = MathUtils.degToRad(-12)

// The build, played once: hub tiles rise, the cloud floats up, each service's tile rises with it, cables draw in, labels arrive
const HUB_START = 0.2
const HUB_RISE = 0.7
const CLOUD_START = 0.6
const CLOUD_RISE = 1
const SERVICE_START = 1.1
const SERVICE_RISE = 0.7
const CABLE_START = 0.45
const LABELS_AT = SERVICE_START + SERVICES.length * SCENE.serviceStep + 0.5
const BUILT_AT = SERVICE_START + (SERVICES.length - 1) * SCENE.serviceStep + CABLE_START + SCENE.cableDraw + 0.5

const easeOutCubic = (value: number) => 1 - (1 - value) ** 3
const easeInOutSine = (value: number) => -(Math.cos(Math.PI * value) - 1) / 2
const progress = (time: number, start: number, length: number) => MathUtils.clamp((time - start) / length, 0, 1)

// The one accent the hardware wears: the headline blue, only where data lives (lights, discs, port cores)
const ACCENT = '#2f5bff'

// A status light between blinks, and a storage seam at rest and as the pulse passes
const LIGHT_OFF = '#c9d4f7'
const SEAM_REST = new Color('#ffffff')
const SEAM_LIT = new Color('#6f9bff')

const LOGO_UNIT = 1 / 175
const LOGO_DEPTH = 0.14
const toLogo = (x: number, y: number) => new Vector2((x - 515) * LOGO_UNIT, (357 - y) * LOGO_UNIT)

type LogoPath = { from: [number, number]; steps: number[][]; shift?: [number, number] }

const LOGO_OUTLINE: LogoPath[] = [
  { from: [717, 383], steps: [[705, 350, 680, 328, 622, 325]] },
  {
    from: [622, 325],
    steps: [
      [612, 262, 572, 236, 520, 236],
      [468, 236, 428, 270, 421, 325]
    ]
  },
  { from: [421, 325], steps: [[398, 325]] },
  {
    from: [398, 325],
    steps: [
      [350, 325, 313, 362, 313, 410],
      [313, 448, 340, 477, 375, 477],
      [566, 477]
    ]
  }
]

const LOGO_FILLS: LogoPath[] = [
  {
    shift: [0, -12],
    from: [375, 434],
    steps: [
      [390, 414, 406, 400, 434, 398],
      [580, 398],
      [585, 398, 587, 401, 585, 405],
      [571, 430],
      [569, 434, 566, 436, 562, 436],
      [377, 436],
      [374, 436, 373, 435, 375, 434]
    ]
  },
  {
    shift: [-12, -2],
    from: [621, 383],
    steps: [
      [670, 383],
      [675, 383, 678, 387, 676, 391],
      [660, 434],
      [658, 440, 653, 443, 647, 443],
      [607, 443],
      [601, 443, 597, 438, 600, 433],
      [612, 389],
      [614, 385, 617, 383, 621, 383]
    ]
  }
]

// The mark's one colour run, the logo's blue: light at its upper left to deep at its lower right
const LOGO_STOPS: [number, string][] = [
  [0, '#0b7cff'],
  [0.55, '#0b55f2'],
  [1, '#0a3be0']
]

const LOGO_GRADIENT: [[number, number], [number, number]] = [
  [300, 220],
  [690, 495]
]

// Walks a logo path into points, each curve sampled evenly
const logoPoints = ({ from, steps, shift = [0, 0] }: LogoPath, curveSteps = 24) => {
  const points = [toLogo(...from)]
  let [x0, y0] = from

  steps.forEach(step => {
    if (step.length === 2) {
      points.push(toLogo(step[0], step[1]))
    } else {
      const [x1, y1, x2, y2, x3, y3] = step

      for (let index = 1; index <= curveSteps; index++) {
        const t = index / curveSteps
        const u = 1 - t

        points.push(
          toLogo(
            u ** 3 * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * x3,
            u ** 3 * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y3
          )
        )
      }
    }

    ;[x0, y0] = step.slice(-2)
  })

  return points.map(point => point.add(new Vector2(shift[0], -shift[1]).multiplyScalar(LOGO_UNIT)))
}

// The outline of a thick stroke along a run of points, with round ends
const strokeOutline = (points: Vector2[], radius: number) => {
  const left: Vector2[] = []
  const right: Vector2[] = []

  points.forEach((point, index) => {
    const before = points[Math.max(0, index - 1)]
    const after = points[Math.min(points.length - 1, index + 1)]
    const normal = new Vector2(before.y - after.y, after.x - before.x).normalize().multiplyScalar(radius)

    left.push(point.clone().add(normal))
    right.push(point.clone().sub(normal))
  })

  const last = points.length - 1

  const cap = (centre: Vector2, from: Vector2) =>
    Array.from({ length: 9 }, (_, step) => from.clone().rotateAround(centre, (-Math.PI * (step + 1)) / 10))

  return [...left, ...cap(points[last], left[last]), ...right.reverse(), ...cap(points[0], right[right.length - 1])]
}

const extrudeLogo = (outline: Vector2[]) => {
  const geometry = new ExtrudeGeometry(new Shape(outline), {
    depth: LOGO_DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.015,
    bevelSegments: 6,
    curveSegments: 12
  })

  return geometry.translate(0, 0, -LOGO_DEPTH / 2)
}

const withGradient = <T extends BufferGeometry>(
  geometry: T,
  from: [number, number],
  to: [number, number],
  stops: [number, string][]
) => {
  const position = geometry.getAttribute('position')
  const colors = new Float32Array(position.count * 3)
  const start = toLogo(...from)
  const along = toLogo(...to).sub(start)
  const lengthSq = along.lengthSq()
  const ramp = stops.map(([offset, color]) => [offset, new Color(color)] as const)
  const mixed = new Color()
  const point = new Vector2()

  for (let index = 0; index < position.count; index++) {
    const share = MathUtils.clamp(
      point.set(position.getX(index), position.getY(index)).sub(start).dot(along) / lengthSq,
      0,
      1
    )

    const next = Math.max(
      1,
      ramp.findIndex(([offset]) => offset >= share)
    )

    const [lowAt, low] = ramp[next - 1]
    const [highAt, high] = ramp[next]

    mixed.copy(low).lerp(high, highAt > lowAt ? (share - lowAt) / (highAt - lowAt) : 0)
    mixed.toArray(colors, index * 3)
  }

  geometry.setAttribute('color', new BufferAttribute(colors, 3))

  return geometry
}

const createLogoGeometries = () => ({
  outline: LOGO_OUTLINE.map(path =>
    withGradient(extrudeLogo(strokeOutline(logoPoints(path), 20 * LOGO_UNIT)), ...LOGO_GRADIENT, LOGO_STOPS)
  ),
  fills: LOGO_FILLS.map(path => withGradient(extrudeLogo(logoPoints(path, 8)), ...LOGO_GRADIENT, LOGO_STOPS))
})

// A cartoon cloud outline, extruded with a deep round bevel into a soft glass object
const CLOUD_DEPTH = 0.42
const CLOUD_BEVEL = 0.2

const cloudShape = () => {
  const shape = new Shape()

  shape.moveTo(-1.05, -0.5)
  shape.lineTo(1.05, -0.5)
  shape.absarc(1.05, -0.1, 0.4, -Math.PI / 2, Math.PI / 2, false)
  shape.absarc(0.45, 0.35, 0.58, MathUtils.degToRad(-6), MathUtils.degToRad(165), false)
  shape.absarc(-0.45, 0.2, 0.46, MathUtils.degToRad(38), Math.PI, false)
  shape.absarc(-1.05, -0.1, 0.4, Math.PI / 2, (Math.PI * 3) / 2, false)

  return shape
}

// Where the outline's flat front face sits once the extrusion is centred, and how far the outline moves to centre it
const CLOUD_FACE_Z = (CLOUD_DEPTH + CLOUD_BEVEL * 2) / 2
const CLOUD_OUTLINE = cloudShape().getPoints(12)

const CLOUD_SHIFT = new Vector2(
  -(Math.min(...CLOUD_OUTLINE.map(point => point.x)) + Math.max(...CLOUD_OUTLINE.map(point => point.x))) / 2,
  -(Math.min(...CLOUD_OUTLINE.map(point => point.y)) + Math.max(...CLOUD_OUTLINE.map(point => point.y))) / 2
)

const createCloudGeometry = () =>
  new ExtrudeGeometry(cloudShape(), {
    depth: CLOUD_DEPTH,
    bevelEnabled: true,
    bevelThickness: CLOUD_BEVEL,
    bevelSize: 0.16,
    bevelSegments: 14,
    curveSegments: 56
  }).translate(CLOUD_SHIFT.x, CLOUD_SHIFT.y, -(CLOUD_DEPTH / 2))

// How large the logo mark sits in the middle of the cloud's face, and how far below the face's centre
const MARK_SCALE = 0.34
const MARK_Y = -0.08

const INTRO_LOGO_SCALE = 0.26
const STREAK_LENGTH = 0.8

// Narrower than the gap and sunk into it, below the tiles' rounded top edges, so the tiles frame each line
const STREAK_WIDTH = 0.045
const STREAK_DEPTH = -0.055

const STREAK_SPAN = 26

// A repeatable scatter of streaks: which seam, which way, how fast and where each starts
const scatter = (seed: number) => {
  const value = Math.sin(seed * 12.9898) * 43758.5453

  return value - Math.floor(value)
}

const STREAKS = Array.from({ length: 30 }, (_, index) => ({
  isAlongX: index % 2 === 0,
  seam: Math.floor(scatter(index + 1) * 14) - 7 + 0.5,
  direction: scatter(index + 31) > 0.5 ? 1 : -1,
  speed: 2.4 + scatter(index + 61) * 2.6,
  phase: scatter(index + 91) * STREAK_SPAN
}))

// A streak's look: clear at its tail, building to the headline blue and a bright head
const createStreakTexture = () => {
  const canvas = document.createElement('canvas')

  canvas.width = 128
  canvas.height = 4

  const context = canvas.getContext('2d')

  if (context) {
    const gradient = context.createLinearGradient(0, 0, 128, 0)

    gradient.addColorStop(0, 'rgb(47 91 255 / 0)')
    gradient.addColorStop(0.7, 'rgb(47 91 255 / 0.85)')
    gradient.addColorStop(0.94, 'rgb(170 198 255 / 1)')
    gradient.addColorStop(1, 'rgb(170 198 255 / 0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 128, 4)
  }

  const texture = new CanvasTexture(canvas)

  texture.colorSpace = SRGBColorSpace

  return texture
}

// Every shape the scene uses, built once and shared
const createGeometries = () => ({
  tile: new RoundedBoxGeometry(TILE, TILE_HEIGHT, TILE, 8, 0.1),
  port: new CylinderGeometry(0.1, 0.1, 0.035, 32),
  portCore: new CylinderGeometry(0.042, 0.042, 0.04, 24),
  serverUnit: new RoundedBoxGeometry(0.66, 0.17, 0.66, 3, 0.035),
  serverLight: new RoundedBoxGeometry(0.3, 0.03, 0.01, 1, 0.008),
  led: new CylinderGeometry(0.014, 0.014, 0.01, 12).rotateX(Math.PI / 2),
  plinth: new RoundedBoxGeometry(0.82, 0.07, 0.82, 3, 0.03),
  vault: new RoundedBoxGeometry(0.72, 0.6, 0.72, 5, 0.1),
  disc: withRamp(new CylinderGeometry(0.24, 0.24, 0.11, 64)),
  discRing: new CylinderGeometry(0.245, 0.245, 0.018, 64),
  gpuBody: new RoundedBoxGeometry(0.88, 0.34, 0.64, 4, 0.06),
  gpuStrip: new RoundedBoxGeometry(0.7, 0.035, 0.012, 1, 0.01),
  fanRing: new CylinderGeometry(0.19, 0.19, 0.02, 48),
  fanWell: new CylinderGeometry(0.165, 0.165, 0.01, 48),
  fanBlade: withRamp(new RoundedBoxGeometry(0.034, 0.014, 0.15, 1, 0.005).translate(0, 0, 0.075).rotateY(0.35)),
  fanHub: new CylinderGeometry(0.045, 0.045, 0.026, 24),
  gatewayBody: new RoundedBoxGeometry(0.62, 0.44, 0.62, 4, 0.06),
  gatewayPort: new RoundedBoxGeometry(0.085, 0.05, 0.012, 1, 0.01),
  codeBar: withRamp(new RoundedBoxGeometry(0.12, 0.03, 0.03, 1, 0.012)),
  streak: new PlaneGeometry(STREAK_LENGTH, STREAK_WIDTH).rotateX(-Math.PI / 2),
  cloud: withCloudRamp(createCloudGeometry()),
  logo: createLogoGeometries()
})

type Geometries = ReturnType<typeof createGeometries>

// The headline's blue gradient, baked into each hardware shape from its base (deep) to its top (light)
const BLUE_DEEP = new Color('#1f45e6')
const BLUE_LIGHT = new Color('#6f9bff')

const withRamp = <T extends BufferGeometry>(geometry: T) => {
  geometry.computeBoundingBox()

  const position = geometry.getAttribute('position')
  const colors = new Float32Array(position.count * 3)
  const bottom = geometry.boundingBox?.min.y ?? 0
  const height = (geometry.boundingBox?.max.y ?? 1) - bottom || 1
  const mixed = new Color()

  for (let index = 0; index < position.count; index++) {
    mixed.copy(BLUE_DEEP).lerp(BLUE_LIGHT, MathUtils.smoothstep((position.getY(index) - bottom) / height, 0, 1))
    mixed.toArray(colors, index * 3)
  }

  geometry.setAttribute('color', new BufferAttribute(colors, 3))

  return geometry
}

const CLOUD_STOPS = [new Color('#1f45e6'), new Color('#3f63f0'), new Color('#6f9bff')]

const withCloudRamp = <T extends BufferGeometry>(geometry: T) => {
  geometry.computeBoundingBox()

  const box = geometry.boundingBox
  const position = geometry.getAttribute('position')
  const colors = new Float32Array(position.count * 3)
  const mixed = new Color()

  if (!box) return geometry

  for (let index = 0; index < position.count; index++) {
    const across = (position.getX(index) - box.min.x) / (box.max.x - box.min.x)
    const up = (position.getY(index) - box.min.y) / (box.max.y - box.min.y)
    const share = MathUtils.smoothstep(across * 0.65 + up * 0.35, 0, 1)

    if (share < 0.4) mixed.copy(CLOUD_STOPS[0]).lerp(CLOUD_STOPS[1], share / 0.4)
    else mixed.copy(CLOUD_STOPS[1]).lerp(CLOUD_STOPS[2], (share - 0.4) / 0.6)

    mixed.toArray(colors, index * 3)
  }

  geometry.setAttribute('color', new BufferAttribute(colors, 3))

  return geometry
}

// Satin blue: the gradient under a soft clear coat, for the data itself (the database discs)
const BlueSatin = () => (
  <meshPhysicalMaterial vertexColors roughness={0.3} metalness={0.05} clearcoat={0.8} clearcoatRoughness={0.15} />
)

// Soft white clay under a light clear coat: the hardware's body, tone on tone with the floor, read by its shadows
const WhiteClay = () => {
  // Hooks
  const { clay } = useContext(PaletteContext)

  return <meshPhysicalMaterial color={clay} roughness={0.45} clearcoat={0.5} clearcoatRoughness={0.3} />
}

// Clear glass: the vault round the data, see-through rather than refractive so the blue discs stay crisp
const FrostedGlass = () => (
  <meshPhysicalMaterial
    color='#f4f7ff'
    transparent
    opacity={0.32}
    roughness={0.08}
    clearcoat={1}
    clearcoatRoughness={0.05}
    depthWrite={false}
  />
)

// The cloud: the headline's blue gradient under a hard clear coat, like glossy coloured glass
const CloudGloss = () => <meshPhysicalMaterial vertexColors roughness={0.16} clearcoat={1} clearcoatRoughness={0.05} />

// The logo mark lying on the opening grid, in its brand blue gradient under a hard clear coat
const LogoGloss = () => <meshPhysicalMaterial vertexColors roughness={0.16} clearcoat={1} clearcoatRoughness={0.04} />

// The logo on the cloud's face: pure glossy white, so it reads on the blue like a badge
const LogoWhite = () => (
  <meshPhysicalMaterial
    color='#ffffff'
    emissive='#ffffff'
    emissiveIntensity={0.3}
    roughness={0.2}
    clearcoat={1}
    clearcoatRoughness={0.05}
  />
)

const FloorMaterial = () => {
  // Hooks
  const { floor } = useContext(PaletteContext)

  return <meshPhysicalMaterial color={floor} roughness={0.5} clearcoat={0.35} clearcoatRoughness={0.4} />
}

// Status lights along a server unit's front, as offsets from its centre, and how many the stack has per face
const LED_OFFSETS = [0.2, 0.25, 0.3]
const SERVER_LIGHTS = LED_OFFSETS.length * 3

// The GPU's two fans (their centres along the card) and the angles of each fan's blades
const FAN_OFFSETS = [-0.21, 0.21]
const FAN_BLADES = Array.from({ length: 7 }, (_, blade) => (blade / 7) * Math.PI * 2)

// The gateway's port slots along each face, and the "</>" on its top as bars: x, z, turn, length
const PORT_OFFSETS = [-0.18, -0.06, 0.06, 0.18]

const CODE_BARS: [number, number, number, number][] = [
  [-0.17, -0.045, 0.62, 1],
  [-0.17, 0.045, -0.62, 1],
  [0.17, -0.045, -0.62, 1],
  [0.17, 0.045, 0.62, 1],
  [0, 0, 1.15, 1.45]
]

// One service's hardware, standing on the top of its risen tile
type ServiceObjectProps = {
  kind: ServiceKind
  geometries: Geometries

  // Collects the materials the build animates: the server's and gateway's status lights, the storage's seams
  onLight?: (index: number, material: MeshBasicMaterial | null) => void

  // Collects the GPU's fan rotors, which spin once it stands
  onFan?: (index: number, rotor: Group | null) => void
}

const ServiceObject = ({ kind, geometries, onLight, onFan }: ServiceObjectProps) => {
  if (kind === 'cluster') {
    return (
      <>
        {[0.09, 0.29, 0.49].map((y, unit) => (
          <group key={y} position={[0, y, 0]}>
            <mesh geometry={geometries.serverUnit} castShadow receiveShadow>
              <WhiteClay />
            </mesh>
            {/* A light bar and three status lights on each of the two faces the camera sees */}
            <mesh geometry={geometries.serverLight} position={[-0.06, 0, 0.334]}>
              <meshBasicMaterial color={ACCENT} toneMapped={false} />
            </mesh>
            <mesh geometry={geometries.serverLight} position={[0.334, 0, 0.06]} rotation-y={Math.PI / 2}>
              <meshBasicMaterial color={ACCENT} toneMapped={false} />
            </mesh>
            {/* Each status light blinks on its own beat; the pair on the two faces shares one material */}
            {LED_OFFSETS.map((offset, led) => (
              <group key={offset}>
                <mesh geometry={geometries.led} position={[offset, 0, 0.334]}>
                  <meshBasicMaterial
                    ref={material => onLight?.(unit * LED_OFFSETS.length + led, material)}
                    color={ACCENT}
                    toneMapped={false}
                  />
                </mesh>
                <mesh geometry={geometries.led} position={[0.334, 0, -offset]}>
                  <meshBasicMaterial
                    ref={material => onLight?.(SERVER_LIGHTS + unit * LED_OFFSETS.length + led, material)}
                    color={ACCENT}
                    toneMapped={false}
                  />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </>
    )
  }

  if (kind === 'storage') {
    return (
      <>
        {/* Three blue discs of data with white seams, sealed in a clear glass vault on a white plinth */}
        <mesh geometry={geometries.plinth} position={[0, 0.035, 0]} castShadow receiveShadow>
          <WhiteClay />
        </mesh>
        {[0.15, 0.29, 0.43].map((y, seam) => (
          <group key={y} position={[0, y, 0]}>
            <mesh geometry={geometries.disc}>
              <BlueSatin />
            </mesh>
            {/* The seam lights up as a pulse of data runs up the stack */}
            <mesh geometry={geometries.discRing} position={[0, 0.064, 0]}>
              <meshBasicMaterial ref={material => onLight?.(seam, material)} color='#ffffff' toneMapped={false} />
            </mesh>
          </group>
        ))}
        <mesh geometry={geometries.vault} position={[0, 0.37, 0]} castShadow>
          <FrostedGlass />
        </mesh>
      </>
    )
  }

  if (kind === 'training') {
    return (
      <>
        <mesh geometry={geometries.gpuBody} position={[0, 0.17, 0]} castShadow receiveShadow>
          <WhiteClay />
        </mesh>
        <mesh geometry={geometries.gpuStrip} position={[0, 0.17, 0.326]}>
          <meshBasicMaterial color={ACCENT} toneMapped={false} />
        </mesh>
        <mesh geometry={geometries.gpuStrip} position={[0.446, 0.17, 0]} rotation-y={Math.PI / 2} scale={[0.75, 1, 1]}>
          <meshBasicMaterial color={ACCENT} toneMapped={false} />
        </mesh>
        {FAN_OFFSETS.map((x, fan) => (
          <group key={x} position={[x, 0.34, 0]}>
            <mesh geometry={geometries.fanRing}>
              <meshPhysicalMaterial color='#eef2fb' roughness={0.35} clearcoat={0.6} />
            </mesh>
            <mesh geometry={geometries.fanWell} position={[0, 0.006, 0]}>
              <meshBasicMaterial color='#c9d6fb' toneMapped={false} />
            </mesh>
            <group
              ref={rotor => {
                onFan?.(fan, rotor)
              }}
              position={[0, 0.014, 0]}
            >
              {FAN_BLADES.map(angle => (
                <mesh key={angle} geometry={geometries.fanBlade} rotation-y={angle} position={[0, 0, 0]}>
                  <BlueSatin />
                </mesh>
              ))}
              <mesh geometry={geometries.fanHub}>
                <WhiteClay />
              </mesh>
            </group>
          </group>
        ))}
      </>
    )
  }

  return (
    <>
      <mesh geometry={geometries.gatewayBody} position={[0, 0.22, 0]} castShadow receiveShadow>
        <WhiteClay />
      </mesh>
      {PORT_OFFSETS.map((offset, port) => (
        <group key={offset}>
          <mesh geometry={geometries.gatewayPort} position={[offset, 0.2, 0.316]}>
            <meshBasicMaterial ref={material => onLight?.(port, material)} color={ACCENT} toneMapped={false} />
          </mesh>
          <mesh geometry={geometries.gatewayPort} position={[0.316, 0.2, -offset]} rotation-y={Math.PI / 2}>
            <meshBasicMaterial
              ref={material => onLight?.(PORT_OFFSETS.length + port, material)}
              color={ACCENT}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
      <group position={[0, 0.455, 0]}>
        {CODE_BARS.map(([x, z, angle, length], index) => (
          <mesh
            key={index}
            geometry={geometries.codeBar}
            position={[x, 0, z]}
            rotation-y={angle}
            scale={[length, 1, 1]}
          >
            <BlueSatin />
          </mesh>
        ))}
      </group>
    </>
  )
}

// A socket where a glass tube plugs in: a white cap with a blue core, lying flat on a block's top
const Port = ({ position, geometries }: { position: Vector3; geometries: Geometries }) => {
  return (
    <group position={position}>
      <mesh geometry={geometries.port} castShadow>
        <WhiteClay />
      </mesh>
      <mesh geometry={geometries.portCore}>
        <meshBasicMaterial color={ACCENT} toneMapped={false} />
      </mesh>
    </group>
  )
}

const TUBE_SEGMENTS = 220
const TUBE_SIDES = 16
const CORE_SIDES = 10
const TUBE_RADIUS = 0.08
const CORNER = 0.16

// A path through the given points with each inner corner rounded by a short curve
const roundedPath = (points: Vector3[]) => {
  const path = new CurvePath<Vector3>()
  let from = points[0]

  for (let index = 1; index < points.length - 1; index++) {
    const corner = points[index]
    const before = corner.clone().sub(points[index - 1])
    const after = points[index + 1].clone().sub(corner)
    const radius = Math.min(CORNER, before.length() / 2, after.length() / 2)
    const into = corner.clone().addScaledVector(before.normalize(), -radius)
    const out = corner.clone().addScaledVector(after.normalize(), radius)

    path.add(new LineCurve3(from, into))
    path.add(new QuadraticBezierCurve3(into, corner, out))
    from = out
  }

  path.add(new LineCurve3(from, points[points.length - 1]))

  return path
}

const createTube = (kind: ServiceKind) => {
  const { along, across } = SERVICE_AXES[kind]
  const block = tileAt(kind)
  const near = block.dot(along) - 1
  const at = (distance: number, y: number) => along.clone().multiplyScalar(distance).add(across).setY(y)
  const floor = TUBE_RADIUS - 0.02
  const hubTop = HUB_LIFT + TUBE_RADIUS - 0.02
  const blockTop = SERVICE_LIFT + TUBE_RADIUS - 0.02
  const start = at(near + 0.45, blockTop)

  const path = roundedPath([
    new Vector3(0, 1.12, 0),
    at(0.25, hubTop),
    at(1.5 + TUBE_RADIUS, hubTop),
    at(1.5 + TUBE_RADIUS, floor),
    at(near - TUBE_RADIUS, floor),
    at(near - TUBE_RADIUS, blockTop),
    start
  ])

  return {
    start,
    glass: new TubeGeometry(path, TUBE_SEGMENTS, TUBE_RADIUS, TUBE_SIDES),
    core: new TubeGeometry(path, TUBE_SEGMENTS, TUBE_RADIUS * 0.55, CORE_SIDES)
  }
}

// The liquid inside each tube: one short slug of blue (bright at its head) travelling the whole tube
const createFlowTexture = () => {
  const canvas = document.createElement('canvas')

  canvas.width = 256
  canvas.height = 4

  const context = canvas.getContext('2d')

  if (context) {
    const slug = context.createLinearGradient(0, 0, 36, 0)

    slug.addColorStop(0, 'rgb(31 69 230 / 0)')
    slug.addColorStop(0.2, 'rgb(31 69 230 / 1)')
    slug.addColorStop(0.75, 'rgb(63 99 240 / 1)')
    slug.addColorStop(0.92, 'rgb(190 212 255 / 1)')
    slug.addColorStop(1, 'rgb(111 155 255 / 0)')

    // A faint blue tint along the whole core, so the tube reads as filled glass between the slugs
    context.fillStyle = 'rgb(111 155 255 / 0.22)'
    context.fillRect(0, 0, 256, 4)
    context.fillStyle = slug
    context.fillRect(0, 0, 36, 4)
  }

  const texture = new CanvasTexture(canvas)

  texture.wrapS = RepeatWrapping
  texture.repeat.set(1, 1)
  texture.colorSpace = SRGBColorSpace

  return texture
}

type HubBuildProps = {
  animate: boolean

  // The DOM labels to pin beside each service, moved to their projected spots every frame
  labelsRef: RefObject<(HTMLElement | null)[]>

  // Seconds to wait before the build starts: the opening glide, when it plays
  delay: number
  skipIntro: boolean
}

const HubBuild = ({ animate, labelsRef, delay, skipIntro }: HubBuildProps) => {
  // Hooks
  const { serviceTint } = useContext(PaletteContext)

  // Refs
  const timeRef = useRef(-delay)
  const raisedRef = useRef<InstancedMesh>(null)
  const cloudRef = useRef<Group>(null)
  const introLogoRef = useRef<Group>(null)
  const streaksRef = useRef<InstancedMesh>(null)
  const servicesRef = useRef<(Group | null)[]>([])
  const tubesRef = useRef<(Group | null)[]>([])

  const serverLightsRef = useRef<(MeshBasicMaterial | null)[]>([])
  const gatewayLightsRef = useRef<(MeshBasicMaterial | null)[]>([])
  const seamsRef = useRef<(MeshBasicMaterial | null)[]>([])
  const fansRef = useRef<(Group | null)[]>([])
  const liveClockRef = useRef(0)

  // Each tube core's material, to scroll its own copy of the flow texture
  const flowsRef = useRef<(MeshBasicMaterial | null)[]>([])

  const anchorRef = useRef<Group>(null)

  // Each label's last written screen spot, so a label is only moved when it actually moves
  const placedRef = useRef(new Float32Array(SERVICES.length * 2).fill(Number.NaN))

  // Hooks
  const geometries = useMemo(() => createGeometries(), [])
  const tubes = useMemo(() => SERVICES.map(service => createTube(service.kind)), [])
  const flow = useMemo(() => createFlowTexture(), [])
  const streakTexture = useMemo(() => createStreakTexture(), [])

  // One copy of the flow per tube (they share the image), so each tube's slug runs on its own beat
  const flows = useMemo(
    () =>
      SERVICES.map(() => {
        const copy = flow.clone()

        copy.needsUpdate = true

        return copy
      }),
    [flow]
  )

  const scratch = useMemo(() => ({ dummy: new Object3D(), point: new Vector3(), tint: new Color() }), [])

  useLayoutEffect(
    () => () => {
      const { logo, ...shapes } = geometries

      ;[...Object.values(shapes), ...logo.outline, ...logo.fills].forEach(geometry => geometry.dispose())
      tubes.forEach(tube => {
        tube.glass.dispose()
        tube.core.dispose()
      })
      flow.dispose()
      streakTexture.dispose()
      flows.forEach(copy => copy.dispose())
    },
    [geometries, tubes, flow, flows, streakTexture]
  )

  const handleServerLight = (index: number, material: MeshBasicMaterial | null) => {
    serverLightsRef.current[index] = material
  }

  const handleSeam = (index: number, material: MeshBasicMaterial | null) => {
    seamsRef.current[index] = material
  }

  const handleGatewayLight = (index: number, material: MeshBasicMaterial | null) => {
    gatewayLightsRef.current[index] = material
  }

  const handleFan = (index: number, rotor: Group | null) => {
    fansRef.current[index] = rotor
  }

  useFrame((state, delta) => {
    const raised = raisedRef.current
    const cloud = cloudRef.current

    if (!raised || !cloud) return

    if (skipIntro && timeRef.current < 0) timeRef.current = 0

    timeRef.current = animate ? Math.min(timeRef.current + Math.min(delta, 0.25), BUILT_AT) : BUILT_AT

    const time = Math.max(0, timeRef.current)
    const { dummy, point, tint } = scratch

    // Each tube's slug runs out of the cloud, a quarter of a cycle after the one before it
    if (animate) {
      flowsRef.current.forEach((material, index) => {
        const running = material?.map

        if (running) running.offset.x = (-(state.clock.elapsedTime * 0.3) - index * 0.25 + 100) % 1
      })
    }

    if (animate && time >= LABELS_AT) {
      liveClockRef.current += Math.min(delta, 0.25)

      const clock = liveClockRef.current

      fansRef.current.forEach((rotor, index) => {
        if (rotor) rotor.rotation.y = clock * (7 + index * 0.6)
      })
      gatewayLightsRef.current.forEach((material, index) => {
        const lit = Math.sin(clock * 3.4 + index * 1.9) > -0.2

        material?.color.set(lit ? ACCENT : LIGHT_OFF)
      })
      serverLightsRef.current.forEach((material, index) => {
        const lit = Math.sin(clock * 5.2 + (index % SERVER_LIGHTS) * 2.39) > 0.15

        material?.color.set(lit ? ACCENT : LIGHT_OFF)
      })
      seamsRef.current.forEach((material, index) => {
        const pulse = Math.max(0, Math.sin(clock * 2.6 - index * 0.9)) ** 3

        material?.color.lerpColors(SEAM_REST, SEAM_LIT, pulse)
      })
    }

    const hubUp = easeOutCubic(progress(time, HUB_START, HUB_RISE))

    // The opening's logo and light lines, fading out as the hub begins to rise
    const opening = 1 - hubUp
    const introLogo = introLogoRef.current
    const streaks = streaksRef.current

    if (introLogo) {
      introLogo.visible = opening > 0.01
      introLogo.scale.setScalar(Math.max(0.001, opening))
    }

    if (streaks) {
      streaks.visible = opening > 0.01

      if (streaks.visible) {
        for (let index = 0; index < STREAKS.length; index++) {
          const streak = STREAKS[index]
          const travel = ((streak.phase + state.clock.elapsedTime * streak.speed) % STREAK_SPAN) - STREAK_SPAN / 2
          const along = travel * streak.direction

          dummy.position.set(streak.isAlongX ? along : streak.seam, STREAK_DEPTH, streak.isAlongX ? streak.seam : along)
          dummy.rotation.set(0, (streak.isAlongX ? 0 : -Math.PI / 2) + (streak.direction < 0 ? Math.PI : 0), 0)
          dummy.scale.set(opening, 1, opening)
          dummy.updateMatrix()
          streaks.setMatrixAt(index, dummy.matrix)
        }

        streaks.instanceMatrix.needsUpdate = true
      }
    }

    // Each risen tile grows upward from the floor: taller, its base staying put, so it never floats
    dummy.rotation.set(0, 0, 0)

    for (let index = 0; index < RAISED.length; index++) {
      const tile = RAISED[index]

      const up =
        tile.service < 0
          ? hubUp
          : easeOutCubic(progress(time, SERVICE_START + tile.service * SCENE.serviceStep, SERVICE_RISE))

      const height = TILE_HEIGHT + tile.lift * up

      dummy.position.set(tile.x, -TILE_HEIGHT + height / 2, tile.z)
      dummy.scale.set(1, height / TILE_HEIGHT, 1)
      dummy.updateMatrix()
      raised.setMatrixAt(index, dummy.matrix)

      // A service's block turns light blue as it rises; on the bare opening grid every tile is white
      raised.setColorAt(index, tint.lerpColors(FLOOR_TINT, tile.service < 0 ? FLOOR_TINT : serviceTint, up))
    }

    raised.instanceMatrix.needsUpdate = true

    if (raised.instanceColor) raised.instanceColor.needsUpdate = true

    const cloudUp = easeOutCubic(progress(time, CLOUD_START, CLOUD_RISE))

    cloud.position.y =
      MathUtils.lerp(HUB_LIFT + 0.6, CLOUD_Y, cloudUp) + Math.sin(state.clock.elapsedTime * 1.1) * 0.04 * cloudUp
    cloud.scale.setScalar(MathUtils.lerp(0.5, 1, cloudUp) * CLOUD_SCALE)
    cloud.visible = cloudUp > 0.002

    dummy.scale.set(1, 1, 1)

    for (let index = 0; index < SERVICES.length; index++) {
      const start = SERVICE_START + index * SCENE.serviceStep
      const tileUp = easeOutCubic(progress(time, start, SERVICE_RISE))
      const grown = easeOutCubic(progress(time, start + 0.25, SERVICE_RISE))
      const service = servicesRef.current[index]

      if (service) {
        service.position.y = SERVICE_LIFT * tileUp
        service.scale.set(HARDWARE_SCALE, Math.max(0.001, grown) * HARDWARE_SCALE, HARDWARE_SCALE)
        service.visible = grown > 0.002
      }

      // Each tube grows out of the cloud toward its service, drawing more of its segments from the cloud end
      const drawn = easeInOutSine(progress(time, start + CABLE_START, SCENE.cableDraw))
      const tube = tubes[index]
      const shown = Math.floor(TUBE_SEGMENTS * drawn)

      tube.glass.setDrawRange(0, shown * TUBE_SIDES * 6)
      tube.core.setDrawRange(0, shown * CORE_SIDES * 6)

      const group = tubesRef.current[index]

      if (group) group.visible = drawn > 0.002
    }

    // Each label follows its spot on screen: projected through the turning set and the camera, written only when it moves
    const anchor = anchorRef.current
    const labels = labelsRef.current

    if (anchor && labels) {
      const placed = placedRef.current
      const shown = time >= LABELS_AT ? '1' : '0'

      for (let index = 0; index < SERVICES.length; index++) {
        const label = labels[index]

        if (!label) continue

        anchor.localToWorld(point.copy(LABEL_SPOTS[SERVICES[index].kind])).project(state.camera)

        const x = Math.round((point.x * 0.5 + 0.5) * state.size.width)
        const y = Math.round((-point.y * 0.5 + 0.5) * state.size.height)

        if (x !== placed[index * 2] || y !== placed[index * 2 + 1]) {
          placed[index * 2] = x
          placed[index * 2 + 1] = y
          label.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`
        }

        if (label.style.opacity !== shown) label.style.opacity = shown
      }
    }

    const shadowMap = state.gl.shadowMap

    if (timeRef.current >= BUILT_AT && shadowMap.autoUpdate) {
      shadowMap.autoUpdate = false
      shadowMap.needsUpdate = true
    }
  })

  return (
    <>
      {/* Marks the set's origin, so label spots can be carried through the set's turn to the screen */}
      <group ref={anchorRef} />

      {/* The tiles that rise: the hub's 3×3 block (white) and each service's block (tinted light blue) */}
      <instancedMesh
        ref={raisedRef}
        args={[geometries.tile, undefined, RAISED.length]}
        frustumCulled={false}
        castShadow
        receiveShadow
      >
        <FloorMaterial />
      </instancedMesh>

      {/* The opening: the logo, small and in its own colours, lying flat on the grid's centre tile, square with it */}
      <group ref={introLogoRef} position={[0, 0.03, 0]}>
        <group rotation-x={-Math.PI / 2} scale={INTRO_LOGO_SCALE}>
          {[...geometries.logo.outline, ...geometries.logo.fills].map((geometry, index) => (
            <mesh key={index} geometry={geometry} castShadow>
              <LogoGloss />
            </mesh>
          ))}
        </group>
      </group>

      {/* The opening's blue light lines, running along the gaps between the floor tiles */}
      <instancedMesh ref={streaksRef} args={[geometries.streak, undefined, STREAKS.length]} frustumCulled={false}>
        <meshBasicMaterial map={streakTexture} transparent depthWrite={false} toneMapped={false} />
      </instancedMesh>

      {/* The glossy blue cloud on the hub, the white CloudRail logo standing proud in the middle of its face */}
      <group ref={cloudRef} rotation-y={FACING} visible={false}>
        <group rotation-x={CLOUD_LEAN}>
          <mesh geometry={geometries.cloud} castShadow receiveShadow>
            <CloudGloss />
          </mesh>
          <group position={[0, MARK_Y, CLOUD_FACE_Z + 0.05]}>
            <group scale={MARK_SCALE}>
              {[...geometries.logo.outline, ...geometries.logo.fills].map((geometry, index) => (
                <mesh key={index} geometry={geometry}>
                  <LogoWhite />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>

      {SERVICES.map((service, index) => {
        const { x, z } = tileAt(service.kind)

        return (
          <group
            key={service.kind}
            ref={group => {
              servicesRef.current[index] = group
            }}
            position={[x, 0, z]}
            scale={[1, 0.001, 1]}
            visible={false}
          >
            <ServiceObject
              kind={service.kind}
              geometries={geometries}
              onLight={
                service.kind === 'cluster'
                  ? handleServerLight
                  : service.kind === 'storage'
                    ? handleSeam
                    : service.kind === 'api'
                      ? handleGatewayLight
                      : undefined
              }
              onFan={service.kind === 'training' ? handleFan : undefined}
            />
          </group>
        )
      })}

      {/* The glass tubes from the cloud along the grid seams to each service, liquid running inside, plugged into a port */}
      {tubes.map((tube, index) => (
        <group
          key={index}
          ref={group => {
            tubesRef.current[index] = group
          }}
          visible={false}
        >
          <mesh geometry={tube.core}>
            <meshBasicMaterial
              ref={material => {
                flowsRef.current[index] = material
              }}
              map={flows[index]}
              transparent
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          <mesh geometry={tube.glass}>
            <meshPhysicalMaterial
              color='#eef3ff'
              emissive='#ffffff'
              emissiveIntensity={0.18}
              transparent
              opacity={0.55}
              roughness={0.04}
              clearcoat={1}
              clearcoatRoughness={0.02}
              envMapIntensity={2.2}
              depthWrite={false}
            />
          </mesh>
          <Port position={tube.start} geometries={geometries} />
        </group>
      ))}
    </>
  )
}

const placeFloorTiles = (tiles: InstancedMesh | null) => {
  if (!tiles) return

  const dummy = new Object3D()

  FLOOR.forEach(([x, z], index) => {
    dummy.position.set(x, -TILE_HEIGHT / 2, z)
    dummy.updateMatrix()
    tiles.setMatrixAt(index, dummy.matrix)
  })

  tiles.instanceMatrix.needsUpdate = true
}

// The still floor tiles, as one instanced mesh; always drawn, since three.js caches instanced bounds and the floor fills the view
const FloorTiles = () => {
  // Hooks
  const geometry = useMemo(() => new RoundedBoxGeometry(TILE, TILE_HEIGHT, TILE, 8, 0.1), [])

  useLayoutEffect(() => () => geometry.dispose(), [geometry])

  return (
    <instancedMesh
      ref={placeFloorTiles}
      args={[geometry, undefined, FLOOR.length]}
      frustumCulled={false}
      castShadow
      receiveShadow
    >
      <FloorMaterial />
    </instancedMesh>
  )
}

// The whole set, turned to its resting angle; it does not follow the pointer
const SceneRig = ({ animate, labelsRef, delay, skipIntro }: HubBuildProps) => {
  return (
    <group rotation={[0, MathUtils.degToRad(SCENE.turn), 0]}>
      <FloorTiles />
      <HubBuild animate={animate} labelsRef={labelsRef} delay={delay} skipIntro={skipIntro} />
    </group>
  )
}

const ORBIT_START = new Spherical(ORBIT_END.radius * 0.85, MathUtils.degToRad(26), FACING - MathUtils.degToRad(22))
const CAMERA_TOP = new Vector3().setFromSpherical(ORBIT_START)

const COPY_EDGE = 72 + 544
const SET_GAP = 70
const SET_MARGIN = 60
const SET_HALF_WIDTH = 0.48

const CameraRig = ({ intro, skipIntro }: { intro: boolean; skipIntro: boolean }) => {
  // Refs
  const elapsedRef = useRef(0)
  const appliedRef = useRef({ glide: -1, width: 0, height: 0 })

  // Hooks
  const orbit = useMemo(() => new Spherical(), [])

  useFrame((state, delta) => {
    const { camera, size, scene } = state

    if (!(camera instanceof PerspectiveCamera)) return

    elapsedRef.current += Math.min(delta, 0.25)

    const raw =
      !intro || skipIntro ? 1 : MathUtils.clamp((elapsedRef.current - SCENE.introHold) / SCENE.introMove, 0, 1)

    const glide = easeInOutSine(raw)
    const applied = appliedRef.current

    if (glide === applied.glide && size.width === applied.width && size.height === applied.height) return

    applied.glide = glide
    applied.width = size.width
    applied.height = size.height

    const isWide = size.width >= 1200 && size.width > size.height

    // Distance, tilt and turn ease together, so the camera swings round an arc like a crane instead of cutting across
    orbit.set(
      MathUtils.lerp(ORBIT_START.radius, ORBIT_END.radius, glide),
      MathUtils.lerp(ORBIT_START.phi, ORBIT_END.phi, glide),
      MathUtils.lerp(ORBIT_START.theta, ORBIT_END.theta, glide)
    )
    camera.position.setFromSpherical(orbit)
    camera.lookAt(0, 0.4 * glide, 0)

    const room = (size.width - COPY_EDGE - SET_GAP - SET_MARGIN) / (2 * SET_HALF_WIDTH * size.height)

    camera.zoom = isWide
      ? MathUtils.clamp(Math.min(size.width / 1600, room), 0.7, 1.35)
      : MathUtils.clamp(Math.min(size.width * 0.82, 600) / (size.height * 0.75), 0.4, 1)

    const setCentre = COPY_EDGE + SET_GAP + size.height * SET_HALF_WIDTH * camera.zoom
    const offsetX = isWide ? -(setCentre - size.width / 2) * glide : 0
    const offsetY = (isWide ? -size.height * 0.02 : -size.height * 0.24) * glide

    camera.setViewOffset(size.width, size.height, offsetX, offsetY, size.width, size.height)
    camera.updateProjectionMatrix()

    // Fog sits far away during the top view, so the floor stays crisp, then closes in for depth
    if (scene.fog instanceof Fog) {
      scene.fog.near = MathUtils.lerp(40, 20, glide)
      scene.fog.far = MathUtils.lerp(64, 46, glide)
    }
  })

  return null
}

type HubSceneProps = {
  isActive: boolean
  reduceMotion: boolean

  // Plays the opening glide; when off (or skipped) the camera starts at the angled view
  intro: boolean
  skipIntro: boolean

  // The service labels, rendered by the hero and pinned here to their spots on screen
  labelsRef: RefObject<(HTMLElement | null)[]>

  // Light or dark: picks the studio, floor, hardware and light colours
  theme: ThemeType
}

const HubScene = ({ isActive, reduceMotion, intro, skipIntro, labelsRef, theme }: HubSceneProps) => {
  // Vars
  const palette = PALETTES[theme]
  const animate = !reduceMotion
  const playsIntro = intro && animate

  // The build starts as the glide nears its end, so the copy and the build arrive together
  const buildDelay = playsIntro ? SCENE.introHold + SCENE.introMove * 0.8 : 0

  // A touch more exposure than the default, so the white tiles stay white under ACES tone mapping
  const handleCreated = ({ gl, camera }: RootState) => {
    gl.toneMappingExposure = 1.12
    camera.lookAt(0, 0, 0)
  }

  return (
    <Canvas
      shadows='variance'
      dpr={[1, 1.5]}
      frameloop={reduceMotion ? 'demand' : isActive ? 'always' : 'never'}
      camera={{ position: playsIntro ? CAMERA_TOP.toArray() : CAMERA_FINAL.toArray(), fov: 32 }}
      gl={{ antialias: true }}
      onCreated={handleCreated}
    >
      <CameraRig intro={playsIntro} skipIntro={skipIntro} />
      <color attach='background' args={[palette.studio]} />
      <fog attach='fog' args={[palette.studio, 20, 46]} />
      <ambientLight intensity={palette.ambient} />
      <directionalLight
        position={[-4.5, 8, 4]}
        intensity={palette.key}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-radius={14}
        shadow-blurSamples={24}
        shadow-bias={-0.0005}
      />
      <Environment resolution={256}>
        <Lightformer form='rect' intensity={2.2} position={[0, 6, 2]} scale={[9, 4, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form='rect' intensity={1.6} position={[-5, 2, 3]} scale={[4, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer
          form='rect'
          color='#9fb6ff'
          intensity={1}
          position={[5, 2, -2]}
          scale={[4, 5, 1]}
          rotation-y={-Math.PI / 2}
        />
        <Lightformer form='rect' intensity={0.8} position={[0, 1, 6]} scale={[8, 2, 1]} />
      </Environment>
      <PaletteContext value={palette}>
        <SceneRig animate={animate} labelsRef={labelsRef} delay={buildDelay} skipIntro={skipIntro} />
      </PaletteContext>
    </Canvas>
  )
}

export default HubScene
