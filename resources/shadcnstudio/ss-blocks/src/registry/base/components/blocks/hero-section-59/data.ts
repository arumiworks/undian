export const BRAND = {
  accent: '#ee2301',
  ember: '#bb3414',
  amber: '#fbac2d'
}

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@300;400;500&display=swap'

export const KEYFRAMES = `
@property --ew-corner{syntax:'<length>';inherits:true;initial-value:7px}
@keyframes ew-sheen{0%,70%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
@keyframes ew-nav-scan{from{transform:translateX(-100%)}to{transform:translateX(455%)}}
@keyframes ew-splash-lock{0%{transform:none;color:rgb(243 237 231/.5)}38%{transform:translate(calc(var(--sx)*(43vw - 30px)),calc(var(--sy)*(43vh - 30px)));color:var(--primary)}55%{transform:translate(calc(var(--sx)*(43vw - 25px)),calc(var(--sy)*(43vh - 25px)));color:var(--ew-amber)}100%{transform:translate(calc(var(--sx)*-4vw),calc(var(--sy)*-4vh));color:rgb(251 172 45/0)}}
@keyframes ew-splash-dot{0%,15%{opacity:0;transform:scale(.4)}30%{opacity:1;transform:scale(1);background:var(--primary)}52%{background:var(--primary)}58%{background:var(--ew-amber);transform:scale(1.3)}72%{opacity:1;background:var(--ew-amber);transform:scale(1)}100%{opacity:0;background:var(--ew-amber)}}
@keyframes ew-splash-note{0%{opacity:0}20%,60%{opacity:1}100%{opacity:0}}
@keyframes ew-splash-fade{to{opacity:0;visibility:hidden}}
`

export const SANS = 'font-[family-name:"IBM_Plex_Sans",ui-sans-serif,system-ui,sans-serif]'
export const MONO = 'font-[family-name:"IBM_Plex_Mono",ui-monospace,SFMono-Regular,monospace]'

export const FRAME = 'px-3 sm:px-4 lg:px-5'
export const INSET = 'px-[18px] sm:px-7 lg:px-11'

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-(--ew-amber)'

export const CORNERS =
  '[--ew-corner:7px] [background:linear-gradient(currentColor_0_0)_0_0/var(--ew-corner)_1px_no-repeat,linear-gradient(currentColor_0_0)_0_0/1px_var(--ew-corner)_no-repeat,linear-gradient(currentColor_0_0)_100%_0/var(--ew-corner)_1px_no-repeat,linear-gradient(currentColor_0_0)_100%_0/1px_var(--ew-corner)_no-repeat,linear-gradient(currentColor_0_0)_0_100%/var(--ew-corner)_1px_no-repeat,linear-gradient(currentColor_0_0)_0_100%/1px_var(--ew-corner)_no-repeat,linear-gradient(currentColor_0_0)_100%_100%/var(--ew-corner)_1px_no-repeat,linear-gradient(currentColor_0_0)_100%_100%/1px_var(--ew-corner)_no-repeat] [transition:--ew-corner_0.3s_cubic-bezier(0.22,1,0.36,1),opacity_0.25s,color_0.25s,inset_0.3s_cubic-bezier(0.22,1,0.36,1)]'

export const CHAMFER =
  '[clip-path:polygon(var(--ew-cut,10px)_0,100%_0,100%_calc(100%_-_var(--ew-cut,10px)),calc(100%_-_var(--ew-cut,10px))_100%,0_100%,0_var(--ew-cut,10px))]'

export const SCENE = {
  columns: 64,
  rows: 40,
  mobileColumns: 36,
  mobileRows: 30,
  height: 1.1,
  wallHeight: 2.6,
  wallGlow: 0.35,
  introDuration: 2,
  waves: 2,
  waveDuration: 8,
  waveWidth: 12,
  breathe: 0.32,
  shieldHeight: 2.8,
  firstAttack: 2.6,
  attackEvery: 3.6,
  attackFlight: 2.2,
  pulseSpeed: 16,
  pulseLife: 1.6,
  bloom: 0.5,
  parallax: 0.8
}
