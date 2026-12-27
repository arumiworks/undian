'use client'

import { useEffect, useRef } from 'react'

import type { ReceiptType } from '@/components/shadcn-studio/blocks/hero-section-73/data'
import { useLatestCallback } from '@/components/shadcn-studio/blocks/hero-section-73/data'
import { createPaperEngine } from '@/components/shadcn-studio/blocks/hero-section-73/paper-engine'
import type { EngineHooksType, PaperEngineType } from '@/components/shadcn-studio/blocks/hero-section-73/paper-engine'
import type { PrintJobType } from '@/components/shadcn-studio/blocks/hero-section-73/receipt-stage'

type PaperSceneProps = EngineHooksType & {
  receipt: ReceiptType
  job: PrintJobType | null
  scale: number
  isActive: boolean

  // WebGL couldn't start: the stage shows the DOM paper instead
  onFail: () => void
}

// Loaded lazily by the stage, so three.js never reaches the server
const PaperScene = ({ receipt, job, scale, isActive, onCut, onGlowOff, onJobDone, onFail }: PaperSceneProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<PaperEngineType | null>(null)
  const startRef = useRef({ receipt, scale, onFail })
  const hooksRef = useRef<EngineHooksType>({ onCut, onGlowOff, onJobDone })

  // The engine calls back through the latest handlers
  useEffect(() => {
    hooksRef.current = { onCut, onGlowOff, onJobDone }
    engineRef.current?.setHooks(hooksRef.current)
  })

  useEffect(() => {
    const container = containerRef.current

    if (!container) return

    const start = startRef.current
    let engine: PaperEngineType

    try {
      engine = createPaperEngine(container, hooksRef.current)
    } catch {
      start.onFail()

      return
    }

    engineRef.current = engine
    engine.setScale(start.scale)
    engine.setReceipt(start.receipt)
    engine.intro()

    // Text drawn before the fonts arrive uses fallbacks; draw again once they are in
    document.fonts.ready.then(() => engine.repaint())

    return () => {
      engineRef.current = null
      engine.dispose()
    }
  }, [])

  // Only a new job starts a print; the receipt that comes with it is read once
  const startPrint = useLatestCallback((next: PrintJobType) => {
    engineRef.current?.print({ id: next.id, duration: next.duration }, receipt)
  })

  // Declared before the receipt effect: a print has to claim the new document before it is painted in place
  useEffect(() => {
    if (job) startPrint(job)
  }, [job, startPrint])

  useEffect(() => {
    engineRef.current?.setReceipt(receipt)
  }, [receipt])

  useEffect(() => {
    engineRef.current?.setScale(scale)
  }, [scale])

  useEffect(() => {
    engineRef.current?.setActive(isActive)
  }, [isActive])

  return <div ref={containerRef} aria-hidden className='pointer-events-none absolute inset-0'></div>
}

export default PaperScene
