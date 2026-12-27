import type { SVGProps } from 'react'

import { cn } from '@/lib/utils'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

export type IconName =
  | 'arrow-left-right'
  | 'arrow-right'
  | 'arrow-up-right'
  | 'battery-full'
  | 'book-open'
  | 'briefcase'
  | 'calendar'
  | 'camera'
  | 'car'
  | 'check'
  | 'chevron-down'
  | 'circle-check'
  | 'clock'
  | 'cloud-sun'
  | 'compass'
  | 'credit-card'
  | 'eye-off'
  | 'globe'
  | 'handshake'
  | 'house'
  | 'image'
  | 'landmark'
  | 'life-buoy'
  | 'loader-circle'
  | 'mail'
  | 'map'
  | 'menu'
  | 'message-circle'
  | 'moon'
  | 'music'
  | 'newspaper'
  | 'nfc'
  | 'notebook'
  | 'pen-tool'
  | 'phone'
  | 'piggy-bank'
  | 'plane'
  | 'plus'
  | 'receipt'
  | 'rocket'
  | 'settings'
  | 'shield-check'
  | 'shield-x'
  | 'shopping-bag'
  | 'signal'
  | 'smartphone'
  | 'sparkles'
  | 'star'
  | 'sun'
  | 'tag'
  | 'triangle-alert'
  | 'tv'
  | 'user'
  | 'users'
  | 'wallet'
  | 'wifi'
  | 'x'
  | 'zap'

type FundraIconProps = { name: IconName; className?: string; strokeWidth?: number }

// Data files name their icons, so every glyph here stays a literal IconPlaceholder
export const FundraIcon = ({ name, className, strokeWidth }: FundraIconProps) => {
  switch (name) {
    case 'arrow-left-right':
      return (
        <IconPlaceholder
          lucide='ArrowLeftRightIcon'
          tabler='IconArrowsLeftRight'
          hugeicons='ArrowLeftRightIcon'
          phosphor='ArrowsLeftRight'
          remixicon='RiArrowLeftRightLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'arrow-right':
      return (
        <IconPlaceholder
          lucide='ArrowRightIcon'
          tabler='IconArrowRight'
          hugeicons='ArrowRight02Icon'
          phosphor='ArrowRightIcon'
          remixicon='RiArrowRightLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'arrow-up-right':
      return (
        <IconPlaceholder
          lucide='ArrowUpRightIcon'
          tabler='IconArrowUpRight'
          hugeicons='ArrowUpRight01Icon'
          phosphor='ArrowUpRightIcon'
          remixicon='RiArrowRightUpLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'battery-full':
      return (
        <IconPlaceholder
          lucide='BatteryFullIcon'
          tabler='IconBatteryFilled'
          hugeicons='BatteryFullIcon'
          phosphor='BatteryFullIcon'
          remixicon='RiBatteryLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'book-open':
      return (
        <IconPlaceholder
          lucide='BookOpenIcon'
          tabler='IconBook'
          hugeicons='BookOpen01Icon'
          phosphor='BookOpenIcon'
          remixicon='RiBookOpenLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'briefcase':
      return (
        <IconPlaceholder
          lucide='BriefcaseIcon'
          tabler='IconBriefcase2'
          hugeicons='Briefcase09Icon'
          phosphor='SuitcaseIcon'
          remixicon='RiBriefcase3Line'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'calendar':
      return (
        <IconPlaceholder
          lucide='CalendarIcon'
          tabler='IconCalendar'
          hugeicons='Calendar04Icon'
          phosphor='CalendarBlankIcon'
          remixicon='RiCalendarLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'camera':
      return (
        <IconPlaceholder
          lucide='CameraIcon'
          tabler='IconCamera'
          hugeicons='Camera01Icon'
          phosphor='CameraIcon'
          remixicon='RiCameraLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'car':
      return (
        <IconPlaceholder
          lucide='CarIcon'
          tabler='IconCar'
          hugeicons='Car03Icon'
          phosphor='CarProfileIcon'
          remixicon='RiCarLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'check':
      return (
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'chevron-down':
      return (
        <IconPlaceholder
          lucide='ChevronDownIcon'
          tabler='IconChevronDown'
          hugeicons='ArrowDown01Icon'
          phosphor='CaretDownIcon'
          remixicon='RiArrowDownSLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'circle-check':
      return (
        <IconPlaceholder
          lucide='CircleCheckIcon'
          tabler='IconCircleCheck'
          hugeicons='CheckmarkCircle02Icon'
          phosphor='CheckCircleIcon'
          remixicon='RiCheckboxCircleLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'clock':
      return (
        <IconPlaceholder
          lucide='ClockIcon'
          tabler='IconClock'
          hugeicons='Clock01Icon'
          phosphor='ClockIcon'
          remixicon='RiTimeLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'cloud-sun':
      return (
        <IconPlaceholder
          lucide='CloudSunIcon'
          tabler='IconCloud'
          hugeicons='SunCloud01Icon'
          phosphor='CloudSunIcon'
          remixicon='RiSunCloudyLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'compass':
      return (
        <IconPlaceholder
          lucide='CompassIcon'
          tabler='IconCompass'
          hugeicons='Compass01Icon'
          phosphor='CompassIcon'
          remixicon='RiCompass3Line'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'credit-card':
      return (
        <IconPlaceholder
          lucide='CreditCardIcon'
          tabler='IconCreditCard'
          hugeicons='CreditCardIcon'
          phosphor='CreditCardIcon'
          remixicon='RiBankCardLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'eye-off':
      return (
        <IconPlaceholder
          lucide='EyeOffIcon'
          tabler='IconEyeOff'
          hugeicons='ViewOffSlashIcon'
          phosphor='EyeSlashIcon'
          remixicon='RiEyeOffLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'globe':
      return (
        <IconPlaceholder
          lucide='GlobeIcon'
          tabler='IconWorld'
          hugeicons='Globe02Icon'
          phosphor='GlobeIcon'
          remixicon='RiGlobalLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'handshake':
      return (
        <IconPlaceholder
          lucide='HandshakeIcon'
          tabler='IconHeartHandshake'
          hugeicons='Agreement02Icon'
          phosphor='HandshakeIcon'
          remixicon='RiServiceLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'house':
      return (
        <IconPlaceholder
          lucide='HouseIcon'
          tabler='IconHome'
          hugeicons='Home03Icon'
          phosphor='HouseIcon'
          remixicon='RiHome4Line'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'image':
      return (
        <IconPlaceholder
          lucide='ImageIcon'
          tabler='IconPhoto'
          hugeicons='Image02Icon'
          phosphor='ImageIcon'
          remixicon='RiImageLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'landmark':
      return (
        <IconPlaceholder
          lucide='LandmarkIcon'
          tabler='IconBuildingBank'
          hugeicons='LandmarkIcon'
          phosphor='BankIcon'
          remixicon='RiBankLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'life-buoy':
      return (
        <IconPlaceholder
          lucide='LifeBuoyIcon'
          tabler='IconLifebuoy'
          hugeicons='PieChart07Icon'
          phosphor='LifebuoyIcon'
          remixicon='RiLifebuoyLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'loader-circle':
      return (
        <IconPlaceholder
          lucide='LoaderCircleIcon'
          tabler='IconLoader2'
          hugeicons='RefreshIcon'
          phosphor='CircleNotchIcon'
          remixicon='RiLoader4Line'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'mail':
      return (
        <IconPlaceholder
          lucide='MailIcon'
          tabler='IconMail'
          hugeicons='MailIcon'
          phosphor='EnvelopeIcon'
          remixicon='RiMailLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'map':
      return (
        <IconPlaceholder
          lucide='MapIcon'
          tabler='IconMap2'
          hugeicons='MapsIcon'
          phosphor='MapTrifoldIcon'
          remixicon='RiMapLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'menu':
      return (
        <IconPlaceholder
          lucide='MenuIcon'
          tabler='IconMenu2'
          hugeicons='Menu01Icon'
          phosphor='ListIcon'
          remixicon='RiMenuLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'message-circle':
      return (
        <IconPlaceholder
          lucide='MessageCircleIcon'
          tabler='IconMessageCircle'
          hugeicons='MessageIcon'
          phosphor='ChatCircleIcon'
          remixicon='RiChat3Line'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'moon':
      return (
        <IconPlaceholder
          lucide='MoonIcon'
          tabler='IconMoon'
          hugeicons='Moon02Icon'
          phosphor='MoonIcon'
          remixicon='RiMoonLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'music':
      return (
        <IconPlaceholder
          lucide='MusicIcon'
          tabler='IconMusic'
          hugeicons='MusicNote03Icon'
          phosphor='MusicNotesSimpleIcon'
          remixicon='RiMusic2Line'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'newspaper':
      return (
        <IconPlaceholder
          lucide='NewspaperIcon'
          tabler='IconNews'
          hugeicons='Newspaper'
          phosphor='NewspaperIcon'
          remixicon='RiNewspaperLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'nfc':
      return (
        <IconPlaceholder
          lucide='NfcIcon'
          tabler='IconNfc'
          hugeicons='NfcIcon'
          phosphor='ContactlessPaymentIcon'
          remixicon='RiRfidLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'notebook':
      return (
        <IconPlaceholder
          lucide='NotebookIcon'
          tabler='IconNotebook'
          hugeicons='Notebook01Icon'
          phosphor='NotebookIcon'
          remixicon='RiBookletLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'pen-tool':
      return (
        <IconPlaceholder
          lucide='PenToolIcon'
          tabler='IconBallpen'
          hugeicons='PenTool03Icon'
          phosphor='PenNibIcon'
          remixicon='RiPenNibLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'phone':
      return (
        <IconPlaceholder
          lucide='PhoneIcon'
          tabler='IconPhone'
          hugeicons='Call02Icon'
          phosphor='PhoneIcon'
          remixicon='RiPhoneLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'piggy-bank':
      return (
        <IconPlaceholder
          lucide='PiggyBankIcon'
          tabler='IconPig'
          hugeicons='PiggyBankIcon'
          phosphor='PiggyBankIcon'
          remixicon='RiWallet3Line'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'plane':
      return (
        <IconPlaceholder
          lucide='PlaneIcon'
          tabler='IconPlaneTilt'
          hugeicons='Airplane01Icon'
          phosphor='AirplaneTiltIcon'
          remixicon='RiPlaneLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'plus':
      return (
        <IconPlaceholder
          lucide='PlusIcon'
          tabler='IconPlus'
          hugeicons='PlusSignIcon'
          phosphor='PlusIcon'
          remixicon='RiAddLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'receipt':
      return (
        <IconPlaceholder
          lucide='ReceiptIcon'
          tabler='IconReceipt'
          hugeicons='ReceiptCentIcon'
          phosphor='ReceiptIcon'
          remixicon='RiReceiptLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'rocket':
      return (
        <IconPlaceholder
          lucide='RocketIcon'
          tabler='IconRocket'
          hugeicons='Rocket01Icon'
          phosphor='RocketIcon'
          remixicon='RiRocketLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'settings':
      return (
        <IconPlaceholder
          lucide='SettingsIcon'
          tabler='IconSettings'
          hugeicons='SettingsIcon'
          phosphor='GearIcon'
          remixicon='RiSettings3Line'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'shield-check':
      return (
        <IconPlaceholder
          lucide='ShieldCheckIcon'
          tabler='IconShieldCheck'
          hugeicons='ShieldCheck'
          phosphor='ShieldCheckIcon'
          remixicon='RiShieldKeyholeLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'shield-x':
      return (
        <IconPlaceholder
          lucide='ShieldXIcon'
          tabler='IconShieldX'
          hugeicons='ShieldX'
          phosphor='ShieldSlashIcon'
          remixicon='RiShieldCrossLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'shopping-bag':
      return (
        <IconPlaceholder
          lucide='ShoppingBagIcon'
          tabler='IconShoppingBag'
          hugeicons='ShoppingBag03Icon'
          phosphor='ShoppingBagOpenIcon'
          remixicon='RiShoppingBag3Line'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'signal':
      return (
        <IconPlaceholder
          lucide='SignalIcon'
          tabler='IconCellSignal4'
          hugeicons='SignalFull01Icon'
          phosphor='CellSignalFullIcon'
          remixicon='RiSignalCellular3Line'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'smartphone':
      return (
        <IconPlaceholder
          lucide='SmartphoneIcon'
          tabler='IconDeviceMobile'
          hugeicons='SmartPhone01Icon'
          phosphor='DeviceMobileCameraIcon'
          remixicon='RiSmartphoneLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'sparkles':
      return (
        <IconPlaceholder
          lucide='SparklesIcon'
          tabler='IconSparkles'
          hugeicons='SparklesIcon'
          phosphor='SparkleIcon'
          remixicon='RiSparkling2Fill'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'star':
      return (
        <IconPlaceholder
          lucide='StarIcon'
          tabler='IconStar'
          hugeicons='StarIcon'
          phosphor='StarIcon'
          remixicon='RiStarFill'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'sun':
      return (
        <IconPlaceholder
          lucide='SunIcon'
          tabler='IconSun'
          hugeicons='Sun03Icon'
          phosphor='SunIcon'
          remixicon='RiSunLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'tag':
      return (
        <IconPlaceholder
          lucide='TagIcon'
          tabler='IconTag'
          hugeicons='Tag01Icon'
          phosphor='TagIcon'
          remixicon='RiPriceTag3Line'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'triangle-alert':
      return (
        <IconPlaceholder
          lucide='TriangleAlertIcon'
          tabler='IconAlertTriangle'
          hugeicons='AlertIcon'
          phosphor='WarningIcon'
          remixicon='RiAlertLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'tv':
      return (
        <IconPlaceholder
          lucide='TvIcon'
          tabler='IconDeviceTv'
          hugeicons='Tv01Icon'
          phosphor='TelevisionSimpleIcon'
          remixicon='RiTvLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'user':
      return (
        <IconPlaceholder
          lucide='UserIcon'
          tabler='IconUser'
          hugeicons='User02Icon'
          phosphor='UserIcon'
          remixicon='RiUserLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'users':
      return (
        <IconPlaceholder
          lucide='UsersIcon'
          tabler='IconUsers'
          hugeicons='UserMultiple03Icon'
          phosphor='UsersIcon'
          remixicon='RiGroupLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'wallet':
      return (
        <IconPlaceholder
          lucide='WalletIcon'
          tabler='IconWallet'
          hugeicons='WalletIcon'
          phosphor='WalletIcon'
          remixicon='RiWalletLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'wifi':
      return (
        <IconPlaceholder
          lucide='WifiIcon'
          tabler='IconWifi'
          hugeicons='Wifi01Icon'
          phosphor='WifiHighIcon'
          remixicon='RiWifiLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'x':
      return (
        <IconPlaceholder
          lucide='XIcon'
          tabler='IconX'
          hugeicons='Cancel01Icon'
          phosphor='XIcon'
          remixicon='RiCloseLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
    case 'zap':
      return (
        <IconPlaceholder
          lucide='ZapIcon'
          tabler='IconBolt'
          hugeicons='FlashIcon'
          phosphor='LightningIcon'
          remixicon='RiFlashlightLine'
          aria-hidden
          className={className}
          strokeWidth={strokeWidth}
        />
      )
  }
}

export const Wordmark = ({ name, className }: { name: string; className?: string }) => (
  <span className={cn('fd-wordmark inline-flex items-start', className)}>
    {name.toLowerCase()}
    <span aria-hidden className='fd-wordmark-dot' />
  </span>
)

// The tip sits at the box's top-left corner, so the cursor is placed by where it points
export const FundraCursor = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 20 28' fill='none' aria-hidden {...props}>
    <path
      d='M1.5 1.5v21.2l5.1-4.9 3.6 8.4 3.4-1.5-3.5-8.2h7.1L1.5 1.5Z'
      fill='#000'
      stroke='#fff'
      strokeWidth='1.5'
      strokeLinejoin='round'
      className='drop-shadow-[0_1px_1.5px_rgb(0_0_0/0.35)]'
    />
  </svg>
)

export const CardGlyph = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 100 140' fill='currentColor' aria-hidden {...props}>
    <path d='M30 140V58c0-30 18-46 46-46h20v22H78c-18 0-26 8-26 24v82H30Z' />
    <path d='M12 58h76v22H12z' />
  </svg>
)
