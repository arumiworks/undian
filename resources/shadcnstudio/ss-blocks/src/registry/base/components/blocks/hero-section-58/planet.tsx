'use client'

// React Imports
import { Component, lazy, Suspense, useEffect, useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'

const LazyPlanetScene = lazy(() => import('@/components/shadcn-studio/blocks/hero-section-58/planet-scene'))

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError = () => ({ failed: true })

  render = () => (this.state.failed ? null : this.props.children)
}

const IDLE_TIMEOUT = 1200

const PlanetStage = (props: ComponentProps<typeof LazyPlanetScene>) => {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const hasIdle = typeof window.requestIdleCallback === 'function'
    let idle = 0

    const start = () => {
      idle = hasIdle
        ? window.requestIdleCallback(() => setReady(true), { timeout: IDLE_TIMEOUT })
        : window.setTimeout(() => setReady(true), 200)
    }

    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })

    return () => {
      window.removeEventListener('load', start)

      if (hasIdle) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
    }
  }, [])

  return ready ? (
    <SceneBoundary>
      <Suspense fallback={null}>
        <LazyPlanetScene {...props} />
      </Suspense>
    </SceneBoundary>
  ) : null
}

export default PlanetStage
