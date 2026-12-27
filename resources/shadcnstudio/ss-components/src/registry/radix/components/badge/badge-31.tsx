import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'

const BadgeTrendPillDemo = () => {
  return (
    <Badge variant='outline' className='rounded-full'>
      Revenue
      <IconPlaceholder
        lucide='TrendingUpIcon'
        tabler='IconTrendingUp'
        hugeicons='TradeUpIcon'
        phosphor='TrendUpIcon'
        remixicon='RiArrowRightUpLongLine'
        className='text-green-600 dark:text-green-400'
        aria-hidden='true'
      />
      12%
    </Badge>
  )
}

export default BadgeTrendPillDemo
