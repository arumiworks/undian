import type { SVGProps } from 'react'

import type { SlabType } from '@/assets/svg/syntra-geometry'

import { CoreDefs, CoreLogo, Fastener, FaceMark, PanelLine, SlabBody, SlabTop } from '@/assets/svg/syntra-core-parts'
import { BASE, CAP, CX, MID, SEAM_GAP, bodyPath, topPath } from '@/assets/svg/syntra-geometry'

const ORANGE = '#FF7A2F'

const SyntraCoreObject = (props: SVGProps<SVGSVGElement>) => {
  const seam: SlabType = {
    half: MID.half - 2,
    radius: MID.radius - 2,
    top: MID.top + MID.depth - 1,
    depth: SEAM_GAP + 1
  }

  const spillDy = BASE.top - MID.top
  const [logoX, logoY] = [CX, CAP.top]

  return (
    <svg viewBox='0 0 1000 1000' role='img' aria-label='The syntra core' {...props}>
      <CoreDefs />

      {/* Base slab, a tray the others sit in. */}
      <SlabBody slab={BASE} />
      <SlabTop slab={BASE} groove={10} />
      <PanelLine slab={BASE} side='left' v={0.3} />
      <PanelLine slab={BASE} side='right' v={0.3} />
      <FaceMark slab={BASE} side='right' u={0.5} v={0.62} w={4.5} h={4.5} fill='url(#sy-slot)' />
      <FaceMark slab={BASE} side='right' u={0.58} v={0.62} w={4.5} h={4.5} fill='url(#sy-slot)' />
      <FaceMark slab={BASE} side='right' u={0.66} v={0.62} w={4.5} h={4.5} fill='url(#sy-slot)' />
      <FaceMark slab={BASE} side='left' u={0.32} v={0.62} w={4.5} h={4.5} fill='url(#sy-slot)' />
      <FaceMark slab={BASE} side='left' u={0.4} v={0.62} w={4.5} h={4.5} fill='url(#sy-slot)' />

      {/* Light from the seam spills onto the tray and out along its own edge. */}
      <g className='animate-[sy-seam_4.8s_ease-in-out_infinite_alternate] motion-reduce:animate-none'>
        <path d={topPath(MID, 4, CX, spillDy)} fill={ORANGE} opacity='0.24' filter='url(#sy-blur-spill)' />
        <path d={bodyPath(seam)} fill={ORANGE} opacity='0.6' filter='url(#sy-blur-glow)' />
      </g>
      <path d={bodyPath(seam)} fill='url(#sy-seam)' />

      {/* Mid slab. */}
      <SlabBody slab={MID} />
      <SlabTop slab={MID} groove={11} />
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

      {/* Cap slab and its inlaid mark. */}
      <SlabBody slab={CAP} />
      <SlabTop slab={CAP} />
      <path d={topPath(CAP, 19)} fill='url(#sy-inlay)' stroke='var(--sy-s1)' strokeWidth='1.2' />
      <path d={topPath(CAP, 20.5)} fill='none' stroke='var(--sy-white)' strokeWidth='1' opacity='0.9' />

      <CoreLogo x={logoX} y={logoY} />
    </svg>
  )
}

export default SyntraCoreObject
