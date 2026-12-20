import type { DashboardMetric } from '../../types/dashboard'
import { StatusBadge } from '../ui/StatusBadge'

interface MetricCardProps {
  metric: DashboardMetric
}

export function MetricCard({ metric }: MetricCardProps) {
  return (
    <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-1">
      <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {metric.label}
      </span>
      <div className="flex items-baseline justify-between">
        <span className="font-headline text-headline-lg tabular-nums">{metric.value}</span>
        <StatusBadge label={metric.meta} tone={metric.tone} />
      </div>
    </div>
  )
}
