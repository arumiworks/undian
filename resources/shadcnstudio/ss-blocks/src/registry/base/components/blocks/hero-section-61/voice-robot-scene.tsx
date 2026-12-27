'use client'
import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'

import { Canvas, useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { ExtrudeGeometry, MathUtils, Shape } from 'three'
import type { Group, Mesh } from 'three'

import type { VoicePhase } from '@/components/shadcn-studio/blocks/hero-section-61/data'
import { ROBOT } from '@/components/shadcn-studio/blocks/hero-section-61/data'

type Props = {
  phase: VoicePhase
  energyRef: RefObject<number>
  reduceMotion: boolean
}
const WHITE = '#fbfbfd'
const PEARL = '#eceaf2'
const VISOR = '#15142a'

const roundedRect = (width: number, height: number, radius: number) => {
  const x = -width / 2
  const y = -height / 2
  const shape = new Shape()

  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)

  return shape
}

const angleDelta = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from))

const Robot = ({ phase, energyRef, reduceMotion }: Props) => {
  const rootRef = useRef<Group>(null)
  const headRef = useRef<Group>(null)
  const eyesRef = useRef<Group>(null)
  const antennaRef = useRef<Group>(null)
  const leftArmRef = useRef<Group>(null)
  const rightArmRef = useRef<Group>(null)
  const meterRefs = useRef<(Mesh | null)[]>([])
  const pointerRef = useRef({ x: 0, y: 0, active: false })
  const yawRef = useRef(0)

  const screenGeometry = useMemo(() => {
    const geometry = new ExtrudeGeometry(roundedRect(1.06, 0.8, 0.3), {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 8,
      curveSegments: 32
    })

    geometry.translate(0, 0, -0.015)

    return geometry
  }, [])

  const speaking = phase === 'speaking'
  const thinking = phase === 'thinking'
  const listening = phase === 'listening'

  useEffect(() => {
    if (reduceMotion || !window.matchMedia('(pointer: fine)').matches) return

    const handleMove = (event: PointerEvent) => {
      pointerRef.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
        active: true
      }
    }

    const handleLeave = () => {
      pointerRef.current.active = false
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', handleLeave)

    return () => {
      window.removeEventListener('pointermove', handleMove)
      document.documentElement.removeEventListener('pointerleave', handleLeave)
    }
  }, [reduceMotion])

  useFrame(({ clock }, delta) => {
    const root = rootRef.current
    const head = headRef.current

    if (!root || !head) return

    const time = reduceMotion ? 0 : clock.elapsedTime
    const energy = energyRef.current ?? 0
    const pointer = pointerRef.current
    const ease = 1 - Math.exp(-delta * ROBOT.turnSpeed)
    const targetYaw = pointer.active ? pointer.x * Math.PI * ROBOT.turn : Math.sin(time * 0.5) * 0.35
    const targetPitch = pointer.active ? pointer.y * ROBOT.nod : 0

    yawRef.current += angleDelta(yawRef.current, targetYaw) * ease
    root.rotation.y = yawRef.current
    root.rotation.x = MathUtils.lerp(root.rotation.x, targetPitch, ease)
    root.position.y = Math.sin(time * 1.6) * ROBOT.float + energy * 0.08
    const tilt = listening ? 0.12 : thinking ? -0.1 : 0

    head.rotation.z = MathUtils.lerp(head.rotation.z, tilt + Math.sin(time * 0.9) * 0.03, 0.08)
    head.position.y = 0.42 + energy * 0.05

    if (eyesRef.current) {
      const cycle = (time % ROBOT.blinkEvery) / ROBOT.blinkEvery
      const blink = cycle > 0.94 ? 0.12 : 1
      const open = listening ? 1.25 : 1

      eyesRef.current.scale.y = MathUtils.lerp(eyesRef.current.scale.y, blink * open, 0.45)
    }

    if (antennaRef.current) antennaRef.current.position.y = 0.06 + Math.sin(time * 2.4) * 0.03

    meterRefs.current.forEach((bar, index) => {
      if (!bar) return

      const wobble = 0.55 + 0.45 * Math.sin(time * (14 + index * 3))

      bar.scale.y = 0.35 + energy * 2.2 * wobble
    })
    const swing = speaking ? Math.sin(time * 6) * 0.35 * (0.4 + energy) : 0

    if (leftArmRef.current)
      leftArmRef.current.rotation.z = MathUtils.lerp(leftArmRef.current.rotation.z, 0.35 + swing, 0.15)
    if (rightArmRef.current)
      rightArmRef.current.rotation.z = MathUtils.lerp(rightArmRef.current.rotation.z, -0.35 - swing, 0.15)
  })

  return (
    <group ref={rootRef} scale={ROBOT.size}>
      {}
      <group position={[0, -0.44, 0]}>
        <group ref={headRef} position={[0, 0.42, 0]}>
          {}
          <RoundedBox args={[1.6, 1.3, 1.25]} radius={0.46} smoothness={8}>
            <meshPhysicalMaterial color={WHITE} roughness={0.22} clearcoat={1} clearcoatRoughness={0.12} />
          </RoundedBox>

          {}
          <mesh geometry={screenGeometry} position={[0, -0.02, 0.585]}>
            <meshPhysicalMaterial
              color={VISOR}
              emissive={VISOR}
              emissiveIntensity={0.2}
              roughness={0.15}
              clearcoat={1}
              clearcoatRoughness={0.05}
            />
          </mesh>

          <group position={[0, -0.02, 0.665]}>
            <group ref={eyesRef} position={[0, 0.1, 0]}>
              {[-0.22, 0.22].map(x => (
                <mesh key={x} position={[x, 0, 0]}>
                  <capsuleGeometry args={[0.085, 0.13, 6, 16]} />
                  <meshBasicMaterial color='#ffffff' toneMapped={false} />
                </mesh>
              ))}
            </group>

            {}
            {[-0.36, 0.36].map(x => (
              <mesh key={x} position={[x, -0.12, 0]} scale={[1, 0.6, 1]}>
                <circleGeometry args={[0.09, 24]} />
                <meshBasicMaterial color='#ffffff' transparent opacity={0.16} toneMapped={false} />
              </mesh>
            ))}

            {speaking ? (
              <group position={[0, -0.2, 0]}>
                {[-0.07, 0, 0.07].map((x, index) => (
                  <mesh
                    key={x}
                    ref={node => {
                      meterRefs.current[index] = node
                    }}
                    position={[x, 0, 0]}
                  >
                    <capsuleGeometry args={[0.022, 0.08, 4, 8]} />
                    <meshBasicMaterial color='#ffffff' toneMapped={false} />
                  </mesh>
                ))}
              </group>
            ) : thinking ? (
              <group position={[0, -0.2, 0]}>
                {[-0.08, 0, 0.08].map(x => (
                  <mesh key={x} position={[x, 0, 0]}>
                    <circleGeometry args={[0.028, 16]} />
                    <meshBasicMaterial color='#ffffff' toneMapped={false} />
                  </mesh>
                ))}
              </group>
            ) : (
              <mesh position={[0, -0.15, 0]} rotation={[0, 0, Math.PI]}>
                <torusGeometry args={[0.11, 0.026, 8, 24, Math.PI]} />
                <meshBasicMaterial color='#ffffff' toneMapped={false} />
              </mesh>
            )}
          </group>

          {}
          {[-0.84, 0.84].map(x => (
            <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.24, 0.24, 0.16, 32]} />
              <meshPhysicalMaterial color={PEARL} roughness={0.25} clearcoat={1} />
            </mesh>
          ))}

          {}
          <RoundedBox args={[0.7, 0.42, 0.08]} radius={0.04} smoothness={4} position={[0, 0.05, -0.62]}>
            <meshPhysicalMaterial color={PEARL} roughness={0.3} clearcoat={1} />
          </RoundedBox>

          {}
          <mesh position={[0, 0.78, 0]}>
            <cylinderGeometry args={[0.035, 0.045, 0.32, 12]} />
            <meshPhysicalMaterial color='#e4e1f0' roughness={0.4} />
          </mesh>
          <group ref={antennaRef} position={[0, 0.06, 0]}>
            <mesh position={[0, 0.98, 0]}>
              <sphereGeometry args={[0.11, 24, 24]} />
              <meshStandardMaterial color={WHITE} emissive='#ffffff' emissiveIntensity={1.2} toneMapped={false} />
            </mesh>
          </group>
        </group>

        {}
        <group position={[0, -0.5, 0]}>
          <RoundedBox args={[0.92, 0.66, 0.74]} radius={0.3} smoothness={8}>
            <meshPhysicalMaterial color={WHITE} roughness={0.25} clearcoat={1} clearcoatRoughness={0.15} />
          </RoundedBox>
          <mesh position={[0, 0, 0.375]}>
            <circleGeometry args={[0.1, 24]} />
            <meshBasicMaterial color='#ffffff' toneMapped={false} />
          </mesh>

          <group ref={leftArmRef} position={[-0.5, 0.08, 0]} rotation={[0, 0, 0.35]}>
            <mesh position={[0, -0.16, 0]}>
              <capsuleGeometry args={[0.09, 0.2, 6, 12]} />
              <meshPhysicalMaterial color={PEARL} roughness={0.25} clearcoat={1} />
            </mesh>
          </group>
          <group ref={rightArmRef} position={[0.5, 0.08, 0]} rotation={[0, 0, -0.35]}>
            <mesh position={[0, -0.16, 0]}>
              <capsuleGeometry args={[0.09, 0.2, 6, 12]} />
              <meshPhysicalMaterial color={PEARL} roughness={0.25} clearcoat={1} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}

const VoiceRobotScene = (props: Props) => {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.15, 6.4], fov: 30 }}
      gl={{ antialias: true, alpha: true }}
      className='pointer-events-none'
    >
      <ambientLight intensity={0.7} />
      <hemisphereLight args={['#ffffff', '#2a2a3a', 0.9]} />
      <directionalLight position={[-3, 4, 5]} intensity={2.4} />
      <pointLight position={[0, 1, -3]} color='#ffffff' intensity={10} distance={10} />
      <pointLight position={[3, -1.5, 2]} color='#ffffff' intensity={4} distance={8} />
      <Robot {...props} />
    </Canvas>
  )
}

export default VoiceRobotScene
