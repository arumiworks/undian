import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Header from '@/components/shadcn-studio/blocks/hero-section-57/header'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-57/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-57/hero-section-57'
import type { HeroContentType } from '@/components/shadcn-studio/blocks/hero-section-57/hero-section-57'

const navigation: NavigationType = {
  brand: { name: 'syntra', href: '#top' },
  links: [
    { label: 'Product', href: '#product' },
    { label: 'Solutions', href: '#solutions' },
    { label: 'Resources', href: '#resources' },
    { label: 'Pricing', href: '#pricing' }
  ],
  login: { label: 'Log in', href: '#log-in' },
  cta: { label: 'Get Started', href: '#get-started' }
}

const content: HeroContentType = {
  copy: {
    eyebrow: 'The intelligent workflow platform',
    headline: ['Build, automate', 'and scale your', 'workflows with'],
    accentWord: 'AI.',
    body: 'Connect your tools, automate repetitive work, and give your team a single intelligent system for everything that matters.',
    primaryCta: { label: 'Start Free', href: '#start' },
    secondaryCta: { label: 'See how it works', href: '#how-it-works' }
  },
  metrics: [
    {
      value: '10K+',
      label: 'Active teams',
      icon: (
        <IconPlaceholder
          key='users'
          lucide='UsersIcon'
          tabler='IconUsers'
          hugeicons='UserMultiple03Icon'
          phosphor='UsersIcon'
          remixicon='RiGroupLine'
          strokeWidth={1.25}
          aria-hidden
          className='text-foreground size-8 shrink-0'
        />
      )
    },
    {
      value: '4.9/5',
      label: 'Customer rating',
      icon: (
        <IconPlaceholder
          key='star'
          lucide='StarIcon'
          tabler='IconStar'
          hugeicons='StarIcon'
          phosphor='StarIcon'
          remixicon='RiStarLine'
          strokeWidth={1.25}
          aria-hidden
          className='text-foreground size-8 shrink-0'
        />
      )
    },
    {
      value: '99.9%',
      label: 'Uptime',
      icon: (
        <IconPlaceholder
          key='shield'
          lucide='ShieldCheckIcon'
          tabler='IconShieldCheck'
          hugeicons='ShieldCheck'
          phosphor='ShieldCheckIcon'
          remixicon='RiShieldCheckLine'
          strokeWidth={1.25}
          aria-hidden
          className='text-foreground size-8 shrink-0'
        />
      )
    }
  ],
  stages: [
    {
      title: 'Connected Sources',
      items: ['Apps', 'Documents', 'Business Data'],
      apps: ['Slack', 'GitHub', 'Salesforce'],
      side: 'right',
      icon: (
        <IconPlaceholder
          key='cable'
          lucide='CableIcon'
          tabler='IconPlug'
          hugeicons='Plug01Icon'
          phosphor='PlugIcon'
          remixicon='RiPlug3Line'
          strokeWidth={1.7}
          aria-hidden
          className='text-primary size-[1.25em]'
        />
      )
    },
    {
      title: 'Business Context',
      items: ['Knowledge', 'Memory', 'User Context'],
      apps: ['Google Slides', 'Notion', 'Google Drive'],
      side: 'left',
      icon: (
        <IconPlaceholder
          key='file-pen'
          lucide='FilePenIcon'
          tabler='IconFileText'
          hugeicons='File02Icon'
          phosphor='FileTextIcon'
          remixicon='RiFileTextLine'
          strokeWidth={1.7}
          aria-hidden
          className='text-primary size-[1.25em]'
        />
      )
    },
    {
      title: 'AI Intelligence',
      items: ['Reasoning', 'Analysis', 'Decisions'],
      apps: ['OpenAI', 'Gemini', 'Claude'],
      side: 'right',
      main: true
    },
    {
      title: 'Workflow Automation',
      items: ['Triggers', 'Actions', 'Processes'],
      apps: ['Zapier', 'Slack', 'Airtable'],
      side: 'left',
      icon: (
        <IconPlaceholder
          key='workflow'
          lucide='WorkflowIcon'
          tabler='IconSubtask'
          hugeicons='HierarchySquare01Icon'
          phosphor='TreeViewIcon'
          remixicon='RiNodeTree'
          strokeWidth={1.7}
          aria-hidden
          className='text-primary size-[1.25em]'
        />
      )
    },
    {
      title: 'Business Outcomes',
      items: ['Reports', 'Insights', 'Results'],
      apps: ['Notion', 'Google Sheets', 'Google Analytics'],
      side: 'right',
      icon: (
        <IconPlaceholder
          key='chart'
          lucide='ChartNoAxesColumnIncreasingIcon'
          tabler='IconAntennaBars5'
          hugeicons='ChartNoAxesColumnIncreasingIcon'
          phosphor='ChartBar'
          remixicon='RiSignalCellular3Line'
          strokeWidth={1.7}
          aria-hidden
          className='text-primary size-[1.25em]'
        />
      )
    }
  ]
}

const HeroSectionPage = () => {
  return (
    <div
      data-sy-root
      className='bg-background text-foreground w-full bg-[radial-gradient(ellipse_60%_70%_at_74%_52%,rgb(var(--sy-glow)/var(--sy-glow-a))_0%,rgb(var(--sy-glow)/0)_70%),radial-gradient(ellipse_40%_45%_at_78%_58%,rgb(255_122_47/0.07)_0%,rgb(255_122_47/0)_70%),radial-gradient(ellipse_50%_40%_at_100%_0%,rgb(var(--sy-corner)/0.7)_0%,rgb(var(--sy-corner)/0)_70%),var(--background)] font-[family-name:"Onest","Sy_Sans_Fallback",ui-sans-serif,system-ui,sans-serif] antialiased [--background:#f8f7f3] [--border:#d9d6d0] [--card:#f8f7f3] [--foreground:#171717] [--muted-foreground:#74716c] [--primary-foreground:#ffffff] [--primary:#ff7a2f] [--ring:#ff7a2f] [--sy-c1:#f3f1eb] [--sy-c2:#f2efe9] [--sy-c3:#efebe4] [--sy-c4:#e9e6df] [--sy-c5:#e6e2da] [--sy-c6:#e3dfd7] [--sy-c7:#dad6cd] [--sy-c8:#d9d5cc] [--sy-card-hi:rgb(255_255_255/0.9)] [--sy-card:rgb(255_255_255/0.82)] [--sy-conn-dot:#a8a399] [--sy-conn:#cfcac1] [--sy-corner:233_230_223] [--sy-float-seconds:6.5s] [--sy-float:10] [--sy-floor:#d3cfc6] [--sy-frost:248_247_243] [--sy-ghost:rgb(255_255_255/0.5)] [--sy-glass:#ffffff] [--sy-glow-a:0.95] [--sy-glow:255_255_255] [--sy-gutter:20px] [--sy-halo:rgb(255_255_255/0.9)] [--sy-line:rgb(23_23_23/0.06)] [--sy-nav-space:76px] [--sy-num:#cbc6bc] [--sy-s1:#ddd9d1] [--sy-s2:#dad6ce] [--sy-s3:#d9d6d0] [--sy-s4:#cfcbc1] [--sy-s5:#c9c5bb] [--sy-s6:#c9c5bc] [--sy-s7:#a7a298] [--sy-s8:#e3e0d9] [--sy-sh1:#6e6556] [--sy-sh2:#7c7566] [--sy-sh3:#8a8377] [--sy-sh4:#5d574d] [--sy-shadow-2:90_78_62] [--sy-shadow:60_50_40] [--sy-slot-a:#5f5a52] [--sy-slot-b:#8e897f] [--sy-tile:#ffffff] [--sy-white:#ffffff] sm:[--sy-gutter:32px] lg:[--sy-gutter:56px] dark:[color-scheme:dark] dark:[--background:#0f1113] dark:[--border:#2a2e33] dark:[--card:#0f1113] dark:[--foreground:#ececec] dark:[--muted-foreground:#9b9fa6] dark:[--sy-c1:#33363a] dark:[--sy-c2:#303337] dark:[--sy-c3:#2d3034] dark:[--sy-c4:#2b2e32] dark:[--sy-c5:#2a2d31] dark:[--sy-c6:#282b2f] dark:[--sy-c7:#222529] dark:[--sy-c8:#1c1f22] dark:[--sy-card-hi:rgb(255_255_255/0.05)] dark:[--sy-card:rgb(28_31_34/0.78)] dark:[--sy-conn-dot:#6b7178] dark:[--sy-conn:#3b4046] dark:[--sy-corner:36_40_44] dark:[--sy-floor:#2e3236] dark:[--sy-frost:15_17_19] dark:[--sy-ghost:rgb(255_255_255/0.04)] dark:[--sy-glass:#15171a] dark:[--sy-glow-a:0.04] dark:[--sy-halo:rgb(255_255_255/0.05)] dark:[--sy-line:rgb(255_255_255/0.08)] dark:[--sy-logo-ink:#f2f2f2] dark:[--sy-num:#7b8189] dark:[--sy-s1:#3e4247] dark:[--sy-s2:#3c4045] dark:[--sy-s3:#3a3f44] dark:[--sy-s4:#45494f] dark:[--sy-s5:#4a4f55] dark:[--sy-s6:#4a4f55] dark:[--sy-s7:#5b6168] dark:[--sy-s8:#17191c] dark:[--sy-sh1:#000000] dark:[--sy-sh2:#000000] dark:[--sy-sh3:#000000] dark:[--sy-sh4:#000000] dark:[--sy-shadow-2:0_0_0] dark:[--sy-shadow:0_0_0] dark:[--sy-slot-a:#0e1012] dark:[--sy-slot-b:#24282c] dark:[--sy-tile:#2a2d31] dark:[--sy-white:#3a3e43]'
    >
      <Header navigation={navigation} />
      <HeroSection content={content} />
    </div>
  )
}

export default HeroSectionPage
