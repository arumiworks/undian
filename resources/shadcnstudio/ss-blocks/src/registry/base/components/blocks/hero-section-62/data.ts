import { useSyncExternalStore } from 'react'
import type { CSSProperties } from 'react'

export type CssVarsType = CSSProperties & Record<`--${string}`, string | number>

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=DM+Sans:opsz,wght@9..40,400..700&family=Bagel+Fat+One&display=swap'

// A <style> rather than registry CSS, which can't hold an @font-face rule next to its other keys
export const FALLBACK_FACES = `
@font-face { font-family: 'Crunchery Body Fallback'; src: local('Arial'); size-adjust: 94.65%; ascent-override: 104.6%; descent-override: 32.75%; line-gap-override: 0%; }
`

export const KEYFRAMES = `
@keyframes cr-sway{0%{rotate:0deg}25%{rotate:3deg}50%{rotate:-2deg}75%{rotate:1deg}100%{rotate:0deg}}
`

export const DISPLAY = 'font-[family-name:"Bagel_Fat_One","Cooper_Black",ui-rounded,ui-sans-serif,system-ui,sans-serif]'
export const BODY = 'font-[family-name:"DM_Sans","Crunchery_Body_Fallback",ui-sans-serif,system-ui,sans-serif]'
export const MARKER = 'font-[family-name:"Caveat","Comic_Sans_MS",cursive]'

export const FRAME = 'px-3 sm:px-4 lg:px-5'
export const INSET = 'px-5 sm:px-8 lg:px-14'

export const BUTTON_BASE =
  'h-auto gap-0 border-0 text-base font-normal active:not-aria-[haspopup]:translate-y-0 focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid'

export const WALL =
  'bg-(color:--cr-mortar) bg-[radial-gradient(70%_55%_at_50%_8%,rgb(255_255_250/0.6),transparent_70%),radial-gradient(120%_60%_at_50%_120%,rgb(90_50_15/0.05),transparent_70%),url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27120%27%20height=%2760%27%3E%3Cg%20fill=%27%23fffefb%27%3E%3Crect%20x=%271.5%27%20y=%271.5%27%20width=%2757%27%20height=%2727%27%20rx=%272%27%20fill-opacity=%27.97%27/%3E%3Crect%20x=%2761.5%27%20y=%271.5%27%20width=%2757%27%20height=%2727%27%20rx=%272%27%20fill-opacity=%27.92%27/%3E%3Crect%20x=%27-28.5%27%20y=%2731.5%27%20width=%2757%27%20height=%2727%27%20rx=%272%27%20fill-opacity=%27.94%27/%3E%3Crect%20x=%2731.5%27%20y=%2731.5%27%20width=%2757%27%20height=%2727%27%20rx=%272%27%20fill-opacity=%271%27/%3E%3Crect%20x=%2791.5%27%20y=%2731.5%27%20width=%2757%27%20height=%2727%27%20rx=%272%27%20fill-opacity=%27.93%27/%3E%3C/g%3E%3C/svg%3E)] dark:bg-[radial-gradient(70%_55%_at_50%_8%,rgb(255_236_200/0.07),transparent_70%),radial-gradient(120%_60%_at_50%_120%,rgb(0_0_0/0.4),transparent_70%),url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27120%27%20height=%2760%27%3E%3Cg%20fill=%27%23171310%27%3E%3Crect%20x=%271.5%27%20y=%271.5%27%20width=%2757%27%20height=%2727%27%20rx=%272%27%20fill-opacity=%27.97%27/%3E%3Crect%20x=%2761.5%27%20y=%271.5%27%20width=%2757%27%20height=%2727%27%20rx=%272%27%20fill-opacity=%27.85%27/%3E%3Crect%20x=%27-28.5%27%20y=%2731.5%27%20width=%2757%27%20height=%2727%27%20rx=%272%27%20fill-opacity=%27.9%27/%3E%3Crect%20x=%2731.5%27%20y=%2731.5%27%20width=%2757%27%20height=%2727%27%20rx=%272%27%20fill-opacity=%271%27/%3E%3Crect%20x=%2791.5%27%20y=%2731.5%27%20width=%2757%27%20height=%2727%27%20rx=%272%27%20fill-opacity=%27.88%27/%3E%3C/g%3E%3C/svg%3E)] bg-size-[auto,auto,120px_60px] lg:bg-size-[auto,auto,144px_72px]'

export const SHELF =
  "relative block h-[26px] before:absolute before:inset-x-0 before:top-0 before:h-[9px] before:bg-[linear-gradient(var(--cr-wood-top),#c8955f)] before:[clip-path:polygon(1.5%_0,98.5%_0,100%_100%,0_100%)] before:content-[''] after:absolute after:inset-x-0 after:top-[9px] after:bottom-0 after:rounded-b-[3px] after:bg-[repeating-linear-gradient(91deg,rgb(255_255_255/0.06)_0_3px,transparent_3px_11px,rgb(60_30_0/0.08)_11px_12px,transparent_12px_27px),linear-gradient(var(--cr-wood),var(--cr-wood-edge))] after:shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_20px_22px_-14px_rgb(40_34_0/0.5),0_40px_50px_-26px_rgb(40_34_0/0.35)] after:content-['']"

export const SPOT =
  'xl:absolute xl:top-(--cr-y) xl:left-(--cr-x) xl:w-(--cr-plank) xl:origin-[50%_calc(var(--cr-pack)*var(--cr-size))] xl:[translate:-50%_calc(-1*var(--cr-pack)*var(--cr-size))] xl:[rotate:var(--cr-tilt)] xl:p-0'

export const IMAGE_BASE = 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero'

const photo = (name: string, width: number, height: number) => ({
  src: `${IMAGE_BASE}/crunchery-${name}.webp?width=${width}&format=auto`,
  width,
  height
})

export type PacketKindType = 'pouch' | 'bag' | 'box'

export type PacketColorsType = {
  base: string
  band: string
  accent: string
  ink: string
}

export type ProductType = {
  id: string
  name: string
  flavor: string
  weight: string
  description: string
  details: string[]
  price: number
  kind: PacketKindType
  word: string
  colors: PacketColorsType
  size: number

  image?: { src: string; width: number; height: number }
  note?: string
  shadow?: boolean
  sink?: number
}

export const NAV = {
  logo: 'crunchery',
  links: [
    { label: 'Shop all', href: '#shop' },
    { label: 'Bundles', href: '#bundles' },
    { label: 'New drops', href: '#new' }
  ],
  cartHref: '#cart',
  activeHref: '#shop'
}

export type StickerContentType = {
  tint: string
  eyebrow: string
  headline: [string, string]
  body: string
  cta: { label: string; href: string }
  secondary: { label: string; href: string }
}
export const STICKERS: Record<string, StickerContentType> = {
  '#shop': {
    tint: '#8fd3bd',
    eyebrow: 'Fresh drop · 120+ snacks',
    headline: ['Crave it.', 'Grab it.'],
    body: 'Crunchy, sweet and spicy packs from small-batch makers, packed fresh and at your door tomorrow.',
    cta: { label: 'Shop snacks', href: '#shop' },
    secondary: { label: 'Build a box', href: '#bundles' }
  },
  '#bundles': {
    tint: '#f6cf6a',
    eyebrow: 'Trios · Save $1.90',
    headline: ['Pick three.', 'Save more.'],
    body: 'Three flavours boxed together for less than buying singles, with free delivery.',
    cta: { label: 'Shop bundles', href: '#bundles' },
    secondary: { label: 'Gift a box', href: '#gift' }
  },
  '#new': {
    tint: '#f4afbd',
    eyebrow: 'Just landed',
    headline: ['Fresh out', 'the oven.'],
    body: 'Seven new collections, from Ube Coconut to Pumpkin Spice. Small batches, so they go fast.',
    cta: { label: 'Shop new', href: '#new' },
    secondary: { label: 'Get alerts', href: '#alerts' }
  }
}

export const STICKER = {
  tilt: -2
}

export const RIBBON = {
  label: 'Free delivery over $25'
}

export const ENTRANCE = {
  tagDelay: 0.15,
  tagDuration: 0.8,
  packetDelay: 0.7,
  packetStagger: 0.16,
  packetDuration: 0.9
}

export const INTRO = {
  enabled: true,
  oncePerSession: true,
  bites: [0.6, 0.95, 1.3],
  biteDuration: 0.18,
  crumbFall: 0.7,
  crumble: 1.6,
  logo: 1.72,
  exit: 2.5,
  exitDuration: 0.6
}

export const FLY = {
  duration: 1,
  lift: 170,
  endScale: 0.3,
  maxStart: 180
}

export const SPOTS = [
  { x: 12, y: 22, tilt: 0 },
  { x: 16, y: 54, tilt: 0 },
  { x: 27, y: 86, tilt: 0 },
  { x: 50, y: 87, tilt: 0 },
  { x: 73, y: 86, tilt: 0 },
  { x: 84, y: 54, tilt: 0 },
  { x: 88, y: 22, tilt: 0 }
]

export type SpotType = (typeof SPOTS)[number]
export const PRIORITY_SPOT = 3

const INK = '#1f1a17'
const CREAM = '#fff4dc'

const COOKIE_DETAILS = ['12 g protein', '4 g fiber', 'No artificial flavors']
const BUNDLE_DETAILS = ['3 flavours', 'Save $1.90', 'Free delivery']

type CookieInput = Pick<ProductType, 'id' | 'name' | 'flavor' | 'description' | 'image' | 'sink'> & {
  tint: string
  note?: string
}

const cookieBox = ({ tint, ...product }: CookieInput): ProductType => ({
  weight: '6 cookies',
  details: COOKIE_DETAILS,
  price: 4.95,
  kind: 'box',
  word: 'COOKIES',
  colors: { base: tint, band: CREAM, accent: '#c98b4a', ink: INK },
  size: 0.9,
  ...product
})

const bundle = ({ tint, ...product }: CookieInput): ProductType => ({
  weight: '3 boxes · 18 cookies',
  details: BUNDLE_DETAILS,
  price: 12.95,
  kind: 'box',
  word: 'TRIO',
  colors: { base: tint, band: CREAM, accent: '#c98b4a', ink: INK },
  size: 0.82,
  ...product
})

const LEMON_BLUEBERRY = cookieBox({
  id: 'lemon-blueberry-cookies',
  name: 'Lemon Blueberry',
  flavor: 'Lemon & blueberry',
  description: 'Zesty lemon cookies bursting with juicy blueberries, bright and buttery with a soft, crumbly bite.',
  image: photo('lemon-blueberry-box', 323, 365),
  tint: '#f6d867'
})

const DOUBLE_CHOCOLATE = cookieBox({
  id: 'double-chocolate-cookies',
  name: 'Double Chocolate',
  flavor: 'Double chocolate',
  description: 'Dark cocoa dough packed with melting chocolate chunks, for the deepest chocolate hit on the shelf.',
  image: photo('double-chocolate-box', 321, 345),
  tint: '#6b3a2a'
})

const MATCHA_WHITE_CHOC = cookieBox({
  id: 'matcha-white-choc-cookies',
  name: 'Matcha White Choc',
  flavor: 'Matcha & white chocolate',
  description: 'Earthy matcha cookies dotted with creamy white chocolate chunks, mellow, sweet and a little grown-up.',
  image: photo('matcha-white-choc-box', 320, 345),
  tint: '#a9cf7a'
})

const CHOCOLATE_CHIP = cookieBox({
  id: 'chocolate-chip-cookies',
  name: 'Chocolate Chip Cookies',
  flavor: 'Chocolate chip',
  description: 'Chunky cookies loaded with dark chocolate chips, baked crisp at the edge and soft in the middle.',
  image: photo('chocolate-chip-box', 756, 640),
  tint: '#f6c25e',
  sink: 0.032
})

const COCONUT_CHOCOLATE = cookieBox({
  id: 'coconut-chocolate-cookies',
  name: 'Coconut Chocolate',
  flavor: 'Coconut & chocolate',
  description: 'Toasted coconut and dark chocolate chips baked into a golden cookie that tastes like a beach holiday.',
  image: photo('coconut-chocolate-box', 317, 366),
  tint: '#9fd6e4'
})

const OATMEAL_RAISIN = cookieBox({
  id: 'oatmeal-raisin-cookies',
  name: 'Oatmeal Raisin',
  flavor: 'Oats & raisins',
  description: 'Chewy rolled-oat cookies full of plump raisins and a warm hint of cinnamon, the comfort classic.',
  image: photo('oatmeal-raisin-box', 320, 346),
  tint: '#c9b3e6'
})

const RASPBERRY_WHITE_CHOC = cookieBox({
  id: 'raspberry-white-choc-cookies',
  name: 'Raspberry White Choc',
  flavor: 'Raspberry & white chocolate',
  description:
    'Golden cookies studded with tart raspberries and creamy white chocolate chunks, soft in the middle and crisp at the edge.',
  image: photo('raspberry-white-choc-box', 698, 640),
  tint: '#e8707f'
})

const BUNDLES: ProductType[] = [
  bundle({
    id: 'bundle-best-sellers',
    name: 'Best Sellers Trio',
    flavor: 'Trio box set',
    description: 'Our three most-loved boxes in one go: Raspberry White Choc, Chocolate Chip and Oatmeal Raisin.',
    image: photo('bundle-best-sellers', 756, 345),
    tint: '#f6c25e'
  }),
  bundle({
    id: 'bundle-chocolate-lovers',
    name: 'Chocolate Lovers',
    flavor: 'Trio box set',
    description: 'For the chocolate-obsessed: Chocolate Chip, Double Chocolate and Coconut Chocolate, boxed together.',
    image: photo('bundle-chocolate-lovers', 674, 345),
    tint: '#6b3a2a'
  }),
  bundle({
    id: 'bundle-berry-bright',
    name: 'Berry Bright',
    flavor: 'Trio box set',
    description: 'Bright and fruity: Raspberry White Choc, Lemon Blueberry and Matcha White Choc in one trio.',
    image: photo('bundle-berry-bright', 653, 345),
    tint: '#e8707f'
  }),
  bundle({
    id: 'bundle-classic-trio',
    name: 'Classic Trio',
    flavor: 'Trio box set',
    description: 'The cookie-jar classics: Oatmeal Raisin, Chocolate Chip and Double Chocolate, ready for sharing.',
    image: photo('bundle-classic-trio', 728, 345),
    tint: '#f6c25e'
  }),
  bundle({
    id: 'bundle-tea-time',
    name: 'Tea Time Trio',
    flavor: 'Trio box set',
    description: 'Made for a cuppa: Oatmeal Raisin, Matcha White Choc and Lemon Blueberry, mellow and bright.',
    image: photo('bundle-tea-time', 633, 345),
    tint: '#a9cf7a'
  }),
  bundle({
    id: 'bundle-tropical-trio',
    name: 'Tropical Trio',
    flavor: 'Trio box set',
    description: 'A sunny mix of Lemon Blueberry, Coconut Chocolate and Raspberry White Choc.',
    image: photo('bundle-tropical-trio', 640, 345),
    tint: '#9fd6e4'
  }),
  bundle({
    id: 'bundle-party-mix',
    name: 'Party Mix',
    flavor: 'Trio box set',
    description: 'Something for everyone: Double Chocolate, Raspberry White Choc and Lemon Blueberry.',
    image: photo('bundle-party-mix', 689, 345),
    tint: '#e8707f'
  })
]

const NEW_DETAILS = ['7 flavours', '12 g protein', 'No artificial flavors']

type NewInput = Pick<ProductType, 'id' | 'name' | 'description' | 'image'> & { tint: string; note?: string }

const newDrop = ({ tint, ...product }: NewInput): ProductType => ({
  flavor: 'New collection',
  weight: '7 flavours · 21 cookies',
  details: NEW_DETAILS,
  price: 24.95,
  kind: 'box',
  word: 'NEW',
  colors: { base: tint, band: CREAM, accent: '#c98b4a', ink: INK },
  size: 0.9,
  shadow: false,
  ...product
})

const NEW_DROPS: ProductType[] = [
  newDrop({
    id: 'new-vanilla-almond',
    name: 'Vanilla Almond Bundle',
    description: 'Seven vanilla-forward cookies with toasted almonds and white chocolate, packed in a keepsake tin.',
    image: photo('vanilla-almond-bundle', 371, 535),
    tint: '#f3e2bd'
  }),
  newDrop({
    id: 'new-tiramisu-delight',
    name: 'Tiramisu Delight',
    description: 'Coffee-soaked cookies with cocoa and mascarpone-style white chocolate chunks, in a resealable pouch.',
    image: photo('tiramisu-delight-bundle', 365, 532),
    tint: '#6b3a2a',
    note: 'just landed!'
  }),
  newDrop({
    id: 'new-ube-coconut',
    name: 'Ube Coconut Bundle',
    description:
      'Purple ube cookies with toasted coconut and white chocolate stars, sweet, nutty and vanilla-soft, in a handled tin.',
    image: photo('ube-coconut-bundle', 440, 475),
    tint: '#b9a6e8'
  }),
  newDrop({
    id: 'new-pistachio-kunafa',
    name: 'Pistachio Kunafa',
    description: 'Pistachio cookies with crisp golden kunafa strands and white chocolate, packed in a handled tin.',
    image: photo('pistachio-kunafa-bundle', 440, 475),
    tint: '#a9cf7a'
  }),
  newDrop({
    id: 'new-pumpkin-spice',
    name: 'Pumpkin Spice Bundle',
    description:
      'Spiced pumpkin cookies with cinnamon, nutmeg and white chocolate stars, warm as an autumn afternoon, in a handled tin.',
    image: photo('pumpkin-spice-bundle', 440, 475),
    tint: '#e7a35a'
  }),
  newDrop({
    id: 'new-dark-choco-orange',
    name: 'Dark Choco Orange',
    description: 'Deep dark chocolate cookies with candied orange and gold stars of white chocolate, in a tall box.',
    image: photo('dark-choco-orange-bundle', 338, 528),
    tint: '#4a2a1c'
  }),
  newDrop({
    id: 'new-mango-passion',
    name: 'Mango Passion Bundle',
    description: 'Tropical cookies with mango pieces and a passion-fruit swirl, in a carry box made for picnics.',
    image: photo('mango-passion-bundle', 371, 534),
    tint: '#f6cf6a'
  })
]

export const COLLECTIONS: Record<string, (ProductType | null)[]> = {
  '#shop': [
    LEMON_BLUEBERRY,
    { ...DOUBLE_CHOCOLATE, note: 'staff pick!' },
    MATCHA_WHITE_CHOC,
    CHOCOLATE_CHIP,
    COCONUT_CHOCOLATE,
    OATMEAL_RAISIN,
    RASPBERRY_WHITE_CHOC
  ],
  '#bundles': BUNDLES,
  '#new': NEW_DROPS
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
