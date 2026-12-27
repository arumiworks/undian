'use client'

// React Imports
import { useCallback, useEffect, useRef } from 'react'
import type { RefObject } from 'react'

// Third-party Imports
import { m, useMotionValue, useSpring, useTransform } from 'motion/react'
import type { MotionStyle, MotionValue } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Data Imports
import { LETTER } from '@/components/shadcn-studio/blocks/hero-section-58/data'

const REACH = 320
const PULL = 16

const AWAY = -100000

const SPRING = { stiffness: 150, damping: 13, mass: 0.8 }

type CentreType = { x: number; y: number }

const pullOf = (px: number, py: number, centre: CentreType | undefined, axis: 'x' | 'y') => {
  if (!centre) return 0

  const dx = px - centre.x
  const dy = py - centre.y
  const distance = Math.hypot(dx, dy)

  if (distance <= 0 || distance >= REACH) return 0

  return ((axis === 'x' ? dx : dy) / distance) * (1 - distance / REACH) ** 2 * PULL
}

type LetterProps = {
  letter: string
  index: number

  pointerX: MotionValue<number>
  pointerY: MotionValue<number>

  centres: RefObject<CentreType[]>

  register: (index: number, node: HTMLSpanElement | null) => void
}

const Letter = ({ letter, index, pointerX, pointerY, centres, register }: LetterProps) => {
  const pullX = useTransform(() => pullOf(pointerX.get(), pointerY.get(), centres.current[index], 'x'))
  const pullY = useTransform(() => pullOf(pointerX.get(), pointerY.get(), centres.current[index], 'y'))
  const x = useSpring(pullX, SPRING)
  const y = useSpring(pullY, SPRING)

  const style = { x, y, '--or-float-delay': `${index * -0.45}s` } as MotionStyle

  return (
    <m.span ref={node => register(index, node)} className={cn(LETTER, 'inline-block')} style={style} aria-hidden>
      {letter}
    </m.span>
  )
}

type GravityWordProps = {
  word: string

  interactive: boolean
}

const GravityWord = ({ word, interactive }: GravityWordProps) => {
  const wordRef = useRef<HTMLSpanElement>(null)
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([])
  const centres = useRef<CentreType[]>([])
  const staleRef = useRef(true)

  const pointerX = useMotionValue(AWAY)
  const pointerY = useMotionValue(AWAY)

  const register = useCallback((index: number, node: HTMLSpanElement | null) => {
    letterRefs.current[index] = node
  }, [])

  useEffect(() => {
    const element = wordRef.current

    if (!interactive || !element) return

    const markStale = () => {
      staleRef.current = true
    }

    const measure = () => {
      centres.current = letterRefs.current.map(letter => {
        if (!letter) return { x: AWAY, y: AWAY }

        const rect = letter.getBoundingClientRect()
        const shift = new DOMMatrixReadOnly(getComputedStyle(letter).transform.replace('none', ''))

        return {
          x: rect.left + window.scrollX + rect.width / 2 - shift.m41,
          y: rect.top + window.scrollY + rect.height / 2 - shift.m42
        }
      })
      staleRef.current = false
    }

    const handleMove = (event: PointerEvent) => {
      if (staleRef.current) measure()

      pointerX.set(event.clientX + window.scrollX)
      pointerY.set(event.clientY + window.scrollY)
    }

    const handleLeave = () => {
      pointerX.set(AWAY)
      pointerY.set(AWAY)
    }

    const observer = new ResizeObserver(markStale)

    observer.observe(element)
    window.addEventListener('resize', markStale)
    window.addEventListener('scroll', markStale, { passive: true })
    document.fonts?.ready.then(markStale)
    window.addEventListener('pointermove', handleMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', handleLeave)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', markStale)
      window.removeEventListener('scroll', markStale)
      window.removeEventListener('pointermove', handleMove)
      document.documentElement.removeEventListener('pointerleave', handleLeave)
    }
  }, [interactive, pointerX, pointerY])

  return (
    <span ref={wordRef} className='inline-block'>
      <span className='sr-only'>{word}</span>
      {Array.from(word).map((letter, index) => (
        <Letter
          key={index}
          letter={letter}
          index={index}
          pointerX={pointerX}
          pointerY={pointerY}
          centres={centres}
          register={register}
        />
      ))}
    </span>
  )
}

export default GravityWord
