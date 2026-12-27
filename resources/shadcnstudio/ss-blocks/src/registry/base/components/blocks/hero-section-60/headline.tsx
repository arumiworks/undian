'use client'

// React Imports
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

// Third-party Imports
import { AnimatePresence, motion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Data Imports
import { DISPLAY, MONO, decodeGlyphs } from '@/components/shadcn-studio/blocks/hero-section-60/data'

// Hook Imports
import { useActive, useMediaQuery } from '@/components/shadcn-studio/blocks/hero-section-60/hooks'

export type HeadlineType = {
  lead: string
  words: { word: string; change: string }[]
  tail: string
  second: string
}

const CYCLE = 3200
const FLICKER = 45

type PlayType = (delay: number, step: number) => void

const useDecode = (ref: RefObject<HTMLElement | null>, reduceMotion: boolean): PlayType => {
  const frameRef = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frameRef.current), [])

  return useCallback(
    (delay, step) => {
      const root = ref.current

      if (!root || reduceMotion) return

      const letters = [...root.querySelectorAll<HTMLElement>('[data-letter]')]
      const settleAt = letters.map((_, i) => delay + i * step + Math.random() * step)
      let start = -1
      let lastFlicker = -1

      cancelAnimationFrame(frameRef.current)
      letters.forEach(letter => {
        letter.dataset.state = 'code'
      })

      const run = (now: number) => {
        if (start < 0) start = now

        const elapsed = now - start
        const flicker = now - lastFlicker > FLICKER

        if (flicker) lastFlicker = now

        let pending = 0

        letters.forEach((letter, i) => {
          if (letter.dataset.state === 'done') return

          const glyph = letter.lastElementChild

          if (elapsed >= settleAt[i]) {
            letter.dataset.state = 'done'

            if (glyph) glyph.textContent = ''

            return
          }

          pending++

          if (flicker && glyph) glyph.textContent = decodeGlyphs[Math.floor(Math.random() * decodeGlyphs.length)]
        })

        if (pending > 0) frameRef.current = requestAnimationFrame(run)
      }

      frameRef.current = requestAnimationFrame(run)
    },
    [ref, reduceMotion]
  )
}

const Letters = ({ text, gradient = false }: { text: string; gradient?: boolean }) => {
  const letters = [...text]

  return letters.map((letter, i) => (
    <span key={`${text}-${i}`} data-letter data-state='done' className='group/letter relative inline-block'>
      <span
        className='transition-opacity duration-[180ms] group-data-[state=code]/letter:opacity-0 group-data-[state=code]/letter:transition-none'
        style={
          gradient
            ? {
                color: `color-mix(in srgb, var(--bm-pink) ${letters.length > 1 ? (i / (letters.length - 1)) * 100 : 0}%, var(--bm-lilac))`
              }
            : undefined
        }
      >
        {letter}
      </span>
      <span
        aria-hidden
        className={cn(
          MONO,
          'absolute inset-0 grid place-items-center text-[0.62em] font-normal tracking-normal text-(--bm-lilac) opacity-0 group-data-[state=code]/letter:opacity-100'
        )}
      />
    </span>
  ))
}

const Word = ({ text, delay, gradient = false }: { text: string; delay: number; gradient?: boolean }) => {
  const wordRef = useRef<HTMLSpanElement>(null)
  const playedRef = useRef(false)

  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const play = useDecode(wordRef, reduceMotion)

  useLayoutEffect(() => {
    play(playedRef.current ? 0 : delay, playedRef.current ? 34 : 26)
    playedRef.current = true
  }, [text, delay, play])

  return (
    <span ref={wordRef} onPointerEnter={() => play(0, 16)} className='inline-block cursor-default whitespace-nowrap'>
      <Letters text={text} gradient={gradient} />
    </span>
  )
}

const sparkPath = (seed: number) => {
  const points = Array.from({ length: 9 }, (_, i) => {
    const wobble = Math.sin(i * 1.9 + seed * 2.3) * 0.28 + Math.sin(i * 3.7 + seed) * 0.12

    return `${(i / 8) * 100},${(0.85 - (i / 8) * 0.6 + wobble * 0.5) * 20}`
  })

  return `M${points.join(' L')}`
}

const CycleWord = ({ words, active }: { words: HeadlineType['words']; active: boolean }) => {
  const [index, setIndex] = useState(0)
  const [held, setHeld] = useState(false)

  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  useEffect(() => {
    if (!active || held || reduceMotion) return

    const timer = window.setInterval(() => setIndex(value => (value + 1) % words.length), CYCLE)

    return () => window.clearInterval(timer)
  }, [active, held, reduceMotion, words.length])

  const current = words[index]

  return (
    <span
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      className='relative inline-block whitespace-nowrap'
    >
      <Word text={current.word} delay={180} gradient />

      <svg
        aria-hidden
        viewBox='0 0 100 20'
        preserveAspectRatio='none'
        className='pointer-events-none absolute inset-x-[0.04em] -bottom-[0.1em] h-[0.2em] w-[calc(100%-0.08em)] overflow-visible'
      >
        <motion.path
          key={index}
          d={sparkPath(index)}
          fill='none'
          strokeWidth={2.2}
          strokeLinecap='round'
          strokeLinejoin='round'
          vectorEffect='non-scaling-stroke'
          className='stroke-(--bm-up)'
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>

      <AnimatePresence mode='popLayout' initial={false}>
        <motion.span
          key={index}
          aria-hidden
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            MONO,
            'pointer-events-none absolute -top-[0.3em] left-1/2 -translate-x-1/2 rounded-full bg-(color:--bm-up)/12 px-[0.5em] py-[0.3em] text-[length:max(11px,0.2em)] font-medium tracking-normal text-(--bm-up) shadow-[inset_0_0_0_1px_rgb(52_211_153/0.3)] sm:right-0 sm:left-auto sm:translate-x-[55%]',
            'leading-none'
          )}
        >
          {current.change}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

const LINE = 'block animate-[bm-line_0.9s_cubic-bezier(0.16,1,0.3,1)_var(--bm-delay,0s)_both]'

const Headline = ({ headline }: { headline: HeadlineType }) => {
  const titleRef = useRef<HTMLHeadingElement>(null)

  const active = useActive(titleRef)

  const { lead, tail, second, words } = headline

  return (
    <h1
      ref={titleRef}
      aria-label={`${lead} ${words[0].word} ${tail} ${second}`}
      className={cn(
        DISPLAY,
        'mt-6 text-[length:clamp(2.4rem,1rem_+_3.9vw,4.1rem)] font-medium tracking-[-0.035em] text-white [text-shadow:0_2px_28px_rgb(10_3_26/0.7)]',
        'leading-[1.02]'
      )}
    >
      <span aria-hidden className='block overflow-hidden pt-[0.32em] pb-[0.16em]'>
        <span className={cn(LINE, '[--bm-delay:140ms]')}>
          {lead.split(' ').map((word, i) => (
            <span key={word}>
              <Word text={word} delay={140 + i * 120} />{' '}
            </span>
          ))}
          <CycleWord words={words} active={active} /> <Word text={tail} delay={420} />
        </span>
      </span>
      <span aria-hidden className='-mt-[0.18em] block overflow-hidden pb-[0.08em]'>
        <span className={cn(LINE, '[--bm-delay:250ms]')}>
          {second.split(' ').map((word, i, all) => (
            <span key={word}>
              <Word text={word} delay={300 + i * 130} />
              {i < all.length - 1 ? ' ' : null}
            </span>
          ))}
        </span>
      </span>
    </h1>
  )
}

export default Headline
