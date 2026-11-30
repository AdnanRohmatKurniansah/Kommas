import { type LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  status?: 'success' | 'warning' | 'danger' | 'neutral'
  subtitle?: string
  trend?: string
}

const statusConfig = {
  success: {
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    valueColor: 'text-slate-900',
    subtitleColor: 'text-green-600',
  },
  warning: {
    iconBg: 'bg-yellow-100',
    iconColor: 'text-yellow-600',
    valueColor: 'text-yellow-700',
    subtitleColor: 'text-yellow-600',
  },
  danger: {
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
    valueColor: 'text-red-700',
    subtitleColor: 'text-red-600',
  },
  neutral: {
    iconBg: 'bg-slate-100',
    iconColor: 'text-slate-500',
    valueColor: 'text-slate-900',
    subtitleColor: 'text-slate-500',
  },
}

export function StatCard({
  title,
  value,
  icon: Icon,
  status = 'neutral',
  subtitle,
}: StatCardProps) {
  const cfg = statusConfig[status]

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              {title}
            </p>
            <p className={cn('text-3xl font-bold mt-2 tabular-nums', cfg.valueColor)}>
              {value}
            </p>
            {subtitle && (
              <p className={cn('text-xs mt-1.5 font-medium', cfg.subtitleColor)}>
                {subtitle}
              </p>
            )}
          </div>
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', cfg.iconBg)}>
            <Icon className={cn('h-5 w-5', cfg.iconColor)} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
