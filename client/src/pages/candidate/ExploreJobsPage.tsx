import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { useRecruitment } from '../../hooks/useRecruitment'

export function ExploreJobsPage() {
  const { jobs } = useRecruitment()
  const [query, setQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('All')

  const openJobs = jobs.filter((job) => job.status === 'Open')
  const departments = ['All', ...Array.from(new Set(openJobs.map((j) => j.department)))]

  const normalized = query.trim().toLowerCase()
  const filtered = openJobs.filter((job) => {
    const matchesDept = departmentFilter === 'All' || job.department === departmentFilter
    const matchesQuery =
      job.title.toLowerCase().includes(normalized) ||
      job.stack.toLowerCase().includes(normalized) ||
      job.location.toLowerCase().includes(normalized)
    return matchesDept && matchesQuery
  })

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg">Explore Open Roles</h1>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Demo portal displaying synthetic positions shared with the Admin Command Center.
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
          placeholder="Search by title, skills, or location..."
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

      {filtered.length === 0 ? (
        <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No open roles match your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {filtered.map((job) => (
            <article
              key={job.id}
              className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-title-md">{job.title}</h2>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {job.department} · {job.location}
                  </p>
                </div>
                <StatusBadge label={job.status} tone="primary" variant="pill" />
              </div>

              <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {job.stack}
              </p>

              <div className="flex items-center gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                <Link
                  to={`/candidate/jobs/${job.id}`}
                  className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                >
                  View Details
                </Link>
                <Link
                  to={`/candidate/jobs/${job.id}/apply`}
                  className="px-3 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-medium ml-auto"
                >
                  Apply Now
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
