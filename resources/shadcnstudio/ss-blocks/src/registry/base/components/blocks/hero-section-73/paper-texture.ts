import { DOCUMENT, TAX_RATE, formatMoney } from '@/components/shadcn-studio/blocks/hero-section-73/data'
import type { ReceiptType } from '@/components/shadcn-studio/blocks/hero-section-73/data'

import { BRAND_MARKS, MARK_RADIUS } from '@/assets/svg/billforge-brand-mark'
import type { BrandId } from '@/assets/svg/billforge-brand-mark'
import { QR_SIZE, qrModules } from '@/assets/svg/billforge-qr'

/**
 * The texture covers the paper from its cut edge (at the slot) down, in design px. Pixels per design px is
 * `scale`, so the print stays sharp when the camera brings the paper close
 */
export const TEXTURE = {
  width: 440,
  length: 1024,

  // Texture pixels per design px: about what the screen shows, so the print isn't blurred by downsampling
  scale: typeof window === 'undefined' || window.devicePixelRatio < 1.5 ? 1.6 : 2.6,

  // Where the printed content starts below the cut edge, and its side margin
  top: 52,
  margin: 28
}

const INK = {
  ink: '#1b1c18',
  soft: 'rgba(27, 28, 24, 0.78)',
  grey: '#77756c',
  rule: '#cfccc1',
  lime: '#e1f0c4',
  limeSoft: '#56663a'
}

const SANS = '"Inter", ui-sans-serif, system-ui, sans-serif'
const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace'

type Ctx = CanvasRenderingContext2D

const setFont = (ctx: Ctx, weight: number, size: number, family: string, tracking = 0) => {
  ctx.font = `${weight} ${size}px ${family}`
  ctx.letterSpacing = `${tracking}px`
}

const fit = (ctx: Ctx, text: string, max: number) => {
  if (ctx.measureText(text).width <= max) return text

  let cut = text

  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > max) cut = cut.slice(0, -1)

  return `${cut}…`
}

const dashes = (ctx: Ctx, x: number, y: number, width: number, alpha = 1) => {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = INK.rule

  for (let offset = 0; offset < width; offset += 7) ctx.fillRect(x + offset, y, Math.min(3.5, width - offset), 1)

  ctx.restore()
}

const label = (ctx: Ctx, text: string, x: number, y: number, align: CanvasTextAlign = 'left', color = INK.grey) => {
  setFont(ctx, 500, 8, MONO, 1.3)
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.fillText(text.toUpperCase(), x, y)
  ctx.textAlign = 'left'
}

// A brand's own logo mark on its tile, from the same path data as the DOM receipt's SVG
const markTile = (ctx: Ctx, brand: BrandId, x: number, y: number, size: number) => {
  const mark = BRAND_MARKS[brand]
  const [boxX, boxY, boxWidth, boxHeight] = mark.viewBox
  const inner = size * (1 - mark.inset * 2)
  const scale = inner / Math.max(boxWidth, boxHeight)

  ctx.beginPath()
  ctx.roundRect(x, y, size, size, size * MARK_RADIUS)
  ctx.fillStyle = mark.tile
  ctx.fill()

  if (mark.edge) {
    ctx.beginPath()
    ctx.roundRect(x + 0.5, y + 0.5, size - 1, size - 1, size * MARK_RADIUS - 0.5)
    ctx.strokeStyle = mark.edge
    ctx.lineWidth = 1
    ctx.stroke()
  }

  ctx.save()
  ctx.translate(
    x + size * mark.inset + (inner - boxWidth * scale) / 2 - boxX * scale,
    y + size * mark.inset + (inner - boxHeight * scale) / 2 - boxY * scale
  )
  ctx.scale(scale, scale)

  const gradients = new Map<string, CanvasGradient>()

  for (const spec of mark.gradients ?? []) {
    const gradient =
      spec.type === 'linear'
        ? ctx.createLinearGradient(spec.from[0], spec.from[1], spec.to[0], spec.to[1])
        : ctx.createRadialGradient(spec.center[0], spec.center[1], 0, spec.center[0], spec.center[1], spec.radius)

    for (const [offset, color] of spec.stops) gradient.addColorStop(offset, color)
    gradients.set(spec.id, gradient)
  }

  const paint = (value: string) => (value.startsWith('@') ? (gradients.get(value.slice(1)) ?? INK.ink) : value)

  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  for (const shape of mark.shapes) {
    const path = new Path2D(shape.d)

    ctx.globalAlpha = shape.opacity ?? 1

    if (shape.fill) {
      ctx.fillStyle = paint(shape.fill)
      ctx.fill(path)
    }

    if (shape.stroke) {
      ctx.strokeStyle = paint(shape.stroke)
      ctx.lineWidth = shape.width ?? 1
      ctx.stroke(path)
    }
  }

  ctx.restore()
}

// Keep in step with the DOM ReceiptDocument. Coordinates are design px from the cut edge; the canvas is TEXTURE.scale
// times larger
export const drawReceipt = (canvas: HTMLCanvasElement, receipt: ReceiptType): number => {
  const ctx = canvas.getContext('2d')!
  const left = TEXTURE.margin
  const width = TEXTURE.width - TEXTURE.margin * 2
  const right = left + width
  const half = left + width / 2

  ctx.setTransform(TEXTURE.scale, 0, 0, TEXTURE.scale, 0, 0)
  ctx.clearRect(0, 0, TEXTURE.width, TEXTURE.length)
  ctx.textBaseline = 'alphabetic'

  let y = TEXTURE.top

  markTile(ctx, 'motionuikit', left, y, 24)
  setFont(ctx, 700, 15, SANS, -0.45)
  ctx.fillStyle = INK.ink
  ctx.fillText(DOCUMENT.merchant, left + 33, y + 11)
  label(ctx, DOCUMENT.merchantSite, left + 33, y + 23)
  setFont(ctx, 700, 11, MONO, 2.6)
  ctx.textAlign = 'right'
  ctx.fillText(receipt.tag.toUpperCase(), right + 2.6, y + 11)
  ctx.textAlign = 'left'
  label(ctx, `№ ${receipt.number}`, right, y + 23, 'right')

  y += 38
  ctx.fillStyle = INK.ink
  ctx.fillRect(left, y, width, 1.4)
  y += 28

  markTile(ctx, receipt.showcase.mark, left, y + 2, 46)
  label(ctx, receipt.showcase.kind, left + 58, y + 10)
  setFont(ctx, 700, 30, SANS, -1.1)
  ctx.fillStyle = INK.ink
  ctx.fillText(fit(ctx, receipt.showcase.name, width - 58 - 132), left + 57, y + 40)
  setFont(ctx, 400, 10.5, SANS)
  ctx.fillStyle = INK.grey
  ctx.fillText(fit(ctx, receipt.showcase.note, width - 58 - 132), left + 58, y + 57)

  label(ctx, receipt.amountLabel, right, y + 10, 'right')
  setFont(ctx, 700, 30, SANS, -1.1)
  ctx.fillStyle = INK.ink
  ctx.textAlign = 'right'
  ctx.fillText(formatMoney(receipt.total, 2), right + 1, y + 40)
  setFont(ctx, 400, 10.5, SANS)
  ctx.fillStyle = INK.grey
  ctx.fillText(`${receipt.dateLabel} ${receipt.dueOn}`, right, y + 57)
  ctx.textAlign = 'left'
  y += 86

  dashes(ctx, left, y, width)
  y += 20

  for (const [x, term, value] of [
    [left, 'Billed to', receipt.client],
    [half + 12, 'Issued', receipt.issuedOn]
  ] as const) {
    label(ctx, term, x, y + 6)
    setFont(ctx, 500, 12.5, SANS, -0.1)
    ctx.fillStyle = INK.ink
    ctx.fillText(fit(ctx, value, width / 2 - 20), x, y + 23)
  }

  y += 42
  dashes(ctx, left, y, width)
  y += 10

  receipt.items.forEach((item, index) => {
    if (index > 0) dashes(ctx, left + 38, y, width - 38, 0.45)

    markTile(ctx, item.mark, left, y + 9, 26)
    setFont(ctx, 600, 13.5, SANS, -0.25)
    ctx.fillStyle = INK.ink
    ctx.fillText(fit(ctx, item.name, width - 38 - 80), left + 38, y + 21)
    ctx.textAlign = 'right'
    ctx.fillText(formatMoney(item.amount), right, y + 21)
    ctx.textAlign = 'left'
    setFont(ctx, 400, 10.5, SANS)
    ctx.fillStyle = INK.grey
    ctx.fillText(fit(ctx, item.plan, width - 38 - 80), left + 38, y + 35)
    y += 46
  })

  dashes(ctx, left, y, width)
  y += 14

  const rows: [string, number][] = [['Subtotal', receipt.subtotal]]

  if (receipt.discountLabel) rows.push([receipt.discountLabel, -receipt.discount])
  if (receipt.tax > 0) rows.push([`Tax · ${Math.round(TAX_RATE * 100)}%`, receipt.tax])

  for (const [term, value] of rows) {
    setFont(ctx, 400, 12, SANS)
    ctx.fillStyle = INK.soft
    ctx.fillText(term, left + 38, y + 11)
    setFont(ctx, 600, 12, SANS)
    ctx.fillStyle = INK.ink
    ctx.textAlign = 'right'
    ctx.fillText(value < 0 ? `−${formatMoney(-value)}` : formatMoney(value), right, y + 11)
    ctx.textAlign = 'left'
    y += 21
  }

  y += 7
  ctx.beginPath()
  ctx.roundRect(left, y, width, 46, 10)
  ctx.fillStyle = INK.lime
  ctx.fill()
  ctx.strokeStyle = 'rgba(150, 180, 90, 0.22)'
  ctx.lineWidth = 1
  ctx.stroke()
  label(ctx, receipt.totalLabel, left + 14, y + 27, 'left', INK.limeSoft)
  setFont(ctx, 700, 22, SANS, -0.6)
  ctx.fillStyle = INK.ink
  ctx.textAlign = 'right'
  ctx.fillText(formatMoney(receipt.total, 2), right - 14, y + 31)
  ctx.textAlign = 'left'
  y += 46 + 26

  const modules = qrModules(receipt.payUrl)
  const cell = 52 / QR_SIZE

  ctx.fillStyle = '#202019'

  for (const [x, top] of modules) ctx.fillRect(left + x * cell, y + top * cell, cell + 0.05, cell + 0.05)

  setFont(ctx, 700, 9.5, MONO, 1.5)
  ctx.fillStyle = INK.ink
  ctx.fillText(receipt.payCall.toUpperCase(), left + 68, y + 13)
  setFont(ctx, 500, 12.5, SANS, -0.1)
  ctx.fillText(receipt.payUrl, left + 68, y + 31)
  setFont(ctx, 500, 7.5, MONO, 3.4)
  ctx.fillStyle = INK.grey
  ctx.fillText('POWERED BY BILLFORGE', left + 68, y + 47)
  y += 52 + 34

  ctx.fillStyle = '#d4d1c7'
  ctx.beginPath()
  ctx.arc(left + 2.5, y, 2.5, 0, Math.PI * 2)
  ctx.arc(right - 2.5, y, 2.5, 0, Math.PI * 2)
  ctx.fill()

  for (let offset = 10; offset < width - 10; offset += 9) ctx.fillRect(left + offset, y - 0.5, 5, 1)

  setFont(ctx, 400, 8.5, MONO, 0.5)
  ctx.fillStyle = 'rgba(119, 117, 108, 0.8)'
  ctx.textAlign = 'center'
  ctx.fillText('THANK YOU FOR BUILDING WITH MOTIONUIKIT', half, y + 22)
  ctx.textAlign = 'left'

  // Where the print ends, so a download can stop there
  return y + 48
}

// The paper's colour in the shader, so the download looks like the strip
const DOWNLOAD_PAPER = '#f7f5ef'

/**
 * Saves the document as a PNG: the same drawing the paper prints, on paper-coloured ground and cut where the print
 * ends. Runs as the blade cuts, under a second after the visitor's click
 */
export const downloadReceipt = (receipt: ReceiptType) => {
  const print = document.createElement('canvas')

  print.width = Math.round(TEXTURE.width * TEXTURE.scale)
  print.height = Math.round(TEXTURE.length * TEXTURE.scale)

  const end = Math.min(TEXTURE.length, drawReceipt(print, receipt))
  const sheet = document.createElement('canvas')
  const ctx = sheet.getContext('2d')

  if (!ctx) return

  sheet.width = print.width
  sheet.height = Math.round(end * TEXTURE.scale)
  ctx.fillStyle = DOWNLOAD_PAPER
  ctx.fillRect(0, 0, sheet.width, sheet.height)
  ctx.drawImage(print, 0, 0)

  sheet.toBlob(blob => {
    if (!blob) return

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `${receipt.number}.png`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }, 'image/png')
}
