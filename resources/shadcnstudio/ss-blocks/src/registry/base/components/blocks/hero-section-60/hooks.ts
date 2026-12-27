import { useEffect, useState, useSyncExternalStore } from 'react'
import type { RefObject } from 'react'

import { MARKETS } from '@/components/shadcn-studio/blocks/hero-section-60/data'

let btc = MARKETS[0].price
const listeners = new Set<() => void>()

export const setBtcPrice = (price: number) => {
  btc = price
  listeners.forEach(listener => listener())
}

const subscribeToPrice = (listener: () => void) => {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export const useBtcPrice = () =>
  useSyncExternalStore(
    subscribeToPrice,
    () => btc,
    () => MARKETS[0].price
  )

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

const subscribeToVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange)

  return () => document.removeEventListener('visibilitychange', onChange)
}

export const useActive = (ref: RefObject<Element | null>) => {
  const [isOnScreen, setIsOnScreen] = useState(false)

  const isTabVisible = useSyncExternalStore(
    subscribeToVisibility,
    () => !document.hidden,
    () => true
  )

  useEffect(() => {
    const element = ref.current

    if (!element) return

    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting))

    observer.observe(element)

    return () => observer.disconnect()
  }, [ref])

  return isOnScreen && isTabVisible
}
