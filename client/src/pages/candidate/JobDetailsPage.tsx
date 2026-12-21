import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { ApiError } from '../../services/apiClient'
import { getMyApplications } from '../../services/applicationsApi'
import { getPublicJob } from '../../services/jobsApi'
import type { ApiApplication, ApiJob } from '../../types/api'

export function JobDetailsPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const [job, setJob] = useState<ApiJob | null>(null)
  const [existingApp, setExistingApp] = useState<ApiApplication | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!jobId) return
    let cancelled = false
    setLoading(true)
    setError(null)
    Promise.all([getPublicJob(jobId), getMyApplications({ jobId, limit: 1 })])
      .then(([jobRes, appRes]) => {
        if (!cancelled) {
          setJob(jobRes.job)
          setExistingApp(appRes.items[0] ?? null)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Position not found.')
          setJob(null)
          setExistingApp(null)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [jobId])

  if (loading) {
    return (
      <div className="p-gutter-lg text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Loading job details...
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md items-start">
        <h1 className="font-headline text-headline-md">Position Not Available</h1>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {error ?? 'This job listing may have been closed or removed.'}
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
              {job.department} · {job.location} · {job.employmentType}
            </p>
          </div>
          <StatusBadge
            label={existingApp ? existingApp.status : job.status}
            tone={existingApp ? 'tertiary' : 'primary'}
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
            <span className="font-mono font-medium">{job.createdAt.slice(0, 10)}</span>
          </div>
        </div>

        {job.description && (
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-title-md">About this role</h2>
            <p className="text-body-sm leading-relaxed whitespace-pre-line">{job.description}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
          {existingApp ? (
            <>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                You already applied to this position. Current status:{' '}
                <strong className="font-medium text-light-on-surface dark:text-dark-on-surface">
                  {existingApp.status}
                </strong>
                .
              </p>
              <div className="flex items-center gap-gutter-sm shrink-0">
                <button
                  type="button"
                  disabled
                  className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant text-label-sm font-medium whitespace-nowrap cursor-not-allowed opacity-80"
                >
                  Already Applied
                </button>
                <Link
                  to="/candidate/applications"
                  className="px-3.5 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm whitespace-nowrap hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                >
                  My Applications
                </Link>
              </div>
            </>
          ) : (
            <Link
              to={`/candidate/jobs/${job._id}/apply`}
              className="px-4 py-2 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-lg font-medium whitespace-nowrap shrink-0 ml-auto"
            >
              Apply Now
            </Link>
          )}
        </div>
      </article>
    </div>
  )
}
