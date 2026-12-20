import { StatusBadge } from '../components/ui/StatusBadge'
import { useRecruitment } from '../context/RecruitmentContext'

export function InterviewsPage() {
  const { jobs, applications, updateApplicationStatus } = useRecruitment()
  const interviewing = applications.filter((app) => app.status === 'Interview')
  const getJobTitle = (jobId: string) => jobs.find((j) => j.id === jobId)?.title ?? 'Unknown role'

  return (
    <div className="xl:col-span-12 flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-headline text-title-md">Candidates in Interview Stage</h2>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Applications currently marked as Interview in the Talent Pool.
          </p>
        </div>
        <StatusBadge label={`${interviewing.length} active`} tone="primary" variant="pill" />
      </div>

      {interviewing.length === 0 ? (
        <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No applications are currently in the Interview stage.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {interviewing.map((app) => (
            <article
              key={app.id}
              className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <h3 className="font-headline text-title-md">{app.candidateName}</h3>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {getJobTitle(app.jobId)} · {app.experienceYears} yrs
                  </p>
                </div>
                <StatusBadge label={app.status} tone="primary" variant="pill" />
              </div>

              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {app.summary}
              </p>

              <div className="flex items-center gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => updateApplicationStatus(app.id, 'Offered')}
                  className="px-3 py-1 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-medium"
                >
                  Move to Offered
                </button>
                <button
                  type="button"
                  onClick={() => updateApplicationStatus(app.id, 'Rejected')}
                  className="px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-error dark:text-dark-error"
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
