'use client'

import type { ReactNode, SVGProps } from 'react'

import type { MotionValue } from 'motion/react'
import { motion, useTransform } from 'motion/react'

import type { SlabType } from '@/assets/svg/syntra-geometry'

import { CoreDefs, CoreLogo, Fastener, FaceMark, PanelLine, SlabBody, SlabTop } from '@/assets/svg/syntra-core-parts'
import {
  AI_PLATE,
  PLATE_SLABS,
  plateProgress,
  plateScale,
  plateY,
  BASE,
  CAP,
  CX,
  FACE_MATRIX,
  MID,
  SEAM_GAP,
  bodyPath,
  project,
  topPath
} from '@/assets/svg/syntra-geometry'

const ORANGE = '#FF7A2F'

const clamp = (v: number) => Math.min(1, Math.max(0, v))

const SKIRT = [0, 4, 0, 10, 10]

type PlateProps = {
  index: number
  progress: MotionValue<number>
  children: ReactNode
}

const Plate = ({ index, progress, children }: PlateProps) => {
  const y = useTransform(progress, v => plateY(index, v))
  const scale = useTransform(progress, v => plateScale(index, v))
  const apart = useTransform(progress, v => plateProgress(index, v))
  const shadow = useTransform(apart, v => v * 0.16)

  const slab = PLATE_SLABS[index]
  const skirt = SKIRT[index]

  return (
    <motion.g style={{ y, scale }}>
      {/* A soft shadow the plate casts on the one below it as they part. */}
      {index > 0 && (
        <motion.path
          d={topPath(slab, -6, CX, slab.depth + 34)}
          fill='var(--sy-sh1)'
          filter='url(#sy-blur-spill)'
          style={{ opacity: shadow }}
        />
      )}
      {skirt > 0 && (
        <motion.g style={{ opacity: apart }}>
          <SlabBody slab={{ ...slab, top: slab.top + slab.depth - 1, depth: skirt + 1 }} />
        </motion.g>
      )}
      {children}
    </motion.g>
  )
}

type PlateNumberProps = { slab: SlabType; n: number; main?: boolean }

const PlateNumber = ({ slab, n, main = false }: PlateNumberProps) => {
  const k = slab.half * 0.56
  const [x, y] = project(k, k, CX, slab.top)
  const plane = `matrix(${FACE_MATRIX.top} 0 0) rotate(-45)`
  const label = String(n).padStart(2, '0')

  const text = {
    textAnchor: 'middle' as const,
    dominantBaseline: 'central' as const,
    fontSize: 25,
    fontWeight: 500,
    letterSpacing: 2.5
  }

  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`} aria-hidden>
      <text {...text} transform={`translate(0 0.9) ${plane}`} fill='var(--sy-white)' opacity='0.95'>
        {label}
      </text>
      <text {...text} transform={plane} fill={main ? '#FF8C4D' : 'var(--sy-num)'}>
        {label}
      </text>
    </g>
  )
}

const AiEmphasis = ({ progress }: { progress: MotionValue<number> }) => {
  const on = useTransform(progress, v => clamp((v - 0.5) / 0.4))
  const rim = useTransform(on, v => v * 0.9)
  const halo = useTransform(on, v => v * 0.55)
  const spill = useTransform(halo, v => v * 0.35)

  return (
    <g transform={`translate(${CX} ${MID.top}) matrix(${FACE_MATRIX.top} 0 0)`}>
      <motion.circle r='86' fill={ORANGE} filter='url(#sy-blur-spill)' style={{ opacity: spill }} />
      <motion.circle r='56' fill='none' stroke={ORANGE} strokeWidth='1.4' style={{ opacity: rim }} />
      <motion.circle
        r='38'
        fill='none'
        stroke={ORANGE}
        strokeWidth='1'
        strokeDasharray='3 6'
        style={{ opacity: halo }}
      />
      <motion.circle r='9' fill={ORANGE} style={{ opacity: rim }} />
    </g>
  )
}

type SyntraExplodedCoreProps = SVGProps<SVGSVGElement> & { progress: MotionValue<number> }

const SyntraExplodedCore = ({ progress, ...props }: SyntraExplodedCoreProps) => {
  const strongGlow = useTransform(progress, v => clamp((v - 0.4) / 0.5) * 0.6)

  const seam = { half: MID.half - 2, radius: MID.radius - 2, top: MID.top + MID.depth - 1, depth: SEAM_GAP + 1 }

  const inlay = (slab: (typeof PLATE_SLABS)[number]) => (
    <>
      <path d={topPath(slab, 19)} fill='url(#sy-inlay)' stroke='var(--sy-s1)' strokeWidth='1.2' />
      <path d={topPath(slab, 20.5)} fill='none' stroke='var(--sy-white)' strokeWidth='1' opacity='0.9' />
    </>
  )

  return (
    <svg viewBox='0 0 1000 1000' aria-hidden {...props}>
      <CoreDefs />

      <Plate index={0} progress={progress}>
        <SlabBody slab={PLATE_SLABS[0]} />
        <SlabTop slab={PLATE_SLABS[0]} groove={10} />
        <PlateNumber slab={PLATE_SLABS[0]} n={1} />
        <FaceMark slab={BASE} side='right' u={0.5} v={0.62} w={4.5} h={4.5} fill='url(#sy-slot)' />
        <FaceMark slab={BASE} side='right' u={0.58} v={0.62} w={4.5} h={4.5} fill='url(#sy-slot)' />
        <FaceMark slab={BASE} side='right' u={0.66} v={0.62} w={4.5} h={4.5} fill='url(#sy-slot)' />
        <FaceMark slab={BASE} side='left' u={0.32} v={0.62} w={4.5} h={4.5} fill='url(#sy-slot)' />
        <FaceMark slab={BASE} side='left' u={0.4} v={0.62} w={4.5} h={4.5} fill='url(#sy-slot)' />
      </Plate>

      <Plate index={1} progress={progress}>
        <SlabBody slab={PLATE_SLABS[1]} />
        <SlabTop slab={PLATE_SLABS[1]} groove={10} />
        <PlateNumber slab={PLATE_SLABS[1]} n={2} />
        <PanelLine slab={BASE} side='left' v={0.3} />
        <PanelLine slab={BASE} side='right' v={0.3} />
      </Plate>

      <Plate index={AI_PLATE} progress={progress}>
        <g className='animate-[sy-seam_4.8s_ease-in-out_infinite_alternate] motion-reduce:animate-none'>
          <path d={topPath(MID, 4, CX, BASE.top - MID.top)} fill={ORANGE} opacity='0.24' filter='url(#sy-blur-spill)' />
          <path d={bodyPath(seam)} fill={ORANGE} opacity='0.6' filter='url(#sy-blur-glow)' />
        </g>
        <motion.path d={bodyPath(seam)} fill={ORANGE} filter='url(#sy-blur-glow)' style={{ opacity: strongGlow }} />
        <path d={bodyPath(seam)} fill='url(#sy-seam)' />
        <SlabBody slab={MID} />
        <SlabTop slab={MID} groove={11} />
        <PlateNumber slab={MID} n={3} main />
        <PanelLine slab={MID} side='left' v={0.78} />
        <PanelLine slab={MID} side='right' v={0.78} />
        <FaceMark slab={MID} side='left' u={0.62} v={0.42} w={34} h={7.5} fill='url(#sy-slot)' />
        <FaceMark slab={MID} side='left' u={0.34} v={0.42} w={5} h={5} fill='url(#sy-slot)' />
        <FaceMark slab={MID} side='left' u={0.42} v={0.42} w={5} h={5} fill='url(#sy-slot)' />
        <FaceMark slab={MID} side='right' u={0.44} v={0.42} w={5} h={5} fill='url(#sy-slot)' />
        <FaceMark slab={MID} side='right' u={0.52} v={0.42} w={5} h={5} fill='url(#sy-slot)' />
        <FaceMark slab={MID} side='right' u={0.68} v={0.42} w={22} h={4.5} fill='url(#sy-slot)' />
        <g className='animate-[sy-seam_4.8s_ease-in-out_infinite_alternate] motion-reduce:animate-none'>
          <FaceMark slab={MID} side='left' u={0.2} v={0.42} w={7} h={2.6} fill={ORANGE} glow />
        </g>
        <Fastener slab={MID} x={0} y={-MID.half + 28} />
        <Fastener slab={MID} x={-MID.half + 28} y={0} />
        <Fastener slab={MID} x={MID.half - 28} y={0} />
        <Fastener slab={MID} x={0} y={MID.half - 28} />
        <AiEmphasis progress={progress} />
      </Plate>

      <Plate index={3} progress={progress}>
        <SlabBody slab={PLATE_SLABS[3]} />
        <SlabTop slab={PLATE_SLABS[3]} />
        {inlay(PLATE_SLABS[3])}
        <PlateNumber slab={PLATE_SLABS[3]} n={4} />
      </Plate>

      <Plate index={4} progress={progress}>
        <SlabBody slab={PLATE_SLABS[4]} />
        <SlabTop slab={PLATE_SLABS[4]} />
        {inlay(CAP)}
        <CoreLogo x={CX} y={CAP.top} />
      </Plate>
    </svg>
  )
}

export default SyntraExplodedCore
