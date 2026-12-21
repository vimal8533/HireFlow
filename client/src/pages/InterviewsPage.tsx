import { useCallback, useEffect, useState } from 'react'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useAuth } from '../hooks/useAuth'
import { ApiError } from '../services/apiClient'
import {
  getAdminApplications,
  updateAdminApplicationStatus,
} from '../services/applicationsApi'
import { getJobTitleFromApplication, type ApiApplication } from '../types/api'

export function InterviewsPage() {
  const { showToast } = useAuth()
  const [interviewing, setInterviewing] = useState<ApiApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadInterviews = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getAdminApplications({ status: 'Interview', limit: 50 })
      setInterviewing(res.items)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load interview candidates.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadInterviews()
  }, [loadInterviews])

  const handleUpdate = async (app: ApiApplication, status: 'Offered' | 'Rejected') => {
    try {
      await updateAdminApplicationStatus(app._id, status)
      showToast(`Updated ${app.candidateName} to ${status}`)
      await loadInterviews()
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update status.')
    }
  }

  return (
    <div className="xl:col-span-12 flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-headline text-title-md">Candidates in Interview Stage</h2>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Applications currently marked as Interview in MongoDB.
          </p>
        </div>
        <StatusBadge label={`${interviewing.length} active`} tone="primary" variant="pill" />
      </div>

      {error && (
        <p role="alert" className="text-body-sm text-light-error dark:text-dark-error">
          {error}
        </p>
      )}

      {loading ? (
        <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading interview candidates...
        </div>
      ) : interviewing.length === 0 ? (
        <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No applications are currently in the Interview stage.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {interviewing.map((app) => (
            <article
              key={app._id}
              className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <h3 className="font-headline text-title-md">{app.candidateName}</h3>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {getJobTitleFromApplication(app)} · {app.experienceYears} yrs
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
                  onClick={() => void handleUpdate(app, 'Offered')}
                  className="px-3 py-1 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-medium"
                >
                  Move to Offered
                </button>
                <button
                  type="button"
                  onClick={() => void handleUpdate(app, 'Rejected')}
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
