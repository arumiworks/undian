export type WorkType = {
  name: string
  kind: string
  slug: string
  tint: string
  image: string
  alt: string
}

export type TeamType = { name: string; photo: string }

export type BoxType = { left: number; top: number; width: number; height: number }

export type PlanetHandleType = { turnTo: (work: number) => void }

export const ACCENT = '#3d5afe'

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500&family=Fragment+Mono&family=Fraunces:ital,opsz,wght@1,9..144,350&family=Syne:wght@600;700&display=swap'

export const KEYFRAMES = `
@keyframes or-breathe{from{opacity:.75;scale:.95}to{opacity:1;scale:1.05}}
@keyframes or-float{from{translate:0 -.035em}to{translate:0 .035em}}
@keyframes or-rise{from{opacity:0;transform:translateY(24px)}}
`

export const SANS = 'font-[family-name:"DM_Sans",ui-sans-serif,system-ui,sans-serif]'
export const DISPLAY = 'font-[family-name:"Syne",ui-sans-serif,system-ui,sans-serif]'
export const SERIF = 'font-[family-name:"Fraunces",ui-serif,Georgia,serif]'
export const MONO = 'font-[family-name:"Fragment_Mono",ui-monospace,SFMono-Regular,monospace]'

export const FRAME = 'px-3 sm:px-4 lg:px-5'
export const INSET = 'px-[18px] sm:px-8 lg:px-12'

export const RISE =
  'animate-[or-rise_0.7s_cubic-bezier(0.22,1,0.36,1)_var(--or-rise-delay,0s)_both] motion-reduce:animate-none'

export const LOOP = 'group-data-[active=false]/hero:[animation-play-state:paused]'

export const SERIF_WORD = `${SERIF} italic [font-weight:350] tracking-[-0.02em] [font-variation-settings:"opsz"_144]`

export const KEY =
  'bg-[linear-gradient(170deg,#ffffff_0%,#f3f2ee_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/1),0_0_0_1px_rgb(17_17_20/0.08),0_1px_2px_rgb(30_28_20/0.08),0_10px_22px_-12px_rgb(30_28_20/0.35)]'

export const WIDE_LAYOUT =
  'lg:[--or-r:min(20vw,calc(max(100dvh_-_var(--or-nav),640px)_*_0.2835))] lg:[--or-gap:calc(var(--or-r)_*_1.48_+_18px)] lg:[--or-col:calc(50vw_-_var(--or-gap))] lg:[--or-side:max(160px,calc(var(--or-col)_-_68px))] lg:[--or-word:clamp(40px,calc(var(--or-col)_/_4.3),156px)] lg:[--or-below:calc(max(100dvh_-_var(--or-nav),640px)_*_0.405_+_var(--or-r)_+_44px)]'

export const GRAIN =
  'bg-[url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27160%27%20height=%27160%27%3E%3Cfilter%20id=%27n%27%3E%3CfeTurbulence%20type=%27fractalNoise%27%20baseFrequency=%270.9%27%20numOctaves=%272%27%20stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect%20width=%27100%25%27%20height=%27100%25%27%20filter=%27url%28%23n%29%27%20opacity=%270.5%27/%3E%3C/svg%3E)]'

export const PLANET = {
  width: 0.2,
  height: 0.35,
  period: 36,
  dragSpin: 0.006,
  glide: 1.4,
  lean: 12,
  intro: 1.8,
  lift: 1.09,
  clear: 1.48
}

export const ORBIT = { radius: 1.34, tiltX: 16, tiltZ: -9, period: 24 }

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const WORK: WorkType[] = [
  {
    name: 'Fleuré',
    kind: 'Perfume hero',
    slug: 'fleure',
    tint: '#c25aa0',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-72.webp',
    alt: 'Dark plum perfume hero with a pink bottle on a flowering branch'
  },
  {
    name: 'Nordika',
    kind: 'Furniture hero',
    slug: 'nordika',
    tint: '#e2825a',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-79.webp',
    alt: 'Terracotta furniture hero with a black leather armchair before giant lettering'
  },
  {
    name: 'Nightpulse',
    kind: 'Festival hero',
    slug: 'nightpulse',
    tint: '#f0a23c',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-78.webp',
    alt: 'Dark festival hero with a concert crowd, a countdown and a line-up marquee'
  },
  {
    name: 'Nova Studios',
    kind: 'Game hero',
    slug: 'nova-studios',
    tint: '#6cb8ff',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-80.webp',
    alt: 'Sky-blue game hero with a 3D cartoon astronaut on a floating platform'
  },
  {
    name: 'Pizzly',
    kind: 'Food hero',
    slug: 'pizzly',
    tint: '#e9543c',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-81.webp',
    alt: 'Red pizza hero with a cheesy slice and flying basil, tomato and olives'
  },
  {
    name: 'Lumetra AI',
    kind: 'SaaS hero',
    slug: 'lumetra-ai',
    tint: '#2fc6b4',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-77.webp',
    alt: 'Dark navy AI hero with a glowing orb on a curved horizon of integrations'
  },
  {
    name: 'Zesti',
    kind: 'Snack hero',
    slug: 'zesti',
    tint: '#f1c043',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-85.webp',
    alt: 'Golden snack hero with almonds, oats and chocolate flying across tiles'
  },
  {
    name: 'Forma',
    kind: 'Gym hero',
    slug: 'forma',
    tint: '#b9e24a',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-73.webp',
    alt: 'Gym hero with a man doing a pull-up through huge black type'
  },
  {
    name: 'Visora',
    kind: 'Store hero',
    slug: 'visora',
    tint: '#a1424f',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-84.webp',
    alt: 'Cream caps store hero with three baseball caps on a curved pedestal'
  },
  {
    name: 'Halvard',
    kind: 'Watch hero',
    slug: 'halvard',
    tint: '#8fb3a1',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-75.webp',
    alt: 'Dark watch hero with an isometric exploded watch drawing on a bench'
  },
  {
    name: 'Emberwall',
    kind: 'Security hero',
    slug: 'emberwall',
    tint: '#ee5a2a',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-71.webp',
    alt: 'Black security hero with an ember-lit field of blocks under a scan line'
  },
  {
    name: 'Cutroom',
    kind: 'Film studio hero',
    slug: 'cutroom',
    tint: '#d9a066',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-70.webp',
    alt: 'Dark film studio hero with a stack of video cards and a stats grid'
  },
  {
    name: 'Keyline',
    kind: 'Real estate hero',
    slug: 'keyline',
    tint: '#2f6b4f',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-76.webp',
    alt: 'Light real estate hero with a price slider over a grid of house photos'
  },
  {
    name: 'GoRide',
    kind: 'Ride app hero',
    slug: 'goride',
    tint: '#f2c230',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-74.webp',
    alt: 'Cream ride app hero with a phone showing a booking screen over a city map'
  },
  {
    name: 'Stravix',
    kind: 'Business hero',
    slug: 'stravix',
    tint: '#3b82f6',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-82.webp',
    alt: 'White business hero with an isometric road map of blue icon nodes'
  },
  {
    name: 'Sundae Club',
    kind: 'Fashion hero',
    slug: 'sundae-club',
    tint: '#5b8c5a',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-83.webp',
    alt: 'Cream fashion hero with a man walking in a black tee and cargo trousers'
  }
]

export const TEAM: TeamType[] = [
  { name: 'Amara Lewis', photo: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-93.png' },
  { name: 'Daniel Okafor', photo: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png' },
  { name: 'Priya Raman', photo: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png' }
]

export const LETTER =
  'animate-[or-float_5.5s_ease-in-out_var(--or-float-delay,0s)_infinite_alternate] motion-reduce:animate-none group-data-[active=false]/hero:[animation-play-state:paused] [padding:0.14em_0.03em_0.24em] [margin:-0.14em_-0.03em_-0.24em] bg-[linear-gradient(to_bottom,#6b82ff_0%,var(--primary)_46%,#2534c4_100%)] bg-clip-text text-transparent drop-shadow-[0_10px_18px_rgb(61_90_254/0.22)]'
