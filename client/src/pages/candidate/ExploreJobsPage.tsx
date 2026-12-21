import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { ApiError } from '../../services/apiClient'
import { getMyApplications } from '../../services/applicationsApi'
import { getPublicJobs } from '../../services/jobsApi'
import {
  getJobFromApplication,
  type ApiApplication,
  type ApiJob,
} from '../../types/api'

export function ExploreJobsPage() {
  const [jobs, setJobs] = useState<ApiJob[]>([])
  const [appliedByJobId, setAppliedByJobId] = useState<Record<string, ApiApplication>>({})
  const [query, setQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadJobs = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [jobsRes, appsRes] = await Promise.all([
        getPublicJobs({
          search: query,
          department: departmentFilter,
          limit: 50,
        }),
        getMyApplications({ limit: 100 }),
      ])
      const map: Record<string, ApiApplication> = {}
      for (const app of appsRes.items) {
        const job = getJobFromApplication(app)
        const id = job ? job._id : typeof app.jobId === 'string' ? app.jobId : ''
        if (id) map[id] = app
      }
      setJobs(jobsRes.items)
      setAppliedByJobId(map)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load open jobs.')
    } finally {
      setLoading(false)
    }
  }, [query, departmentFilter])

  useEffect(() => {
    void loadJobs()
  }, [loadJobs])

  const departments = ['All', ...Array.from(new Set(jobs.map((j) => j.department)))]

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg">Explore Open Roles</h1>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Browse currently open positions at HireFlow.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-gutter-sm">
        <label htmlFor="candidateJobSearch" className="sr-only">
          Search open roles
        </label>
        <input
          id="candidateJobSearch"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, department, or stack..."
          className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm flex-1 focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
        />
        <label htmlFor="departmentFilter" className="sr-only">
          Filter by department
        </label>
        <select
          id="departmentFilter"
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
        >
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept === 'All' ? 'All departments' : dept}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="text-body-sm text-light-error dark:text-dark-error">
          {error}
        </p>
      )}

      {loading ? (
        <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading open roles...
        </div>
      ) : jobs.length === 0 ? (
        <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No open roles match your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {jobs.map((job) => {
            const existingApp = appliedByJobId[job._id]
            return (
              <article
                key={job._id}
                className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md"
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div className="min-w-0">
                    <h2 className="font-headline text-title-md">{job.title}</h2>
                    <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {job.department} · {job.location} · {job.employmentType}
                    </p>
                  </div>
                  <StatusBadge
                    label={existingApp ? existingApp.status : job.status}
                    tone={existingApp ? 'tertiary' : 'primary'}
                    variant="pill"
                  />
                </div>

                <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {job.stack}
                </p>

                <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <Link
                    to={`/candidate/jobs/${job._id}`}
                    className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm whitespace-nowrap hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                  >
                    View Details
                  </Link>
                  {existingApp ? (
                    <button
                      type="button"
                      disabled
                      className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant text-label-sm font-medium whitespace-nowrap ml-auto cursor-not-allowed opacity-80"
                    >
                      Already Applied
                    </button>
                  ) : (
                    <Link
                      to={`/candidate/jobs/${job._id}/apply`}
                      className="px-3 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-medium whitespace-nowrap ml-auto"
                    >
                      Apply Now
                    </Link>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
