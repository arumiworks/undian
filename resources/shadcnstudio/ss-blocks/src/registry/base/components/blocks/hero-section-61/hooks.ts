'use client'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { SESSION, USE_CASES } from '@/components/shadcn-studio/blocks/hero-section-61/data'
import type { VoicePhase } from '@/components/shadcn-studio/blocks/hero-section-61/data'

export type CaptionType = {
  speaker: 'you' | 'agent'
  text: string
  live: boolean
}
export const useMediaQuery = (query: string) =>
  useSyncExternalStore(
    onChange => {
      const list = window.matchMedia(query)

      list.addEventListener('change', onChange)

      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false
  )

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')

const SPEECH_LEVEL = 0.035

export const useVoiceSession = () => {
  const [phase, setPhase] = useState<VoicePhase>('idle')
  const [useCaseId, setUseCaseId] = useState(USE_CASES[0].id)
  const [caption, setCaption] = useState<CaptionType | null>(null)
  const [typed, setTyped] = useState(0)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const contextRef = useRef<AudioContext | null>(null)
  const timersRef = useRef<number[]>([])
  const runRef = useRef(0)
  const useCase = USE_CASES.find(item => item.id === useCaseId) ?? USE_CASES[0]

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(id => {
      window.clearTimeout(id)
      window.clearInterval(id)
    })
    timersRef.current = []
  }, [])

  const releaseMic = useCallback(() => {
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    analyserRef.current = null
    contextRef.current?.close().catch(() => undefined)
    contextRef.current = null
  }, [])

  const later = (fn: () => void, ms: number) => {
    timersRef.current.push(window.setTimeout(fn, ms))
  }

  const typeOut = (text: string, done: () => void) => {
    let count = 0

    setTyped(0)

    const id = window.setInterval(() => {
      count += 1
      setTyped(count)

      if (count >= text.length) {
        window.clearInterval(id)
        done()
      }
    }, SESSION.typeSpeed)

    timersRef.current.push(id)
  }

  const answer = (run: number, scenario: typeof useCase) => {
    if (run !== runRef.current) return

    releaseMic()
    setPhase('thinking')

    later(() => {
      if (run !== runRef.current) return

      setPhase('speaking')
      setCaption({ speaker: 'agent', text: scenario.reply, live: false })
      typeOut(scenario.reply, () => later(() => run === runRef.current && setPhase('idle'), 900))
    }, SESSION.thinkTime)
  }

  const watchMic = (run: number, scenario: typeof useCase) => {
    const analyser = analyserRef.current

    if (!analyser) return

    const samples = new Float32Array(analyser.fftSize)
    const started = performance.now()
    let heard = false
    let quietSince = 0

    const id = window.setInterval(() => {
      analyser.getFloatTimeDomainData(samples)

      const level = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length)
      const now = performance.now()

      if (level > SPEECH_LEVEL) {
        heard = true
        quietSince = 0
      } else if (heard && !quietSince) {
        quietSince = now
      }

      const finished = heard && quietSince && now - quietSince > SESSION.silenceEnd

      if (finished || now - started > SESSION.listenMax) {
        window.clearInterval(id)
        answer(run, scenario)
      }
    }, 60)

    timersRef.current.push(id)
  }

  const openMic = async () => {
    if (!SESSION.useMicrophone || !navigator.mediaDevices?.getUserMedia) return false

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true }
      })

      const context = new AudioContext()
      const analyser = context.createAnalyser()

      analyser.fftSize = 512
      analyser.smoothingTimeConstant = 0.72
      context.createMediaStreamSource(stream).connect(analyser)

      streamRef.current = stream
      contextRef.current = context
      analyserRef.current = analyser

      return true
    } catch {
      return false
    }
  }

  const stop = useCallback(() => {
    runRef.current += 1
    clearTimers()
    releaseMic()
    setPhase('idle')
  }, [clearTimers, releaseMic])

  const start = async (scenarioId = useCaseId) => {
    const scenario = USE_CASES.find(item => item.id === scenarioId) ?? USE_CASES[0]

    stop()

    const run = runRef.current

    setUseCaseId(scenario.id)
    setCaption(null)
    setPhase('connecting')

    const live = await openMic()

    if (run !== runRef.current) {
      releaseMic()

      return
    }

    setPhase('listening')

    if (live) {
      setCaption({ speaker: 'you', text: '', live: true })
      watchMic(run, scenario)

      return
    }

    setCaption({ speaker: 'you', text: scenario.user, live: false })
    typeOut(scenario.user, () => later(() => answer(run, scenario), 500))
  }

  const toggle = () => {
    if (phase === 'idle') {
      start()
    } else {
      stop()
    }
  }

  useEffect(() => stop, [stop])

  return { phase, useCase, caption, typed, analyserRef, start, stop, toggle }
}
