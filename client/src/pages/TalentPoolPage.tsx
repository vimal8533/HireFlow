import { useCallback, useEffect, useState } from 'react'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useAuth } from '../hooks/useAuth'
import { ApiError } from '../services/apiClient'
import {
  downloadAdminResume,
  getAdminApplications,
  updateAdminApplicationStatus,
} from '../services/applicationsApi'
import {
  APPLICATION_STATUSES,
  getJobTitleFromApplication,
  type ApiApplication,
  type ApplicationStatus,
} from '../types/api'

export function TalentPoolPage() {
  const { showToast } = useAuth()
  const [applications, setApplications] = useState<ApiApplication[]>([])
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | ''>('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loadApplications = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getAdminApplications({
        search: query,
        status: statusFilter,
        limit: 50,
      })
      setApplications(res.items)
      setSelectedId((prev) =>
        prev && res.items.some((a) => a._id === prev) ? prev : (res.items[0]?._id ?? null),
      )
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load applications.')
    } finally {
      setLoading(false)
    }
  }, [query, statusFilter])

  useEffect(() => {
    void loadApplications()
  }, [loadApplications])

  const handleStatusChange = async (appId: string, status: ApplicationStatus) => {
    try {
      const { application } = await updateAdminApplicationStatus(appId, status)
      setApplications((prev) => prev.map((a) => (a._id === appId ? application : a)))
      showToast(`Updated ${application.candidateName} to ${status}`)
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update status.')
    }
  }

  const handleDownloadResume = async (app: ApiApplication) => {
    if (!app.resume?.originalName) return
    setDownloadingId(app._id)
    try {
      await downloadAdminResume(app._id, app.resume.originalName)
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to download resume.')
    } finally {
      setDownloadingId(null)
    }
  }

  const selectedApp = applications.find((a) => a._id === selectedId) ?? null

  return (
    <>
      <div className="xl:col-span-8 flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row gap-gutter-sm">
          <label htmlFor="talentSearch" className="sr-only">
            Search applications
          </label>
          <input
            id="talentSearch"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by candidate name or email..."
            className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm flex-1 focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
          />
          <label htmlFor="statusFilter" className="sr-only">
            Filter by status
          </label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | '')}
            className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
          >
            <option value="">All statuses</option>
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p role="alert" className="text-body-sm text-light-error dark:text-dark-error">
            {error}
          </p>
        )}

        <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {loading ? (
            <p className="p-gutter-lg text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Loading applications...
            </p>
          ) : applications.length === 0 ? (
            <p className="p-gutter-lg text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No applications match your filter.
            </p>
          ) : (
            applications.map((app) => {
              const isSelected = app._id === selectedId
              return (
                <div
                  key={app._id}
                  className={`p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm transition-colors duration-state-change ease-state-change ${
                    isSelected
                      ? 'bg-light-surface-container dark:bg-dark-surface-container'
                      : 'hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(app._id)}
                    className="text-left min-w-0 flex-1"
                  >
                    <p className="font-medium text-body-md truncate">{app.candidateName}</p>
                    <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {getJobTitleFromApplication(app)} · {app.experienceYears} yrs exp
                    </p>
                  </button>

                  <div className="flex items-center gap-gutter-sm">
                    <StatusBadge
                      label={app.status}
                      tone={app.status === 'Rejected' || app.status === 'Applied' ? 'tertiary' : 'primary'}
                      variant="pill"
                    />
                    <select
                      aria-label={`Update status for ${app.candidateName}`}
                      value={app.status}
                      onChange={(e) =>
                        void handleStatusChange(app._id, e.target.value as ApplicationStatus)
                      }
                      className="px-2 py-1 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-label-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
                    >
                      {APPLICATION_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      <aside className="xl:col-span-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-lg flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-md">Candidate Details</h2>
        {!selectedApp ? (
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Select a candidate to view application details.
          </p>
        ) : (
          <div className="flex flex-col gap-gutter-md">
            <div>
              <p className="font-headline text-headline-md">{selectedApp.candidateName}</p>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {selectedApp.email}
              </p>
              {selectedApp.phone && (
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {selectedApp.phone}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between border-y border-light-outline-variant dark:border-dark-outline-variant py-gutter-sm text-body-sm">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Role
              </span>
              <span className="font-medium text-right">
                {getJobTitleFromApplication(selectedApp)}
              </span>
            </div>

            <div className="flex items-center justify-between text-body-sm">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Experience
              </span>
              <span className="font-mono">{selectedApp.experienceYears} years</span>
            </div>

            <div className="flex items-center justify-between text-body-sm">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Applied
              </span>
              <span className="font-mono">{selectedApp.createdAt.slice(0, 10)}</span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Summary
              </span>
              <p className="text-body-sm leading-relaxed">{selectedApp.summary}</p>
            </div>

            {selectedApp.resume?.storageKey && (
              <div className="flex flex-col gap-1.5 pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Resume ({selectedApp.resume.originalName})
                </span>
                <button
                  type="button"
                  disabled={downloadingId === selectedApp._id}
                  onClick={() => void handleDownloadResume(selectedApp)}
                  className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container disabled:opacity-60"
                >
                  {downloadingId === selectedApp._id ? 'Downloading...' : 'Download Resume'}
                </button>
              </div>
            )}

            <label className="flex flex-col gap-1 text-label-sm">
              <span>Application Status</span>
              <select
                value={selectedApp.status}
                onChange={(e) =>
                  void handleStatusChange(selectedApp._id, e.target.value as ApplicationStatus)
                }
                className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </aside>
    </>
  )
}
