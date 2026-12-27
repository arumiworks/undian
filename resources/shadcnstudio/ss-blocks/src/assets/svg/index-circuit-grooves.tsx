import { useId } from 'react'
import type { SVGProps } from 'react'

type GroovesProps = SVGProps<SVGSVGElement> & {
  viewWidth: number
  viewHeight: number
  paths: string[]
  groove: number
}

const BLEED = 760
const BLEED_TOP = 1900
const BLEED_BOTTOM = 1300

const TUNED_AT = 7

const IndexCircuitGrooves = ({ viewWidth, viewHeight, paths, groove, ...props }: GroovesProps) => {
  const uid = useId().replace(/[^\w-]/g, '')

  const k = groove / TUNED_AT

  return (
    <svg viewBox={`0 0 ${viewWidth} ${viewHeight}`} fill='none' overflow='visible' aria-hidden {...props}>
      <defs>
        <filter
          id={`${uid}carve`}
          filterUnits='userSpaceOnUse'
          x={-BLEED}
          y={-BLEED_TOP}
          width={viewWidth + BLEED * 2}
          height={viewHeight + BLEED_TOP + BLEED_BOTTOM}
          colorInterpolationFilters='sRGB'
        >
          <feGaussianBlur in='SourceAlpha' stdDeviation={1.3 * k} result='soft' />

          <feOffset in='soft' dx={1.1 * k} dy={2.6 * k} result='sunk' />
          <feComposite in='SourceAlpha' in2='sunk' operator='out' result='upperWall' />
          <feFlood className='[flood-color:var(--dfl-shade)]' result='shadeFill' />
          <feComposite in='shadeFill' in2='upperWall' operator='in' result='shade' />

          <feOffset in='soft' dx={-0.6 * k} dy={-1.6 * k} result='raised' />
          <feComposite in='SourceAlpha' in2='raised' operator='out' result='lowerWall' />
          <feFlood className='[flood-color:var(--dfl-glint)]' result='glintFill' />
          <feComposite in='glintFill' in2='lowerWall' operator='in' result='glint' />

          <feOffset in='SourceAlpha' dx={0.6 * k} dy={1.3 * k} result='lipShift' />
          <feComposite in='lipShift' in2='SourceAlpha' operator='out' result='lipEdge' />
          <feFlood className='[flood-color:var(--dfl-lip)]' result='lipFill' />
          <feComposite in='lipFill' in2='lipEdge' operator='in' result='lip' />

          <feMerge>
            <feMergeNode in='lip' />
            <feMergeNode in='SourceGraphic' />
            <feMergeNode in='glint' />
            <feMergeNode in='shade' />
          </feMerge>
        </filter>
      </defs>

      <g filter={`url(#${uid}carve)`}>
        {paths.map(d => (
          <path
            key={d}
            d={d}
            strokeWidth={groove}
            strokeLinecap='round'
            strokeLinejoin='round'
            className='stroke-(--dfl-groove)'
          />
        ))}
      </g>
    </svg>
  )
}

export default IndexCircuitGrooves
