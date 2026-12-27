const CDN = 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero'

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Spline+Sans+Mono:wght@500&display=swap'

export const KEYFRAMES = `
@keyframes sl-drift-a{50%{transform:translate(9%,-7%) scale(1.1)}to{transform:translate(-7%,5%) scale(.96)}}
@keyframes sl-drift-b{50%{transform:translate(58%,26%) scale(.88)}to{transform:translate(30%,-6%) scale(1.05)}}
@keyframes sl-beat{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.7)}}
@keyframes sl-sticker-drop{0%{opacity:0;scale:.2;transform:rotate(-50deg)}18%{opacity:1;scale:1.15;transform:rotate(0deg)}30%{scale:1}70%{opacity:1}100%{opacity:0;transform:translateY(-64px) rotate(10deg)}}
@keyframes sl-bob{to{translate:0 -.05em}}
@keyframes sl-lift{0%,55%,100%{transform:rotate(0deg) translateY(0)}20%{transform:rotate(-16deg) translateY(-8%)}35%{transform:rotate(4deg) translateY(0)}}
@keyframes sl-flex{0%,60%,100%{transform:scale(1)}20%{transform:scale(1.22) rotate(-6deg)}35%{transform:scale(1.05)}}
@keyframes sl-flicker{0%,100%{transform:scaleY(1) skewX(0deg)}25%{transform:scaleY(1.14) skewX(-5deg)}50%{transform:scaleY(.94) skewX(3deg)}75%{transform:scaleY(1.08) skewX(-2deg)}}
@keyframes sl-wiggle{25%{transform:rotate(-14deg) scale(1.1)}50%{transform:rotate(10deg) scale(1.1)}75%{transform:rotate(-5deg)}}
@keyframes sl-drop{from{opacity:0;translate:0 -12px}}
@keyframes sl-line{from{translate:0 112%}}
@keyframes sl-pop{from{opacity:0;scale:.2}}
@keyframes sl-rise-left{from{opacity:0;translate:-18px 0}}
@keyframes sl-round-in{from{opacity:0;scale:.4;rotate:-60deg}}
@keyframes sl-spin{to{transform:rotate(360deg)}}
@keyframes sl-side-in{from{opacity:0;translate:0 14%}}
@keyframes sl-fact{from{opacity:0;translate:-50% 10px}}
@keyframes sl-rise{from{opacity:0;translate:0 14px}}
@keyframes sl-tub-in{from{opacity:0;translate:0 18%}}
`

export const SANS = 'font-[family-name:"Inter_Tight",ui-sans-serif,system-ui,sans-serif]'
export const MONO = 'font-[family-name:"Spline_Sans_Mono",ui-monospace,"SF_Mono",Menlo,monospace]'

export const EASE = [0.22, 1, 0.36, 1] as const

export const RISE = 'motion-safe:animate-[sl-rise_0.8s_cubic-bezier(0.22,1,0.36,1)_var(--sl-delay,0s)_both]'

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-solid focus-visible:outline-primary'

export const BUTTON_BASE = `h-auto gap-0 rounded-none border-0 bg-transparent p-0! text-base leading-[1.5] font-normal active:not-aria-[haspopup]:translate-y-0 ${FOCUS}`

export const BUTTON_SM = `h-[38px] rounded-[6px] px-4! text-[13px] font-medium tracking-[-0.01em] transition-[background-color,scale] duration-200 ease-[ease] active:scale-[0.97]`

export const BUTTON_DARK =
  'bg-primary text-[#fbf4ec] shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] hover:bg-(color:--sl-cocoa-hover) hover:text-[#fbf4ec]'

export const BUTTON_LIGHT =
  'bg-(color:--sl-surface) text-foreground shadow-[0_1px_2px_rgb(31_21_16/0.08)] hover:bg-(color:--sl-surface-hover) hover:text-foreground dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_0_0_1px_var(--sl-line),0_10px_24px_-16px_rgb(0_0_0/0.6)]'

type FlavourType = {
  id: string
  name: string
  image: string
  color: string
  nutrition: { kcal: number; carbs: number; sugar: number }
  statement: { strong: string; muted: string }
}

export const BRAND = {
  name: 'setlab',
  product: 'Whey protein'
}

export const NAV = {
  links: [
    { label: 'Shop', href: '#shop' },
    { label: 'Flavours', href: '#flavours' },
    { label: 'Training', href: '#training' },
    { label: 'Athletes', href: '#athletes' }
  ],
  menu: { open: 'Open menu', close: 'Close menu' },
  theme: 'Toggle theme',
  skip: 'Skip to content'
}

export const COPY = {
  headline: { strong: 'Stronger', muted: 'every' },
  sub: 'Clean whey protein that mixes in seconds and helps your muscles recover between sessions.',
  primary: { label: 'Shop now', hover: 'Load your cart', href: '#shop' },
  secondary: { label: 'Find your flavour', hover: 'Try all four', href: '#flavours' },
  login: 'Log in',
  signup: 'Sign up',
  heartRate: 'Heart rate · live',
  heartHint: 'Move to raise it',
  perScoop: 'Per scoop',
  inTub: 'In every tub'
}

export const TRAINING_WORDS = ['session', 'set', 'rep', 'week']

export const FLAVOURS: FlavourType[] = [
  {
    id: 'chocolate',
    name: 'Rich Chocolate',
    image: `${CDN}/setlab-whey-chocolate.webp`,
    color: '#c8713d',
    nutrition: { kcal: 130, carbs: 4, sugar: 1.5 },
    statement: {
      strong: 'Rich Chocolate tastes like a cocoa shake after the gym,',
      muted: ' with 24 g of protein, low sugar and no clumps in your shaker.'
    }
  },
  {
    id: 'vanilla',
    name: 'Vanilla Creme',
    image: `${CDN}/setlab-whey-vanilla.webp`,
    color: '#d9b877',
    nutrition: { kcal: 120, carbs: 3, sugar: 1 },
    statement: {
      strong: 'Vanilla Creme is the smooth one, easy on its own',
      muted: ' or blended with oats, fruit or coffee, at 24 g of protein a scoop.'
    }
  },
  {
    id: 'strawberry',
    name: 'Strawberry Milkshake',
    image: `${CDN}/setlab-whey-strawberry.webp`,
    color: '#ff3d78',
    nutrition: { kcal: 125, carbs: 4, sugar: 2 },
    statement: {
      strong: 'Strawberry Milkshake brings the milkshake back',
      muted: ' without the sugar: 24 g of protein in every scoop, ready in seconds.'
    }
  },
  {
    id: 'mango',
    name: 'Mango Blast',
    image: `${CDN}/setlab-whey-mango.webp`,
    color: '#ffb31a',
    nutrition: { kcal: 125, carbs: 4, sugar: 2 },
    statement: {
      strong: 'Mango Blast is the bright, fruity one',
      muted: ' you will want on a hot day, with 24 g of protein and low sugar.'
    }
  }
]

export const PRODUCT = {
  scoop: 32,
  protein: 24,
  servings: 30,
  weight: '2 lb · 908 g',
  bestTime: 'Within 30 min after training',
  cart: { label: 'Add to cart', added: 'Added' }
}

export const MOTION = {
  depth: 14,
  glowFollow: 90
}

export const HEART = {
  rest: 62,
  max: 162,
  sweep: 4.2,
  effortPerPixel: 2400,
  recovery: 0.35,
  kick: 0.55,
  ink: '#1f1510',
  inkDark: '#f2eae0',
  height: 0.1
}

export const ZONES = [
  { below: 100, label: 'Zone 1 · Warm-up' },
  { below: 120, label: 'Zone 2 · Fat burn' },
  { below: 140, label: 'Zone 3 · Cardio' },
  { below: 155, label: 'Zone 4 · Threshold' },
  { below: Infinity, label: 'Zone 5 · Max' }
]

export const FACTS = [
  { label: '24 G PROTEIN', x: 9 },
  { label: 'LOW SUGAR', x: 24 },
  { label: 'AIDS RECOVERY', x: 76 },
  { label: 'MUSCLE GROWTH', x: 91 }
]

export const GLOW = {
  fade: 1.6,
  drift: 16
}

export const CAROUSEL = {
  spread: 52,
  side: 0.52,
  lift: 3,
  duration: 0.9
}

export const AUTOPLAY = {
  hold: 4.5
}
