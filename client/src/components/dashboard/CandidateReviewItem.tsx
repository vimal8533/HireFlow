import type { CandidateReview } from '../../types/dashboard'
import { StatusBadge } from '../ui/StatusBadge'

interface CandidateReviewItemProps {
  candidate: CandidateReview
  onAction: (message: string) => void
}

export function CandidateReviewItem({ candidate, onAction }: CandidateReviewItemProps) {
  return (
    <div className="py-gutter-md flex flex-col gap-gutter-sm">
      <div className="flex items-center justify-between gap-gutter-sm">
        <div>
          <p className="font-medium text-body-md">{candidate.name}</p>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {candidate.roleSummary}
          </p>
        </div>
        <StatusBadge label={candidate.stageLabel} tone={candidate.tone} />
      </div>
      <div className="flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => onAction(candidate.primaryAction.message)}
          className="flex-1 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-medium transition-opacity duration-state-change ease-state-change hover:opacity-90"
        >
          {candidate.primaryAction.label}
        </button>
        <button
          type="button"
          onClick={() => onAction(candidate.secondaryAction.message)}
          className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm transition-colors duration-state-change ease-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
        >
          {candidate.secondaryAction.label}
        </button>
      </div>
    </div>
  )
}
