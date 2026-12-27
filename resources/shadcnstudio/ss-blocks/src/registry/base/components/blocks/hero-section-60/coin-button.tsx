'use client'

// React Imports
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'

// Data Imports
import { FOCUS } from '@/components/shadcn-studio/blocks/hero-section-60/data'

// Hook Imports
import { useMediaQuery } from '@/components/shadcn-studio/blocks/hero-section-60/hooks'

type CoinButtonProps = {
  label: string
  href: string
  variant?: 'primary' | 'ghost'
  size?: 'md' | 'sm'
  icon?: ReactNode
  className?: string
}

type CoinType = { x: number; y: number; vx: number; vy: number; spin: number; turn: number; r: number; age: number }

const PAD = { left: 120, right: 120, top: 110, bottom: 120 }
const BURST = 12
const FLOOR = 70
const LIFE = 2.2
const SPRITE = 64

let sprites: { face: HTMLCanvasElement; back: HTMLCanvasElement } | null = null

const paintCoin = (withMark: boolean) => {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const r = SPRITE / 2 - 1

  canvas.width = SPRITE
  canvas.height = SPRITE

  if (!ctx) return canvas

  const grad = ctx.createLinearGradient(1, 1, SPRITE - 1, SPRITE - 1)

  grad.addColorStop(0, '#d8bfff')
  grad.addColorStop(0.5, '#9b4dff')
  grad.addColorStop(1, '#4a0f9a')
  ctx.translate(SPRITE / 2, SPRITE / 2)
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2)
  ctx.stroke()

  if (withMark) {
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(-9, 8)
    ctx.lineTo(-2, 0)
    ctx.lineTo(2, 4)
    ctx.lineTo(9, -7)
    ctx.stroke()
  }

  return canvas
}

const getSprites = () => {
  if (!sprites) sprites = { face: paintCoin(true), back: paintCoin(false) }

  return sprites
}

const CoinButton = ({ label, href, variant = 'primary', size = 'md', icon, className }: CoinButtonProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const coinsRef = useRef<CoinType[]>([])
  const frameRef = useRef(0)
  const lastRef = useRef(0)

  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  useEffect(() => () => cancelAnimationFrame(frameRef.current), [])

  const draw = (now: number) => {
    const canvas = canvasRef.current
    const button = buttonRef.current
    const ctx = canvas?.getContext('2d')

    if (!canvas || !button || !ctx) return

    const dt = lastRef.current ? Math.min(0.05, (now - lastRef.current) / 1000) : 1 / 60
    const step = dt * 60
    const ratio = canvas.width / (button.offsetWidth + PAD.left + PAD.right)
    const floor = PAD.top + button.offsetHeight + FLOOR
    const coins = coinsRef.current
    const { face, back } = getSprites()

    lastRef.current = now
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    for (let i = coins.length - 1; i >= 0; i--) {
      const coin = coins[i]

      coin.age += dt
      coin.vy += 0.32 * step
      coin.x += coin.vx * step
      coin.y += coin.vy * step
      coin.spin += coin.turn * step

      if (coin.y > floor - coin.r) {
        coin.y = floor - coin.r
        coin.vy *= -0.42
        coin.vx *= 0.8
        coin.turn *= 0.85
      }

      const alpha = Math.min(1, LIFE - coin.age)

      if (alpha <= 0) {
        coins.splice(i, 1)
        continue
      }

      const turn = Math.cos(coin.spin)
      const width = Math.max(0.12, Math.abs(turn))

      ctx.globalAlpha = alpha
      ctx.setTransform(ratio * width, 0, 0, ratio, coin.x * ratio, coin.y * ratio)
      ctx.drawImage(turn > 0 ? face : back, -coin.r, -coin.r, coin.r * 2, coin.r * 2)

      ctx.globalAlpha = alpha * 0.25 * Math.max(0, 1 - (floor - coin.y) / 80)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.fillStyle = '#830fff'
      ctx.beginPath()
      ctx.ellipse(coin.x, floor + 2, coin.r * width, 2, 0, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.globalAlpha = 1
    frameRef.current = coins.length > 0 ? requestAnimationFrame(draw) : 0

    if (!frameRef.current) lastRef.current = 0
  }

  const handleEnter = () => {
    const canvas = canvasRef.current
    const button = buttonRef.current

    if (reduceMotion || !canvas || !button) return

    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const width = button.offsetWidth

    canvas.width = Math.round((width + PAD.left + PAD.right) * ratio)
    canvas.height = Math.round((button.offsetHeight + PAD.top + PAD.bottom) * ratio)

    const coins = coinsRef.current

    for (let i = 0; i < BURST && coins.length < 36; i++) {
      coins.push({
        x: PAD.left + 14 + Math.random() * (width - 28),
        y: PAD.top + 4,
        vx: (Math.random() - 0.5) * 5,
        vy: -5 - Math.random() * 4,
        spin: Math.random() * 6,
        turn: 0.18 + Math.random() * 0.2,
        r: 6 + Math.random() * 3,
        age: 0
      })
    }

    if (!frameRef.current) frameRef.current = requestAnimationFrame(draw)
  }

  return (
    <Button
      ref={buttonRef}
      variant='ghost'
      render={<a href={href} />}
      nativeButton={false}
      onPointerEnter={handleEnter}
      className={cn(
        FOCUS,
        'group relative gap-2 rounded-[10px] border-0 font-medium text-white transition-[transform,box-shadow,background-color] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] active:not-aria-[haspopup]:translate-y-0',
        variant === 'primary'
          ? 'bg-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.28),inset_0_0_0_1px_rgb(185_139_255/0.5),0_10px_30px_-10px_rgb(131_15_255/0.8)] hover:bg-[#7a0cef] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.3),inset_0_0_0_1px_rgb(201_163_255/0.8),0_14px_40px_-10px_rgb(131_15_255/1)]'
          : 'bg-[#120e1b] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)] hover:bg-[#0d0a14] hover:shadow-[inset_0_0_0_1px_rgb(185_139_255/0.45),0_12px_34px_-14px_rgb(131_15_255/0.7)]',
        size === 'md' ? 'h-12 px-6! text-[15px]' : 'h-10 px-4! text-[14px]',
        'leading-[1.5]',
        className
      )}
    >
      <span className='relative inline-flex items-center gap-2'>
        {icon}
        {label}
      </span>
      <canvas
        ref={canvasRef}
        aria-hidden
        className='pointer-events-none absolute -top-[110px] -left-[120px] z-10 h-[calc(100%+230px)] w-[calc(100%+240px)]'
      />
    </Button>
  )
}

export default CoinButton
