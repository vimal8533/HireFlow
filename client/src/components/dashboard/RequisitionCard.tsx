import type { Requisition } from '../../types/dashboard'
import { StatusBadge } from '../ui/StatusBadge'

interface RequisitionCardProps {
  requisition: Requisition
}

export function RequisitionCard({ requisition }: RequisitionCardProps) {
  const barColorClass =
    requisition.tone === 'primary'
      ? 'bg-light-primary-container dark:bg-dark-primary'
      : 'bg-light-tertiary-container dark:bg-dark-tertiary'

  return (
    <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm">
      <div className="flex items-start justify-between gap-gutter-sm">
        <div>
          <h3 className="font-headline text-title-md">{requisition.title}</h3>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {requisition.locationAndStack}
          </p>
        </div>
        <StatusBadge label={String(requisition.applicants)} tone="primary" variant="pill" />
      </div>
      <div className="h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
        <div
          className={`h-full rounded-full ${barColorClass}`}
          style={{ width: `${requisition.progressPercent}%` }}
        />
      </div>
      <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {requisition.stageSummary}
      </span>
    </div>
  )
}
