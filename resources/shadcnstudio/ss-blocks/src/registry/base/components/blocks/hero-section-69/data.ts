export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Geist+Mono:wght@500&family=Inter+Tight:wght@400;500;600&display=swap'

export const KEYFRAMES = `
@keyframes wf-spin{to{transform:rotate(1turn)}}
@keyframes wf-launch{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(5)}}
`

const avatarUrl = (id: number) =>
  `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png?width=112&height=112&format=auto`

export const MONO = 'font-[family-name:"Geist_Mono",ui-monospace,"SF_Mono",Menlo,monospace]'

export const CARD =
  'bg-card gap-0 border-0 py-0 text-base leading-[1.5] shadow-[0_0_0_1px_var(--wf-line),0_1px_2px_rgb(var(--wf-shade)/0.04),0_12px_32px_-14px_rgb(var(--wf-shade)/0.18)] ring-0'

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-primary'

// How long the web takes to grow from the first spark to launch, in seconds
export const BUILD_SECONDS = 11

// The accent: the idea's spark and its halo
export const ACCENT = '#ff6a2b'

export const EASE_OUT = [0.22, 1, 0.36, 1] as const

export type PersonType = {
  name: string
  role: string

  // Colours their links and the tasks they own
  color: string
  avatar: string
}

// The first person is the one who had the idea; the rest join in this order
export const PEOPLE: PersonType[] = [
  { name: 'Maya', role: 'Product lead', color: '#ff6a2b', avatar: avatarUrl(76) },
  { name: 'Dev', role: 'Frontend', color: '#f5b300', avatar: avatarUrl(75) },
  { name: 'Mei', role: 'Design', color: '#ec4899', avatar: avatarUrl(86) },
  { name: 'Kofi', role: 'Backend', color: '#3b82f6', avatar: avatarUrl(79) },
  { name: 'Zara', role: 'Mobile', color: '#a855f7', avatar: avatarUrl(92) },
  { name: 'Sam', role: 'QA', color: '#10b981', avatar: avatarUrl(77) },
  { name: 'Omar', role: 'Infra', color: '#6366f1', avatar: avatarUrl(93) },
  { name: 'Lena', role: 'Data', color: '#84cc16', avatar: avatarUrl(80) },
  { name: 'Ines', role: 'Growth', color: '#06b6d4', avatar: avatarUrl(91) }
]

export type AppId = 'github' | 'slack' | 'figma' | 'linear' | 'vercel' | 'notion' | 'sentry' | 'docker'

export type AppType = { id: AppId; name: string; detail: string; color: string }

// Apps connect in this order; each tile is filled with the brand's own colour
export const APPS: AppType[] = [
  { id: 'github', name: 'GitHub', detail: 'Commits and pull requests synced', color: '#181717' },
  { id: 'slack', name: 'Slack', detail: '#launch channel linked', color: '#4a154b' },
  { id: 'figma', name: 'Figma', detail: 'Design frames linked to tasks', color: '#f24e1e' },
  { id: 'linear', name: 'Linear', detail: 'Issues mapped to milestones', color: '#5e6ad2' },
  { id: 'vercel', name: 'Vercel', detail: 'Preview deploys on every PR', color: '#000000' },
  { id: 'notion', name: 'Notion', detail: 'Specs linked to features', color: '#2f2f2f' },
  { id: 'sentry', name: 'Sentry', detail: 'Errors routed to owners', color: '#362d59' },
  { id: 'docker', name: 'Docker', detail: 'Builds tracked per release', color: '#2496ed' }
]

// Launch's links and the timeline's progress run through the whole team's colours
export const TEAM_GRADIENT = PEOPLE.map(person => person.color)

// Each milestone draws a little larger than the last as the web grows
export const MILESTONES = ['Prototype', 'MVP', 'Beta']

export const MILESTONE_COLORS = ['#f5b300', '#3b82f6', '#a855f7']

export const TIMELINE = { start: new Date(2026, 2, 3), days: 115 }

export const WEB_COPY = {
  idea: 'What if our releases planned themselves?',
  launch: 'v1.0 Launch'
}
