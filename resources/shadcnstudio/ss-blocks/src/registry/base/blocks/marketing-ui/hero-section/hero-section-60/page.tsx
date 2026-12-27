import HeroSection from '@/components/shadcn-studio/blocks/hero-section-60/hero-section-60'
import type { HeroContentType } from '@/components/shadcn-studio/blocks/hero-section-60/hero-section-60'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-60/header'

const navigation: NavigationType = {
  brand: 'BlockMint',
  links: [
    { label: 'Home', href: '#' },
    { label: 'Features', href: '#' },
    { label: 'How it works', href: '#' },
    { label: 'Pricing', href: '#' },
    { label: 'FAQ', href: '#' }
  ],
  action: { label: 'Get started', href: '#' }
}

const content: HeroContentType = {
  eyebrow: { label: 'Real-time trading intelligence', href: '#' },
  headline: {
    lead: 'Trade every',
    words: [
      { word: 'chain', change: '+2.41%' },
      { word: 'token', change: '+1.18%' },
      { word: 'market', change: '+0.64%' },
      { word: 'asset', change: '+3.02%' }
    ],
    tail: 'from',
    second: 'one powerful dashboard'
  },
  subtext:
    'BlockMint brings your wallets, swaps and portfolio into one real-time view, with bank-grade security on every trade.',
  primary: { label: 'Get started', href: '#' },
  secondary: { label: 'See how it works', href: '#' }
}

const HeroSectionPage = () => {
  return (
    <div className='bg-background text-foreground w-full [color-scheme:dark] [--background:#050505] [--bm-down:#f87171] [--bm-lilac:#b98bff] [--bm-pink:#e48cff] [--bm-slate:#4b3a6b] [--bm-up:#34d399] [--border:rgb(255_255_255/0.07)] [--card:#120f1a] [--foreground:#ffffff] [--muted-foreground:#a7a1b3] [--primary-foreground:#ffffff] [--primary:#830fff] [--ring:#b98bff]'>
      <HeroSection navigation={navigation} content={content} />
    </div>
  )
}

export default HeroSectionPage
