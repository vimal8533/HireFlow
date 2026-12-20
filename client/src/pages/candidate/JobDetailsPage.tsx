import { Link, useParams } from 'react-router-dom'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { useRecruitment } from '../../hooks/useRecruitment'

export function JobDetailsPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const { jobs } = useRecruitment()
  const job = jobs.find((j) => j.id === jobId)

  if (!job) {
    return (
      <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md items-start">
        <h1 className="font-headline text-headline-md">Position Not Found</h1>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          This job listing may have been removed.
        </p>
        <Link
          to="/candidate/jobs"
          className="px-3.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm"
        >
          Back to Explore Jobs
        </Link>
      </div>
    )
  }

  const isOpen = job.status === 'Open'

  return (
    <div className="flex flex-col gap-gutter-lg">
      <Link
        to="/candidate/jobs"
        className="text-label-sm text-light-primary dark:text-dark-primary hover:underline self-start"
      >
        ← Back to Explore Jobs
      </Link>

      <article className="p-gutter-lg lg:p-gutter-xl rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg">{job.title}</h1>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {job.department} · {job.location}
            </p>
          </div>
          <StatusBadge
            label={job.status}
            tone={isOpen ? 'primary' : 'tertiary'}
            variant="pill"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md border-y border-light-outline-variant dark:border-dark-outline-variant py-gutter-md text-body-sm">
          <div>
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant block">
              Primary Stack
            </span>
            <span className="font-mono font-medium">{job.stack}</span>
          </div>
          <div>
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant block">
              Posted Date
            </span>
            <span className="font-mono font-medium">{job.createdAt}</span>
          </div>
        </div>

        {isOpen ? (
          <div className="flex items-center justify-between gap-gutter-md">
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Applications submitted here appear immediately in the Admin Talent Pool (demo mode).
            </p>
            <Link
              to={`/candidate/jobs/${job.id}/apply`}
              className="px-4 py-2 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-lg font-medium shrink-0"
            >
              Apply Now
            </Link>
          </div>
        ) : (
          <p className="text-body-sm text-light-tertiary dark:text-dark-tertiary">
            This position is closed and is no longer accepting applications.
          </p>
        )}
      </article>
    </div>
  )
}
