'use client'

// React Imports
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { MouseEvent, PointerEvent, ReactNode } from 'react'

// Third-party Imports
import { motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import SyntraCoreObject from '@/assets/svg/syntra-core-object'
import SyntraCoreShadow from '@/assets/svg/syntra-core-shadow'
import SyntraDepthBackdrop from '@/assets/svg/syntra-depth-backdrop'
import SyntraExplodedCore from '@/assets/svg/syntra-exploded-core'
import SyntraOrbitalSystem from '@/assets/svg/syntra-orbital-system'
import SyntraParticles from '@/assets/svg/syntra-particles'
import SyntraTechnicalBackdrop from '@/assets/svg/syntra-technical-backdrop'
import { EXPLODE } from '@/assets/svg/syntra-geometry'
import { StageCards, StageConnectors, StageList } from '@/components/shadcn-studio/blocks/hero-section-57/stages'
import type { StageType } from '@/components/shadcn-studio/blocks/hero-section-57/stages'

type ParallaxLayerProps = {
  x: MotionValue<number>
  y: MotionValue<number>
  reach: number
  children: ReactNode
}

type TiltedProps = {
  rotateX: MotionValue<number>
  rotateY: MotionValue<number>
  children: ReactNode
}

const MOTION = {
  // Maximum tilt of the core toward the cursor, in degrees
  tiltDegrees: 3.5,

  // How far the rings and the backdrop slide against the core, in px
  ringParallax: 12,
  backdropParallax: 5,

  // How visible the orbits stay while the stack is open, from 0 (gone) to 1 (unchanged)
  orbitOpenOpacity: 0.15
}

const subscribeToVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange)

  return () => document.removeEventListener('visibilitychange', onChange)
}

const isPageVisible = () => !document.hidden

const isPageVisibleOnServer = () => true

const ParallaxLayer = ({ x, y, reach, children }: ParallaxLayerProps) => {
  const tx = useTransform(x, value => value * reach)
  const ty = useTransform(y, value => value * reach)

  return (
    <motion.div style={{ x: tx, y: ty }} className='pointer-events-none absolute inset-0'>
      {children}
    </motion.div>
  )
}

const Tilted = ({ rotateX, rotateY, children }: TiltedProps) => {
  return (
    <div className='pointer-events-none absolute inset-0 [perspective:1400px]'>
      <motion.div style={{ rotateX, rotateY }} className='absolute inset-0'>
        <div className='absolute inset-0 animate-[sy-float_var(--sy-float-seconds,6.5s)_ease-in-out_infinite_alternate] motion-reduce:animate-none'>
          {children}
        </div>
      </motion.div>
    </div>
  )
}

const CoreVisual = ({ stages }: { stages: StageType[] }) => {
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState<number | null>(null)
  const [mounted, setMounted] = useState(false)

  const pointerType = useRef('mouse')
  const visualRef = useRef<HTMLDivElement>(null)

  const prefersReduced = useReducedMotion() ?? false

  // The server renders as if motion were allowed; the visitor's setting applies after mount, so hydration agrees
  const reduce = mounted && prefersReduced

  // The margin covers the outer orbit and its beads running a little past the visual's box
  const onScreen = useInView(visualRef, { initial: true, margin: '40px' })
  const pageVisible = useSyncExternalStore(subscribeToVisibility, isPageVisible, isPageVisibleOnServer)

  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const x = useSpring(px, { stiffness: 55, damping: 18, mass: 0.9 })
  const y = useSpring(py, { stiffness: 55, damping: 18, mass: 0.9 })
  const rotateY = useTransform(x, value => value * MOTION.tiltDegrees)

  // 0 = stacked, 1 = apart. One spring drives the plates, connectors, cards and shadow together
  const target = useMotionValue(0)
  const progress = useSpring(target, reduce ? { duration: 0.01 } : EXPLODE.spring)

  const rotateX = useTransform([y, progress], ([value, apart]: number[]) => value * -MOTION.tiltDegrees + apart * 4)
  const restOpacity = useTransform(progress, [0, 0.04], [1, 0])
  const explodedOpacity = useTransform(progress, [0, 0.03], [0, 1])
  const shadowOpacity = useTransform(progress, [0, 1], [1, 0.55])
  const orbitOpacity = useTransform(progress, [0, 0.6], [1, MOTION.orbitOpenOpacity])
  const hintOpacity = useTransform(progress, [0, 0.25], [1, 0])

  // The beads hold still while the stack is open, off screen or in a hidden tab; both halves share it, so they stay in step
  const beadsPaused = open || !onScreen || !pageVisible

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    target.set(open ? 1 : 0)
  }, [open, target])

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== 'mouse') return

    const box = event.currentTarget.getBoundingClientRect()

    px.set(((event.clientX - box.left) / box.width - 0.5) * 2)
    py.set(((event.clientY - box.top) / box.height - 0.5) * 2)
  }

  const handlePointerLeave = () => {
    px.set(0)
    py.set(0)
    setOpen(false)
  }

  // Hovering a card lights its connector and opens the stack, the same as hovering the core
  const handleCardHover = (index: number | null) => {
    setHovered(index)
    if (index !== null && !reduce) setOpen(true)
  }

  // A mouse opens it by hovering the core; touch and keyboard have no hover, so they toggle instead
  const handleCoreClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (event.detail === 0 || pointerType.current !== 'mouse') setOpen(value => !value)
  }

  return (
    <>
      <div
        ref={visualRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className='@container relative -my-[6%] -ml-[12.5%] aspect-square w-[125%] max-w-none animate-[sy-enter_1100ms_cubic-bezier(0.22,1,0.36,1)_250ms_backwards] motion-reduce:animate-none md:mx-auto md:my-0 md:w-full md:max-w-[840px] lg:mx-0 lg:w-[104%] lg:max-w-none'
      >
        <div className='absolute inset-0'>
          <div
            aria-hidden
            className='pointer-events-none absolute inset-[6%] rounded-full bg-[radial-gradient(closest-side,var(--sy-halo),transparent)]'
          />

          <div className='absolute inset-0 [mask-image:linear-gradient(to_right,transparent_0%,#000_14%)] max-lg:[mask-image:none]'>
            <ParallaxLayer x={x} y={y} reach={-MOTION.backdropParallax}>
              <SyntraDepthBackdrop className='absolute inset-0 size-full overflow-visible' />
              <SyntraTechnicalBackdrop className='absolute inset-0 size-full overflow-visible' />
            </ParallaxLayer>
          </div>

          <ParallaxLayer x={x} y={y} reach={MOTION.ringParallax}>
            <motion.div style={{ opacity: orbitOpacity }} className='absolute inset-0'>
              <SyntraOrbitalSystem className='absolute inset-0 size-full overflow-visible' />
              <SyntraParticles
                half='back'
                animate={!reduce}
                paused={beadsPaused}
                className='absolute inset-0 size-full overflow-visible'
              />
            </motion.div>
          </ParallaxLayer>

          <motion.div style={{ opacity: shadowOpacity }} className='absolute inset-0'>
            <SyntraCoreShadow className='pointer-events-none absolute inset-0 size-full overflow-visible' />
          </motion.div>

          <Tilted rotateX={rotateX} rotateY={rotateY}>
            <motion.div style={{ opacity: restOpacity }} className='absolute inset-0'>
              <SyntraCoreObject className='absolute inset-0 size-full overflow-visible' />
            </motion.div>
            <motion.div style={{ opacity: explodedOpacity }} className='absolute inset-0'>
              <SyntraExplodedCore progress={progress} className='absolute inset-0 size-full overflow-visible' />
            </motion.div>
            <StageConnectors stages={stages} progress={progress} active={open && !reduce} hovered={hovered} />
          </Tilted>

          <ParallaxLayer x={x} y={y} reach={MOTION.ringParallax}>
            <motion.div style={{ opacity: orbitOpacity }} className='absolute inset-0'>
              <SyntraParticles
                half='front'
                animate={!reduce}
                paused={beadsPaused}
                className='absolute inset-0 size-full overflow-visible'
              />
            </motion.div>
          </ParallaxLayer>

          <Tilted rotateX={rotateX} rotateY={rotateY}>
            <StageCards stages={stages} progress={progress} open={open} hovered={hovered} onHover={handleCardHover} />
          </Tilted>
        </div>

        <motion.p
          aria-hidden
          style={{ opacity: hintOpacity }}
          className='text-muted-foreground pointer-events-none absolute top-[84%] left-1/2 m-0 flex -translate-x-1/2 items-center gap-1.5 text-[12.5px] whitespace-nowrap'
        >
          <IconPlaceholder
            lucide='MousePointer2Icon'
            tabler='IconPointer'
            hugeicons='Cursor01Icon'
            phosphor='CursorIcon'
            remixicon='RiCursorLine'
            strokeWidth={1.8}
            className='text-primary size-3.5'
          />
          <span className='[@media(hover:none)]:hidden'>Hover to see how it works</span>
          <span className='hidden [@media(hover:none)]:inline'>Tap to see how it works</span>
        </motion.p>

        <button
          type='button'
          aria-expanded={open}
          aria-label='Show how syntra works inside'
          onPointerDown={(event: PointerEvent<HTMLButtonElement>) => {
            pointerType.current = event.pointerType
          }}
          onPointerEnter={(event: PointerEvent<HTMLButtonElement>) => {
            if (event.pointerType === 'mouse' && !reduce) setOpen(true)
          }}
          onClick={handleCoreClick}
          onBlur={() => setOpen(false)}
          className='focus-visible:outline-primary absolute top-[30%] left-[22%] h-[44%] w-[56%] cursor-default rounded-[3rem] focus-visible:outline-2 focus-visible:outline-offset-4'
        />
      </div>
      <StageList stages={stages} reduce={reduce} />
    </>
  )
}

export default CoreVisual
