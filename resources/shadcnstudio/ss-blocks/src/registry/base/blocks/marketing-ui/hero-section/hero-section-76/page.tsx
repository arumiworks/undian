import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-76/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-76/hero-section-76'

const navigationData: NavigationType = {
  brand: 'Fundra',
  links: [
    {
      label: 'Products',
      href: '#products',
      feature: {
        title: 'One app, every card',
        body: 'Credit, debit and virtual cards, all read by your AI agent.',
        cta: { label: 'Get started', href: '#open' }
      },
      items: [
        {
          label: 'Credit card',
          description: 'Metal card with cashback on every tap',
          href: '#credit',
          icon: 'credit-card',
          tag: 'Popular'
        },
        { label: 'Debit card', description: 'Spend what you have, anywhere', href: '#debit', icon: 'wallet' },
        {
          label: 'Virtual cards',
          description: 'A fresh number for every online buy',
          href: '#virtual',
          icon: 'smartphone'
        },
        {
          label: 'Business account',
          description: 'Cards and spend limits for your team',
          href: '#business',
          icon: 'briefcase'
        }
      ]
    },
    {
      label: 'Solutions',
      href: '#solutions',
      feature: {
        title: 'Money that keeps up',
        body: 'Whether you travel, freelance or run a team, Fundra fits.',
        cta: { label: 'Find your fit', href: '#solutions' }
      },
      items: [
        { label: 'Travel', description: 'No foreign fees in any currency', href: '#travel', icon: 'plane' },
        {
          label: 'Online shopping',
          description: 'Single-use numbers that keep you safe',
          href: '#shopping',
          icon: 'shopping-bag',
          tag: 'New'
        },
        { label: 'Freelancers', description: 'Get paid and spend from one place', href: '#freelancers', icon: 'user' },
        { label: 'Teams', description: 'A card for everyone, one view for you', href: '#teams', icon: 'users' }
      ]
    },
    {
      label: 'Resources',
      href: '#resources',
      feature: {
        title: 'Learn the agent',
        body: 'Guides on how Fundra reads, flags and saves your money.',
        cta: { label: 'Read the guides', href: '#blog' }
      },
      items: [
        { label: 'Help centre', description: 'Answers to the common questions', href: '#help', icon: 'life-buoy' },
        {
          label: 'Fees & limits',
          description: 'Everything we charge, in plain words',
          href: '#fees',
          icon: 'receipt',
          tag: 'Updated'
        },
        { label: 'Security', description: 'How we keep your money safe', href: '#security', icon: 'shield-check' },
        { label: 'Blog', description: 'Guides to spending and saving', href: '#blog', icon: 'book-open' }
      ]
    },
    {
      label: 'Company',
      href: '#company',
      feature: {
        title: 'Money, made calm',
        body: 'A small team making money feel effortless.',
        cta: { label: 'Meet the team', href: '#about' }
      },
      items: [
        { label: 'About us', description: 'Who we are and why we build', href: '#about', icon: 'sparkles' },
        {
          label: 'Careers',
          description: 'Join the team behind the cards',
          href: '#careers',
          icon: 'rocket',
          tag: 'Hiring'
        },
        { label: 'Press', description: 'News, logos and media kit', href: '#press', icon: 'newspaper' },
        { label: 'Partners', description: 'Build with Fundra cards', href: '#partners', icon: 'handshake' }
      ]
    },
    { label: 'Contact us', href: '#contact' }
  ],
  signIn: { label: 'Log in', href: '#login' },
  action: { label: 'Open an account', href: '#open' }
}

const heroData = {
  eyebrow: 'Your AI finance agent',
  liveLabel: 'Live',
  headlineStart: 'Every swipe, tap and',
  headlineMiddle: 'transfer,',
  headlineAccent: 'read',
  headlineFocus: 'by AI',
  headlineEnd: 'the moment it moves.',
  body: 'Fundra’s AI reads your whole transaction history, spots what’s wrong, pays what’s due and pings you only when it matters.',
  primary: { label: 'Meet your agent', href: '#open' },
  secondary: { label: 'Talk to us', href: '#contact' },
  skills: ['Refunds duplicates', 'Pays bills on time', 'Blocks fraud'],
  proof: { count: '2M+ downloads', rating: '4.9 · App Store & Google Play', more: '+2M' },
  introTitle: {
    lineStart: 'Every payment,',
    lineEnd: 'read by AI.',
    introducing: 'Introducing Fundra, your AI finance agent'
  }
}

const HeroSectionPage = () => {
  return (
    <div className='w-full [color-scheme:light] [--background:#ffffff] [--border:rgb(22_25_15/0.1)] [--card-foreground:#16190f] [--card:#ffffff] [--fd-accent-from:#1f8a55] [--fd-accent-rgb:31_138_85] [--fd-accent-to:#3aa65f] [--fd-edge:22_25_15] [--fd-grey:#7c8474] [--fd-intro-end:#9cc90f] [--fd-intro-mid:#6bbf1f] [--fd-lime:#c8f62a] [--fd-outline-fill:rgb(255_255_255/0.85)] [--fd-panel:#f1f5ea] [--fd-shade:22_25_15] [--fd-surface-hover:#f3f7ec] [--fd-surface-press:#e9f1dc] [--foreground:#16190f] [--muted-foreground:#4d5446] [--primary-foreground:#ffffff] [--primary:#1f8a55] [--ring:#1f8a55] dark:[color-scheme:dark] dark:[--background:#000000] dark:[--border:rgb(255_255_255/0.1)] dark:[--card-foreground:#f2f5ec] dark:[--card:#161b10] dark:[--fd-accent-from:#4cc27f] dark:[--fd-accent-rgb:76_194_127] dark:[--fd-accent-to:#8fd94a] dark:[--fd-edge:255_255_255] dark:[--fd-grey:#8a9380] dark:[--fd-intro-end:#c8f62a] dark:[--fd-intro-mid:#8fd94a] dark:[--fd-outline-fill:rgb(255_255_255/0.04)] dark:[--fd-panel:#0f140b] dark:[--fd-shade:0_0_0] dark:[--fd-surface-hover:#1d2416] dark:[--fd-surface-press:#252e1c] dark:[--foreground:#f2f5ec] dark:[--muted-foreground:#b3bba9] dark:[--primary:#4cc27f] dark:[--ring:#4cc27f]'>
      <HeroSection navigationData={navigationData} heroData={heroData} />
    </div>
  )
}

export default HeroSectionPage
