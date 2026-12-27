const LEAF = 'M11 0H19A3 3 0 0 1 22 3V11A11 11 0 0 1 11 22H3A3 3 0 0 1 0 19V11A11 11 0 0 1 11 0Z'

const TURNS = [0, 90, 180, 270]
const OPACITY = [1, 0.9, 0.8, 0.9]

type SyntraLeavesProps = { fill: string; fades?: boolean; stroke?: string }

const SyntraLeaves = ({ fill, fades = false, stroke }: SyntraLeavesProps) => {
  return (
    <>
      {TURNS.map((turn, i) => (
        <path
          key={turn}
          d={LEAF}
          transform={`rotate(${turn}) translate(-25 -25)`}
          fill={fill}
          stroke={stroke}
          strokeWidth={stroke ? 0.6 : undefined}
          opacity={fades ? OPACITY[i] : 1}
        />
      ))}
    </>
  )
}

export default SyntraLeaves
