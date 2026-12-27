import HeroSection from '@/components/shadcn-studio/blocks/hero-section-69/hero-section-69'

const navigationData = {
  brand: 'weft',
  links: [
    { label: 'Product', href: '#product' },
    { label: 'Milestones', href: '#milestones' },
    { label: 'Integrations', href: '#integrations' },
    { label: 'Changelog', href: '#changelog' },
    { label: 'Pricing', href: '#pricing' }
  ],
  action: { label: 'Sign in', href: '#sign-in' }
}

const heroData = {
  title: { top: 'It starts with one idea.', lead: 'It ships with', end: 'everyone.' },
  description:
    'Weft grows a live web of your team, tools and milestones around one idea, so everyone sees how their work connects and the launch lands on the date.',
  primary: { label: 'Start your web', href: '#start', shortcut: 's' },
  secondary: { label: 'Book a demo', href: '#demo', shortcut: 'd' }
}

const HeroSectionPage = () => {
  return (
    <div className='bg-background text-foreground w-full font-["Inter_Tight",ui-sans-serif,system-ui,sans-serif] antialiased [color-scheme:light] [--background:#f7f7fa] [--card-foreground:#121318] [--card:#ffffff] [--foreground:#121318] [--muted-foreground:#8b8f9c] [--primary-foreground:#ffffff] [--primary:#ff6a2b] [--ring:#ff6a2b] [--wf-chip-ink:#ffffff] [--wf-dates:rgb(18_19_24/0.42)] [--wf-dot-ring:#ffffff] [--wf-goal-deep:#121318] [--wf-goal-lit:#2b2d36] [--wf-hint:rgb(18_19_24/0.32)] [--wf-ink-soft:#545866] [--wf-kd-bottom:#1a1b21] [--wf-kd-cap-ink:#ffffff] [--wf-kd-cap:rgb(255_255_255/0.13)] [--wf-kd-edge:#050506] [--wf-kd-ink:#ffffff] [--wf-kd-lit:rgb(255_255_255/0.16)] [--wf-kd-top:#34363f] [--wf-kl-cap:rgb(18_19_24/0.06)] [--wf-kl-edge:rgb(18_19_24/0.14)] [--wf-kl-ring-hi:rgb(18_19_24/0.16)] [--wf-kl-ring:rgb(18_19_24/0.12)] [--wf-line:rgb(18_19_24/0.06)] [--wf-ok:#0f9f62] [--wf-ring:#ffffff] [--wf-shade:18_19_24] [--wf-track:rgb(18_19_24/0.1)] dark:[color-scheme:dark] dark:[--background:#0f1015] dark:[--card-foreground:#eceef4] dark:[--card:#191b22] dark:[--foreground:#eceef4] dark:[--muted-foreground:#7f8494] dark:[--wf-chip-ink:#0f1015] dark:[--wf-dates:rgb(236_238_244/0.5)] dark:[--wf-dot-ring:#0f1015] dark:[--wf-goal-deep:#252731] dark:[--wf-goal-lit:#4a4d5c] dark:[--wf-hint:rgb(236_238_244/0.36)] dark:[--wf-ink-soft:#a6aab8] dark:[--wf-kd-bottom:#e1e3ea] dark:[--wf-kd-cap-ink:#3b3e49] dark:[--wf-kd-cap:rgb(18_19_24/0.08)] dark:[--wf-kd-edge:#8a8f9e] dark:[--wf-kd-ink:#121318] dark:[--wf-kd-lit:rgb(255_255_255/0.7)] dark:[--wf-kd-top:#ffffff] dark:[--wf-kl-cap:rgb(255_255_255/0.08)] dark:[--wf-kl-edge:rgb(0_0_0/0.65)] dark:[--wf-kl-ring-hi:rgb(255_255_255/0.16)] dark:[--wf-kl-ring:rgb(255_255_255/0.1)] dark:[--wf-line:rgb(255_255_255/0.08)] dark:[--wf-ok:#34d399] dark:[--wf-ring:#262832] dark:[--wf-shade:0_0_0] dark:[--wf-track:rgb(236_238_244/0.12)]'>
      <HeroSection navigationData={navigationData} heroData={heroData} />
    </div>
  )
}

export default HeroSectionPage
