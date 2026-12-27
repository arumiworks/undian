'use client'
import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

import type { VoicePhase } from '@/components/shadcn-studio/blocks/hero-section-61/data'
import { WAVE } from '@/components/shadcn-studio/blocks/hero-section-61/data'
import { useReducedMotion } from '@/components/shadcn-studio/blocks/hero-section-61/hooks'

type Props = {
  phase: VoicePhase
  analyserRef: RefObject<AnalyserNode | null>
  energyRef: RefObject<number>
}

const noise = (index: number, step: number) => {
  const value = Math.sin(index * 12.9898 + step * 78.233) * 43758.5453

  return value - Math.floor(value)
}

const VoiceWaves = ({ phase, analyserRef, energyRef }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const phaseRef = useRef(phase)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    const stage = canvas?.closest<HTMLElement>('[data-sn-stage]')

    if (!canvas || !context || !stage) return

    let width = 0
    let height = 0
    let ratio = 1
    let heights = new Float32Array(0)
    let frame = 0
    let visible = true
    let energy = 0
    let pointerX = 0
    let presence = 0
    let pointerOn = false
    let frequencies = new Uint8Array(0)
    let clearance = 0
    let colours = { left: '#3a6cf6', mid: '#4f86f7', right: '#9cc3fd' }

    const finePointer = window.matchMedia('(pointer: fine)').matches

    const readColours = () => {
      const style = getComputedStyle(stage)
      const read = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback

      colours = {
        left: read('--sn-wave-left', colours.left),
        mid: read('--sn-wave-mid', colours.mid),
        right: read('--sn-wave-right', colours.right)
      }
    }

    const resize = () => {
      const box = canvas.getBoundingClientRect()

      ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = box.width
      height = box.height
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)

      const step = width < 640 ? WAVE.bar * 0.75 + WAVE.gap * 0.8 : WAVE.bar + WAVE.gap

      heights = new Float32Array(Math.max(1, Math.floor(width / step)))
      clearance = (stage.querySelector<HTMLElement>('[data-sn-orb]')?.offsetWidth ?? 0) * 0.32
    }

    const handleMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()

      pointerX = event.clientX - box.left
      pointerOn = true
    }

    const handleLeave = () => {
      pointerOn = false
    }

    const draw = (time: number) => {
      const seconds = reduceMotion && phaseRef.current === 'idle' ? 0 : time / 1000
      const current = phaseRef.current
      const analyser = analyserRef.current
      const count = heights.length
      const slot = width / count
      const barWidth = Math.max(1.5, slot * (WAVE.bar / (WAVE.bar + WAVE.gap)))
      const maxHeight = height * WAVE.height
      const centreY = height / 2
      const step = Math.floor(seconds * 14)

      presence += ((pointerOn && finePointer && !reduceMotion ? 1 : 0) - presence) * 0.08

      if (analyser && current === 'listening') {
        if (frequencies.length !== analyser.frequencyBinCount) frequencies = new Uint8Array(analyser.frequencyBinCount)
        analyser.getByteFrequencyData(frequencies)
      }

      const fill = context.createLinearGradient(0, 0, width, 0)

      fill.addColorStop(0, colours.left)
      fill.addColorStop(0.5, colours.mid)
      fill.addColorStop(1, colours.right)

      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, height)
      context.fillStyle = fill

      let total = 0

      for (let index = 0; index < count; index++) {
        const x = (index + 0.5) * slot
        const distance = Math.abs(x - width / 2) / (width / 2)
        const envelope = 0.3 + 0.7 * Math.exp(-((distance - 0.2) ** 2) / 0.09)
        let target = 0

        if (current === 'idle' || current === 'connecting') {
          const breath = 0.55 + 0.45 * Math.sin(seconds * 1.3 + index * 0.33)

          target = WAVE.idle * breath * envelope
        } else if (current === 'thinking') {
          target = 0.06 + 0.22 * Math.max(0, Math.sin(distance * 16 - seconds * 7)) * (1 - distance)
        } else if (current === 'listening' && analyser) {
          const bin = Math.min(frequencies.length - 1, Math.floor(3 + distance * 70))

          target = Math.max(WAVE.idle * 0.6, (frequencies[bin] / 255) ** 1.4 * 1.25) * envelope
        } else {
          const agent = current === 'speaking'
          const syllables = Math.max(0, Math.sin(seconds * (agent ? 8.5 : 7.2)) * 0.6 + Math.sin(seconds * 3.1) * 0.4)
          const flicker = 0.35 + 0.65 * noise(index, step)

          target = (0.12 + (agent ? 0.78 : 0.5) * syllables * flicker) * envelope
        }

        if (presence > 0.01) {
          const reach = WAVE.pointerReach * (width < 640 ? 0.6 : 1)

          target += WAVE.pointerLift * presence * Math.exp(-((x - pointerX) ** 2) / (2 * (reach / 2) ** 2))
        }

        heights[index] += (Math.min(1, target) - heights[index]) * WAVE.smoothing
        total += heights[index]

        const edge = Math.min(1, (1 - distance) / WAVE.edgeFade)
        const fromRobot = Math.abs(x - width / 2) - clearance
        const behind = clearance ? Math.min(1, Math.max(0, fromRobot / (clearance * 0.5))) : 1
        const barHeight = Math.max(barWidth, heights[index] * maxHeight)

        context.globalAlpha = Math.max(0, edge) * behind * (0.28 + 0.72 * Math.min(1, heights[index] * 2.4))
        context.beginPath()
        context.roundRect(x - barWidth / 2, centreY - barHeight / 2, barWidth, barHeight, barWidth / 2)
        context.fill()
      }

      context.globalAlpha = 1
      energy += (Math.min(1, (total / count) * 2.6) - energy) * 0.12
      energyRef.current = energy
      stage.style.setProperty('--sn-energy', energy.toFixed(3))
    }

    const loop = (time: number) => {
      draw(time)
      frame = visible ? requestAnimationFrame(loop) : 0
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting

      if (visible && !frame) frame = requestAnimationFrame(loop)
    })

    const resizer = new ResizeObserver(resize)

    resize()
    readColours()

    const themeObserver = new MutationObserver(readColours)

    themeObserver.observe(document.documentElement, { attributes: true })
    themeObserver.observe(document.body, { attributes: true })
    resizer.observe(canvas)
    observer.observe(canvas)
    stage.addEventListener('pointermove', handleMove, { passive: true })
    stage.addEventListener('pointerleave', handleLeave)
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      resizer.disconnect()
      themeObserver.disconnect()
      observer.disconnect()
      stage.removeEventListener('pointermove', handleMove)
      stage.removeEventListener('pointerleave', handleLeave)
    }
  }, [analyserRef, energyRef, reduceMotion])

  return <canvas ref={canvasRef} aria-hidden className='absolute inset-0 size-full' />
}

export default VoiceWaves
