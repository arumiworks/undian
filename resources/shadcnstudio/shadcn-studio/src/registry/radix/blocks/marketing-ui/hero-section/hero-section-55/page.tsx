import Header from '@/registry/radix/components/blocks/hero-section-55/header'
import type { NavigationType } from '@/registry/radix/components/blocks/hero-section-55/header'
import HeroSection from '@/registry/radix/components/blocks/hero-section-55/hero-section-55'
import type { HeadlineType } from '@/registry/radix/components/blocks/hero-section-55/headline-toggle'
import type { CertificateType, CredentialType } from '@/registry/radix/components/blocks/hero-section-55/verification'

const navigation: NavigationType = {
  brand: { name: 'Provably', href: '#top' },
  links: [
    { label: 'Certifications', href: '#certifications' },
    { label: 'For Business', href: '#business' },
    { label: 'Resources', href: '#resources' }
  ],
  cta: { label: 'Contact us', href: '#contact' }
}

const headline: HeadlineType = {
  eyebrow: 'Certification platform',
  lines: ['We make', 'skills'],
  lastWord: 'official.',
  subtext: 'We turn your skills into trusted, shareable credentials that open new opportunities.',
  explore: { label: 'Explore Certifications', href: '#certifications' },
  howItWorks: { label: 'See how it works', href: '#how-it-works' },
  toggle: {
    label: 'Verify skills',
    hint: { pointer: 'Click to verify', touch: 'Tap to verify' }
  }
}

const certificate: CertificateType = {
  kicker: 'Certificate',
  type: 'Professional Certificate',
  sampleLabel: 'Sample Credential',
  demoNote: 'Demonstration credential, not an issued certificate',
  recipientLabel: 'Awarded to',
  recipientNote: 'example recipient',
  status: { on: 'Verified', off: 'Not Yet Verified' },
  statusDetail: {
    on: 'Every skill on this sample has been checked.',
    off: 'Switch verification on to see this sample verified.'
  },
  hover: 'Inspect credential',
  share: { idle: 'Copy share link', done: 'Link copied', locked: 'Verify to share' },
  tilt: { rest: 9, verified: 4, hover: 0 }
}

const credentials: CredentialType[] = [
  {
    title: 'Product Design',
    recipient: 'Alex Rivera',
    accent: '#5a4ff0',
    icon: 'pen',
    skills: ['User research', 'Interaction design', 'Prototyping', 'Design systems']
  },
  {
    title: 'Data Analysis',
    recipient: 'Sam Okafor',
    accent: '#3d6ff0',
    icon: 'chart',
    skills: ['SQL', 'Data visualisation', 'Statistics', 'Dashboards']
  },
  {
    title: 'UX Writing',
    recipient: 'Mia Chen',
    accent: '#a24ee8',
    icon: 'type',
    skills: ['Microcopy', 'Voice & tone', 'Content testing', 'Information architecture']
  }
]

const HeroSectionPage = () => {
  return (
    <div className='bg-background text-foreground min-h-dvh w-full [--background:#ffffff] [--border:#eef0f5] [--card:#ffffff] [--foreground:#14151f] [--muted-foreground:#545869] [--primary-foreground:#ffffff] [--primary:#5a4ff0] [--pv-blue:#4f7cf3] [--pv-lavender:#e7e5fe] [--pv-muted:#8b8e9c] [--pv-off:#c4c6d0] [--pv-orchid:#c26ee6] [--pv-purple:#a35cf0] [--pv-violet-deep:#4639e2] [--ring:#5a4ff0] [text-rendering:auto]'>
      <HeroSection
        header={<Header navigation={navigation} />}
        headline={headline}
        credentials={credentials}
        certificate={certificate}
      />
    </div>
  )
}

export default HeroSectionPage
