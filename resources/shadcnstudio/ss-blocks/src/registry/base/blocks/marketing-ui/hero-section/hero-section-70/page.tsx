import HeroSection from '@/components/shadcn-studio/blocks/hero-section-70/hero-section-70'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

const navigationData = {
  brand: 'CampaignFlow',
  menus: [
    {
      label: 'Product',
      items: [
        {
          label: 'Campaign studio',
          note: 'One master, every format',
          href: '#studio',
          icon: (
            <IconPlaceholder
              lucide='WandSparklesIcon'
              tabler='IconWand'
              hugeicons='WandSparkles'
              phosphor='MagicWand'
              remixicon='RiMagicLine'
              strokeWidth={1.8}
              aria-hidden
              className='size-[18px]'
            />
          )
        },
        {
          label: 'Brand kits',
          note: 'Fonts, colours and rules in one place',
          href: '#brand-kits',
          icon: (
            <IconPlaceholder
              lucide='PaletteIcon'
              tabler='IconPalette'
              hugeicons='PaintBoardIcon'
              phosphor='PaletteIcon'
              remixicon='RiPaletteLine'
              strokeWidth={1.8}
              aria-hidden
              className='size-[18px]'
            />
          )
        },
        {
          label: 'Channel exports',
          note: 'Publish-ready files for each network',
          href: '#exports',
          icon: (
            <IconPlaceholder
              lucide='Share2Icon'
              tabler='IconShare'
              hugeicons='Share08Icon'
              phosphor='ShareNetworkIcon'
              remixicon='RiShare2Line'
              strokeWidth={1.8}
              aria-hidden
              className='size-[18px]'
            />
          )
        }
      ]
    },
    {
      label: 'Solutions',
      items: [
        {
          label: 'For agencies',
          note: 'Every client in one workspace',
          href: '#agencies',
          icon: (
            <IconPlaceholder
              lucide='Building2Icon'
              tabler='IconBuilding'
              hugeicons='Building02Icon'
              phosphor='BuildingIcon'
              remixicon='RiBuilding2Line'
              strokeWidth={1.8}
              aria-hidden
              className='size-[18px]'
            />
          )
        },
        {
          label: 'For e-commerce',
          note: 'Launch drops across every channel',
          href: '#commerce',
          icon: (
            <IconPlaceholder
              lucide='ShoppingBagIcon'
              tabler='IconShoppingBag'
              hugeicons='ShoppingBag03Icon'
              phosphor='ShoppingBagOpenIcon'
              remixicon='RiShoppingBag3Line'
              strokeWidth={1.8}
              aria-hidden
              className='size-[18px]'
            />
          )
        },
        {
          label: 'For in-house teams',
          note: 'Keep every market on brand',
          href: '#teams',
          icon: (
            <IconPlaceholder
              lucide='UsersIcon'
              tabler='IconUsers'
              hugeicons='UserMultiple03Icon'
              phosphor='UsersIcon'
              remixicon='RiGroupLine'
              strokeWidth={1.8}
              aria-hidden
              className='size-[18px]'
            />
          )
        }
      ]
    },
    {
      label: 'Resources',
      items: [
        {
          label: 'Templates',
          note: 'Starting points for common launches',
          href: '#templates',
          icon: (
            <IconPlaceholder
              lucide='LayoutTemplateIcon'
              tabler='IconLayout'
              hugeicons='LayoutTemplate'
              phosphor='LayoutIcon'
              remixicon='RiLayoutLine'
              strokeWidth={1.8}
              aria-hidden
              className='size-[18px]'
            />
          )
        },
        {
          label: 'Guides',
          note: 'How teams adapt campaigns at scale',
          href: '#guides',
          icon: (
            <IconPlaceholder
              lucide='BookOpenIcon'
              tabler='IconBook'
              hugeicons='BookOpen01Icon'
              phosphor='BookOpenIcon'
              remixicon='RiBookOpenLine'
              strokeWidth={1.8}
              aria-hidden
              className='size-[18px]'
            />
          )
        },
        {
          label: 'Changelog',
          note: 'What shipped this month',
          href: '#changelog',
          icon: (
            <IconPlaceholder
              lucide='HistoryIcon'
              tabler='IconHistory'
              hugeicons='Clock02Icon'
              phosphor='ClockCounterClockwiseIcon'
              remixicon='RiHistoryLine'
              strokeWidth={1.8}
              aria-hidden
              className='size-[18px]'
            />
          )
        }
      ]
    }
  ],
  links: [{ label: 'Pricing', href: '#pricing' }],
  action: { label: 'Start free trial', href: '#start' }
}

const heroData = {
  badge: { tag: 'New', label: 'AI campaign studio' },
  title: {
    leadStart: 'One',
    leadEnd: 'campaign',
    tailStart: 'Every',
    rotatingWords: ['channel', 'story', 'feed', 'inbox', 'screen']
  },
  description:
    'Design the master creative once. CampaignFlow adapts its crop, copy and layout for every channel in minutes.',
  primary: { label: 'Start free trial', href: '#start' }
}

const HeroSectionPage = () => {
  return (
    <div className='w-full [color-scheme:light] [--background:#f4f3ee] [--border:#e2e0d8] [--card-foreground:#111111] [--card:#ffffff] [--cf-accent-ink:#3f7f0e] [--cf-accent:#c9f26b] [--cf-ambient-strength:0.35] [--cf-cv-card:#f4f3ee] [--cf-cv-grey:#62615c] [--cf-cv-ink:#111111] [--cf-cv-line:#e7e5de] [--cf-cv-surface:#ffffff] [--cf-glow-a:#c9f26b] [--cf-glow-b:#ffffff] [--cf-glow-strength:40%] [--cf-on-accent:#111111] [--cf-subtext-shadow:none] [--cf-subtext:#62615c] [--foreground:#111111] [--muted-foreground:#62615c] [--primary-foreground:#ffffff] [--primary:#111111] [--ring:#111111] dark:[color-scheme:dark] dark:[--background:#0f0f12] dark:[--border:#2b2b31] dark:[--card-foreground:#f3f1ec] dark:[--card:#18181d] dark:[--cf-accent-ink:#c9f26b] dark:[--cf-ambient-strength:0.4] dark:[--cf-cv-card:#222228] dark:[--cf-cv-grey:#9c9890] dark:[--cf-cv-ink:#f3f1ec] dark:[--cf-cv-line:#2e2e35] dark:[--cf-cv-surface:#17171c] dark:[--cf-glow-a:#6b5cff] dark:[--cf-glow-b:#f2a65a] dark:[--cf-glow-strength:22%] dark:[--cf-on-accent:#0f0f12] dark:[--cf-subtext-shadow:0_1px_14px_rgb(0_0_0/0.55)] dark:[--cf-subtext:rgb(243_241_236/0.9)] dark:[--foreground:#f3f1ec] dark:[--muted-foreground:#9c9890] dark:[--primary-foreground:#0f0f12] dark:[--primary:#f3f1ec] dark:[--ring:#f3f1ec]'>
      <HeroSection navigationData={navigationData} heroData={heroData} />
    </div>
  )
}

export default HeroSectionPage
