'use client'

// React Imports
import { memo, useCallback, useRef, useState, useSyncExternalStore } from 'react'

// Third-party Imports
import { AnimatePresence, motion, MotionConfig } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import CookieIntro from '@/components/shadcn-studio/blocks/hero-section-62/cookie-intro'
import Header from '@/components/shadcn-studio/blocks/hero-section-62/header'
import { FlyToCart, ProductModal } from '@/components/shadcn-studio/blocks/hero-section-62/product-modal'
import type { FlightType } from '@/components/shadcn-studio/blocks/hero-section-62/product-modal'
import { HeroSticker, SnackShelf } from '@/components/shadcn-studio/blocks/hero-section-62/shop'

// Data Imports
import {
  BODY,
  COLLECTIONS,
  FALLBACK_FACES,
  FONTS_URL,
  INSET,
  INTRO,
  KEYFRAMES,
  NAV,
  SPOTS,
  STICKERS,
  useReducedMotion,
  WALL
} from '@/components/shadcn-studio/blocks/hero-section-62/data'
import type { ProductType } from '@/components/shadcn-studio/blocks/hero-section-62/data'

const INTRO_SEEN_KEY = 'crunchery-intro-seen'

const subscribe = () => () => {}

// Storage can be blocked (private windows, previews), so it reads as not seen and the intro plays
const readIntroSeen = () => {
  try {
    return INTRO.oncePerSession && sessionStorage.getItem(INTRO_SEEN_KEY) === '1'
  } catch {
    return false
  }
}

const markIntroSeen = () => {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, '1')
  } catch {
    // Blocked storage only means the intro plays again next time
  }
}

type ShopStageProps = {
  section: string
  hasNavigated: boolean
  startDelay: number
  onNavigate: (href: string) => void
  onOpen: (product: ProductType) => void
}

const ShopStage = memo(({ section, hasNavigated, startDelay, onNavigate, onOpen }: ShopStageProps) => {
  const reduceMotion = useReducedMotion()

  const shelves = COLLECTIONS[section] ?? COLLECTIONS[NAV.activeHref]
  const content = STICKERS[section] ?? STICKERS[NAV.activeHref]

  const restock = reduceMotion
    ? {}
    : { exit: { opacity: 0, y: 16, transition: { duration: 0.22, ease: 'easeIn' as const } } }

  return (
    <section id='shop' aria-labelledby='cr-headline' className='scroll-mt-(--cr-nav-space) px-3 sm:px-4 lg:px-5'>
      <div className='relative min-h-[calc(100dvh_-_var(--cr-nav-space))] overflow-hidden xl:min-h-[max(calc(100dvh_-_var(--cr-nav-space)),780px)]'>
        <div
          className={cn(
            INSET,
            'relative flex min-h-[inherit] flex-col gap-y-12 pt-8 pb-12 [--cr-pack:140px] [--cr-tag-w:min(100%,380px)] sm:[--cr-pack:170px] xl:pt-[clamp(24px,4dvh,48px)] xl:[--cr-pack:clamp(136px,calc((max(100dvh_-_var(--cr-nav-space,76px),780px))*0.2),200px)] xl:[--cr-plank:clamp(262px,19.5vw,300px)] xl:[--cr-tag-w:clamp(330px,29vw,430px)]'
          )}
        >
          <div className='pointer-events-none relative z-10 flex justify-center'>
            <HeroSticker
              section={section}
              content={content}
              hasNavigated={hasNavigated}
              onNavigate={onNavigate}
              startDelay={startDelay}
            />
          </div>

          <AnimatePresence mode='wait'>
            <motion.ul
              key={section}
              {...restock}
              aria-label='Snacks on the shelf'
              className='-mx-2 flex flex-wrap justify-center gap-y-8 sm:-mx-4 xl:absolute xl:inset-0 xl:m-0 xl:block'
            >
              {shelves.map((product, index) =>
                product ? (
                  <SnackShelf
                    key={product.id}
                    product={product}
                    spot={SPOTS[index]}
                    index={index}
                    hasNavigated={hasNavigated}
                    startDelay={startDelay}
                    onOpen={onOpen}
                  />
                ) : null
              )}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
})

const HeroSection = () => {
  const [cartCount, setCartCount] = useState(0)
  const [flights, setFlights] = useState<FlightType[]>([])
  const [openProduct, setOpenProduct] = useState<ProductType | null>(null)
  const [section, setSection] = useState(NAV.activeHref)
  const [hasNavigated, setHasNavigated] = useState(false)
  const [introStage, setIntroStage] = useState<'playing' | 'revealed' | 'done'>(INTRO.enabled ? 'playing' : 'done')
  const [heroKey, setHeroKey] = useState(0)

  const cartRef = useRef<HTMLAnchorElement>(null)
  const navBadgeRef = useRef<SVGSVGElement>(null)
  const flightKey = useRef(0)

  const reduceMotion = useReducedMotion()

  // False on the server and while hydrating, so the intro is in the first HTML and leaves once the browser reads it
  const introSeen = useSyncExternalStore(subscribe, readIntroSeen, () => false)

  const showIntro = introStage !== 'done' && !reduceMotion && !introSeen

  const handleAdd = (product: ProductType, from: DOMRect, quantity: number) => {
    const cart = cartRef.current?.getBoundingClientRect()

    if (reduceMotion || !cart) {
      setCartCount(count => count + quantity)

      return
    }

    flightKey.current += 1
    setFlights(current => [
      ...current,
      {
        key: flightKey.current,
        product,
        quantity,
        from: { x: from.x, y: from.y, width: from.width, height: from.height },
        to: { x: cart.x + cart.width / 2, y: cart.y + cart.height / 2 }
      }
    ])
  }

  // Stable, so a flight already in the air isn't restarted when the page re-renders
  const handleLand = useCallback((key: number, quantity: number) => {
    setFlights(current => current.filter(flight => flight.key !== key))
    setCartCount(count => count + quantity)
  }, [])

  const handleNavigate = useCallback((href: string) => {
    setSection(href)
    setHasNavigated(true)
  }, [])

  // Stable, so the intro's timers aren't restarted when the page re-renders
  const handleReveal = useCallback(() => setIntroStage('revealed'), [])

  const handleIntroDone = useCallback(() => {
    markIntroSeen()
    setIntroStage('done')
  }, [])

  // Skipping restarts the hero so its entrance plays straight away instead of waiting out the intro
  const handleSkip = useCallback(() => {
    markIntroSeen()
    setIntroStage('done')
    setHeroKey(key => key + 1)
  }, [])

  const handleOpen = useCallback((product: ProductType) => setOpenProduct(product), [])

  return (
    <MotionConfig reducedMotion='user'>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-62-fallback-faces' precedence='default'>
        {FALLBACK_FACES}
      </style>
      <style href='hero-section-62-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>
      <div className={cn(BODY, WALL, 'text-foreground min-h-dvh antialiased [--cr-nav-space:4.75rem]')}>
        <Header
          cartCount={cartCount}
          cartRef={cartRef}
          badgeRef={navBadgeRef}
          isLogoHidden={showIntro}
          activeHref={section}
          onNavigate={handleNavigate}
        />
        <ShopStage
          key={heroKey}
          section={section}
          hasNavigated={hasNavigated}
          startDelay={0}
          onNavigate={handleNavigate}
          onOpen={handleOpen}
        />
        <ProductModal product={openProduct} onClose={() => setOpenProduct(null)} onAdd={handleAdd} />
        <FlyToCart flights={flights} onLand={handleLand} />
        {showIntro && (
          <CookieIntro onReveal={handleReveal} onDone={handleIntroDone} onSkip={handleSkip} navBadgeRef={navBadgeRef} />
        )}
      </div>
    </MotionConfig>
  )
}

export default HeroSection
