import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { ApiError } from '../../services/apiClient'
import {
  downloadMyResume,
  getMyApplications,
  uploadMyResume,
} from '../../services/applicationsApi'
import { getJobTitleFromApplication, type ApiApplication } from '../../types/api'

export function MyApplicationsPage() {
  const { user, showToast } = useAuth()
  const [applications, setApplications] = useState<ApiApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loadApplications = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getMyApplications({ limit: 50 })
      setApplications(res.items)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load your applications.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadApplications()
  }, [loadApplications])

  const handleDownload = async (app: ApiApplication) => {
    if (!app.resume?.originalName) return
    setBusyId(app._id)
    try {
      await downloadMyResume(app._id, app.resume.originalName)
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to download resume.')
    } finally {
      setBusyId(null)
    }
  }

  const handleReplace = async (app: ApiApplication, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setBusyId(app._id)
    try {
      const { resume } = await uploadMyResume(app._id, file)
      setApplications((prev) =>
        prev.map((item) => (item._id === app._id ? { ...item, resume } : item)),
      )
      showToast(`Updated resume to ${resume.originalName}`)
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to upload resume.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg">My Applications</h1>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Tracking applications submitted by <span className="font-mono">{user?.email}</span>.
        </p>
      </div>

      {error && (
        <p role="alert" className="text-body-sm text-light-error dark:text-dark-error">
          {error}
        </p>
      )}

      {loading ? (
        <div className="p-gutter-lg text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading your applications...
        </div>
      ) : applications.length === 0 ? (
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
          {applications.map((app) => {
            const isBusy = busyId === app._id
            return (
              <div
                key={app._id}
                className="p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
              >
                <div className="min-w-0">
                  <h2 className="font-headline text-title-md">{getJobTitleFromApplication(app)}</h2>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Applied {app.createdAt.slice(0, 10)}
                    {app.resume?.originalName ? ` · Resume: ${app.resume.originalName}` : ' · No resume uploaded'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
                  <StatusBadge
                    label={app.status}
                    tone={app.status === 'Rejected' || app.status === 'Applied' ? 'tertiary' : 'primary'}
                    variant="pill"
                  />
                  {app.resume?.storageKey && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDownload(app)}
                      className="px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container disabled:opacity-60"
                    >
                      Download
                    </button>
                  )}
                  <label className="px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm cursor-pointer hover:bg-light-surface-container dark:hover:bg-dark-surface-container">
                    <span>{app.resume?.storageKey ? 'Replace' : 'Upload'}</span>
                    <input
                      type="file"
                      accept=".pdf,.docx"
                      disabled={isBusy}
                      onChange={(e) => void handleReplace(app, e)}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
