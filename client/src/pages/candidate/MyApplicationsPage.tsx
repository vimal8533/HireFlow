import { Link } from 'react-router-dom'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { useRecruitment } from '../../hooks/useRecruitment'
import { DEMO_CANDIDATE } from '../../types/recruitment'

export function MyApplicationsPage() {
  const { jobs, applications } = useRecruitment()
  const myApps = applications.filter(
    (app) => app.email.trim().toLowerCase() === DEMO_CANDIDATE.email.toLowerCase(),
  )
  const getJobTitle = (jobId: string) => jobs.find((j) => j.id === jobId)?.title ?? 'Removed role'

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg">My Applications</h1>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Showing applications for demo candidate{' '}
          <span className="font-mono">{DEMO_CANDIDATE.email}</span>.
        </p>
      </div>

      {myApps.length === 0 ? (
        <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm items-start">
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            You haven&apos;t submitted any applications yet.
          </p>
          <Link
            to="/candidate/jobs"
            className="px-3.5 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-medium"
          >
            Explore Open Roles
          </Link>
        </div>
      ) : (
        <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {myApps.map((app) => (
            <div
              key={app.id}
              className="p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
            >
              <div>
                <h2 className="font-headline text-title-md">{getJobTitle(app.jobId)}</h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Applied {app.appliedAt}
                  {app.resumeFileName ? ` · Resume: ${app.resumeFileName}` : ''}
                </p>
              </div>
              <StatusBadge
                label={app.status}
                tone={app.status === 'Rejected' || app.status === 'Applied' ? 'tertiary' : 'primary'}
                variant="pill"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
