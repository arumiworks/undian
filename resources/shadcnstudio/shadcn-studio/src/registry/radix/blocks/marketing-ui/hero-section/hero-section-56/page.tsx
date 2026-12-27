import Header from '@/registry/radix/components/blocks/hero-section-56/header'
import type { NavigationType } from '@/registry/radix/components/blocks/hero-section-56/header'
import HeroSection from '@/registry/radix/components/blocks/hero-section-56/hero-section-56'
import type { HeroContentType } from '@/registry/radix/components/blocks/hero-section-56/hero-section-56'

const navigation: NavigationType = {
  brand: { name: 'PathStudio', href: '#top' },
  links: [
    { label: 'Coaching', href: '#coaching', active: true },
    { label: 'About', href: '#about' },
    { label: 'Success Stories', href: '#stories' },
    { label: 'Resources', href: '#resources' }
  ],
  login: { label: 'Log in', href: '#login' },
  cta: { label: 'Book a Free Call', href: '#book' },
  menuNote: 'A first conversation, with no commitment.'
}

const content: HeroContentType = {
  brandName: navigation.brand.name,
  copy: {
    eyebrow: 'Career coaching for every field',
    headline: ['Rewrite', 'Your Career.'],
    primary: { label: 'Book a Free Call', href: '#book' },
    secondary: { label: 'See How It Works', href: '#how-it-works' }
  },
  paths: {
    label: 'Choose your path',
    fromLabel: 'Where clients start',
    toLabel: 'Where they arrive',
    strikeHint: 'Draw a line through it',
    doneNote: 'Every word rewritten. Now let’s write yours.',
    selected: 0,
    options: [
      {
        label: 'Switch Career',
        from: ['Stuck', 'Unclear', 'Overwhelmed', 'Unfulfilled'],
        to: ['Clarity', 'Direction', 'Confidence', 'Opportunity'],
        journey: 'straight',
        stroke: { rise: 84, bow: 7 }
      },
      {
        label: 'Get Promoted',
        from: ['Unseen', 'Undervalued', 'Plateaued', 'Passed over'],
        to: ['Visible', 'Valued', 'Rising', 'Promoted'],
        journey: 'steps',
        stroke: { rise: 100, bow: 4 }
      },
      {
        label: 'Find Direction',
        from: ['Lost', 'Restless', 'Uncertain', 'Drifting'],
        to: ['Purpose', 'Focus', 'Conviction', 'Momentum'],
        journey: 'wander',
        stroke: { rise: 58, bow: 12 }
      }
    ]
  },
  fieldCopy: {
    lead: 'I work in',
    join: ', and I want to',
    placeholder: 'your field',
    choose: 'Choose your field',
    options: ['Technology', 'Finance', 'Business', 'Healthcare', 'Design', 'Marketing', 'Education', 'Law'],
    other: 'Something else…',
    otherPlaceholder: 'Type your field',
    match: 'We’ll pair you with a coach who knows {field}.',
    cycleStart: 1.6,
    cycleHold: 0.75
  },
  trust: {
    label: ['Your first call', 'in three steps'],
    steps: [
      { number: '01', text: 'Write in your field' },
      { number: '02', text: 'Choose what’s next' },
      { number: '03', text: 'Talk with a matched coach' }
    ],
    rating: { score: '4.9/5', stars: 5, label: ['Average rating', 'from coaching clients'] }
  },
  splash: {
    from: 'Stuck',
    to: 'Clarity',
    line: 'Every new chapter begins with a single step.',
    skip: 'Skip intro',
    start: 0.6,
    walk: 1.8,
    arrive: 0.45,
    open: 1.15
  }
}

const HeroSectionPage = () => {
  return (
    <div className='bg-background text-foreground min-h-dvh w-full font-[family-name:"Newsreader","Ps_Serif_Fallback",ui-serif,Georgia,serif] subpixel-antialiased [--background:#f8f7f3] [--border:#dfddd6] [--card:#f8f7f3] [--foreground:#141414] [--muted-foreground:#666666] [--primary-foreground:#ffffff] [--primary:#23372b] [--ps-body:17px] [--ps-capsule:rgb(255_255_255/0.45)] [--ps-clarity:#22392b] [--ps-cta-hover:#1a2b21] [--ps-cta-mark:rgb(255_255_255/0.7)] [--ps-dim-soft:#9a9893] [--ps-dim:#8f8d88] [--ps-faint:#9b9892] [--ps-frost:248_247_243] [--ps-glow:rgb(196_218_202)] [--ps-grid-fade:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent)] [--ps-grid-line:20_20_20] [--ps-gutter:20px] [--ps-h1:clamp(42px,13.6vw,72px)] [--ps-mark-idle:#b8b6b0] [--ps-muted:#b1aea8] [--ps-nav-h:64px] [--ps-pill:#dde9df] [--ps-quiet:#94928d] [--ps-rule-soft:#cfcdc7] [--ps-rule:#a3a29d] [--ps-sage:#4b6356] [--ps-worn-a:#a5a39f] [--ps-worn-b:#85837f] [--ps-worn-c:#5f5d5b] [--ring:#23372b] [text-rendering:auto] sm:[--ps-body:19px] sm:[--ps-gutter:32px] sm:[--ps-h1:clamp(64px,11vw,88px)] lg:[--ps-body:clamp(17px,1.42vw,20.5px)] lg:[--ps-gutter:40px] lg:[--ps-h1:clamp(60px,6.1vw,88px)] lg:[--ps-nav-h:74px] dark:[color-scheme:dark] dark:[--background:#0f1311] dark:[--border:#262d28] dark:[--card:#0f1311] dark:[--foreground:#ecebe6] dark:[--muted-foreground:#a4a9a5] dark:[--primary-foreground:#0f1311] dark:[--primary:#a9cdb7] dark:[--ps-capsule:rgb(255_255_255/0.05)] dark:[--ps-clarity:#a9cdb7] dark:[--ps-cta-hover:#c4dfce] dark:[--ps-cta-mark:rgb(15_19_17/0.7)] dark:[--ps-dim-soft:#7b807c] dark:[--ps-dim:#6f7470] dark:[--ps-faint:#6f7470] dark:[--ps-frost:15_19_17] dark:[--ps-glow:rgb(70_110_85)] dark:[--ps-grid-line:236_235_230] dark:[--ps-mark-idle:#4b524d] dark:[--ps-muted:#5d625e] dark:[--ps-pill:#1f3127] dark:[--ps-quiet:#7f8480] dark:[--ps-rule-soft:#3a413c] dark:[--ps-rule:#4b524d] dark:[--ps-sage:#8fb09c] dark:[--ps-worn-a:#6c706c] dark:[--ps-worn-b:#575b57] dark:[--ps-worn-c:#3f433f] dark:[--ring:#a9cdb7]'>
      <HeroSection header={<Header navigation={navigation} />} content={content} />
    </div>
  )
}

export default HeroSectionPage
