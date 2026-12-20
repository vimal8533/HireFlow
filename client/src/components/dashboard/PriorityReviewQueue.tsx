import type { CandidateReview } from '../../types/dashboard'
import { StatusBadge } from '../ui/StatusBadge'
import { CandidateReviewItem } from './CandidateReviewItem'

interface PriorityReviewQueueProps {
  candidates: CandidateReview[]
  onAction: (message: string) => void
}

export function PriorityReviewQueue({ candidates, onAction }: PriorityReviewQueueProps) {
  return (
    <aside className="xl:col-span-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-lg flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-title-md">Priority Review Queue</h2>
        <StatusBadge label={`${candidates.length} urgent`} tone="tertiary" />
      </div>

      <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
        {candidates.map((candidate) => (
          <CandidateReviewItem
            key={candidate.id}
            candidate={candidate}
            onAction={onAction}
          />
        ))}
      </div>
    </aside>
  )
}
