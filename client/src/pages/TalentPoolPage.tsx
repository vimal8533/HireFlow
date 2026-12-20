import { useState } from 'react'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useRecruitment } from '../context/RecruitmentContext'
import { APPLICATION_STATUSES, type ApplicationStatus } from '../types/recruitment'

export function TalentPoolPage() {
  const { jobs, applications, updateApplicationStatus } = useRecruitment()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'All'>('All')
  const [selectedId, setSelectedId] = useState<string | null>(applications[0]?.id ?? null)

  const getJobTitle = (jobId: string) => jobs.find((j) => j.id === jobId)?.title ?? 'Unknown role'

  const normalized = query.trim().toLowerCase()
  const filtered = applications.filter((app) => {
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter
    const jobTitle = getJobTitle(app.jobId).toLowerCase()
    const matchesQuery =
      app.candidateName.toLowerCase().includes(normalized) ||
      app.email.toLowerCase().includes(normalized) ||
      jobTitle.includes(normalized)
    return matchesStatus && matchesQuery
  })

  const selectedApp = applications.find((a) => a.id === selectedId) ?? null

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
            placeholder="Search by candidate, email, or role..."
            className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm flex-1 focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
          />
          <label htmlFor="statusFilter" className="sr-only">
            Filter by status
          </label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | 'All')}
            className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
          >
            <option value="All">All statuses</option>
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {filtered.length === 0 ? (
            <p className="p-gutter-lg text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No applications match your filter.
            </p>
          ) : (
            filtered.map((app) => {
              const isSelected = app.id === selectedId
              return (
                <div
                  key={app.id}
                  className={`p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm transition-colors duration-state-change ease-state-change ${
                    isSelected
                      ? 'bg-light-surface-container dark:bg-dark-surface-container'
                      : 'hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(app.id)}
                    className="text-left min-w-0 flex-1"
                  >
                    <p className="font-medium text-body-md truncate">{app.candidateName}</p>
                    <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {getJobTitle(app.jobId)} · {app.experienceYears} yrs exp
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
                        updateApplicationStatus(app.id, e.target.value as ApplicationStatus)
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
            </div>

            <div className="flex items-center justify-between border-y border-light-outline-variant dark:border-dark-outline-variant py-gutter-sm text-body-sm">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Role
              </span>
              <span className="font-medium text-right">{getJobTitle(selectedApp.jobId)}</span>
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
              <span className="font-mono">{selectedApp.appliedAt}</span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Summary
              </span>
              <p className="text-body-sm leading-relaxed">{selectedApp.summary}</p>
            </div>

            <label className="flex flex-col gap-1 text-label-sm">
              <span>Application Status</span>
              <select
                value={selectedApp.status}
                onChange={(e) =>
                  updateApplicationStatus(selectedApp.id, e.target.value as ApplicationStatus)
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
