import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MetricCard } from '../components/dashboard/MetricCard'
import { PipelineMomentumChart } from '../components/dashboard/PipelineMomentumChart'
import { RequisitionsSection } from '../components/dashboard/RequisitionsSection'
import { StatusBadge } from '../components/ui/StatusBadge'
import { PIPELINE_DAYS } from '../data/dashboardData'
import { useAuth } from '../hooks/useAuth'
import { ApiError } from '../services/apiClient'
import {
  getAdminApplications,
  getAdminDashboardStats,
  updateAdminApplicationStatus,
} from '../services/applicationsApi'
import { getAdminJobs } from '../services/jobsApi'
import {
  getJobTitleFromApplication,
  type AdminDashboardStats,
  type ApiApplication,
  type ApiJob,
} from '../types/api'
import type { DashboardMetric, Requisition } from '../types/dashboard'

export function DashboardPage() {
  const navigate = useNavigate()
  const { showToast } = useAuth()
  const [stats, setStats] = useState<AdminDashboardStats | null>(null)
  const [openJobs, setOpenJobs] = useState<ApiJob[]>([])
  const [awaitingReview, setAwaitingReview] = useState<ApiApplication[]>([])
  const [filterQuery, setFilterQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [statsRes, jobsRes, appsRes] = await Promise.all([
        getAdminDashboardStats(),
        getAdminJobs({ status: 'Open', limit: 20 }),
        getAdminApplications({ status: 'Applied', limit: 10 }),
      ])
      setStats(statsRes)
      setOpenJobs(jobsRes.items)
      setAwaitingReview(appsRes.items)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load dashboard data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  const handleShortlist = async (app: ApiApplication) => {
    try {
      await updateAdminApplicationStatus(app._id, 'Shortlisted')
      showToast(`Shortlisted ${app.candidateName}`)
      await loadDashboard()
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update status.')
    }
  }

  const metrics: DashboardMetric[] = stats
    ? [
        {
          id: 'active-candidates',
          label: 'Active Candidates',
          value: String(stats.activeCandidates),
          meta: `${stats.totalApplications} total`,
          tone: 'primary',
        },
        {
          id: 'awaiting-review',
          label: 'Awaiting Review',
          value: String(stats.byStatus.Applied),
          meta: stats.byStatus.Applied > 0 ? 'Priority' : 'Clear',
          tone: 'tertiary',
        },
        {
          id: 'open-roles',
          label: 'Open Roles',
          value: String(stats.openJobs),
          meta: `${stats.byStatus.Interview} interviewing`,
          tone: 'primary',
        },
      ]
    : [
        { id: 'active-candidates', label: 'Active Candidates', value: '—', meta: 'Loading', tone: 'primary' },
        { id: 'awaiting-review', label: 'Awaiting Review', value: '—', meta: 'Loading', tone: 'tertiary' },
        { id: 'open-roles', label: 'Open Roles', value: '—', meta: 'Loading', tone: 'primary' },
      ]

  const requisitions: Requisition[] = openJobs.map((job) => ({
    id: job._id,
    title: job.title,
    locationAndStack: `${job.location} · ${job.stack}`,
    applicants: 0,
    progressPercent: 100,
    stageSummary: `${job.department} · ${job.employmentType}`,
    tone: 'primary',
  }))

  if (error) {
    return (
      <div className="xl:col-span-12 p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm items-start">
        <p role="alert" className="text-body-sm text-light-error dark:text-dark-error">
          {error}
        </p>
        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="px-3.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <>
      <div className="xl:col-span-8 flex flex-col gap-gutter-lg">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          {metrics.map((metric) => (
            <MetricCard key={metric.id} metric={metric} />
          ))}
        </section>

        <PipelineMomentumChart days={PIPELINE_DAYS} />

        {loading ? (
          <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Loading open requisitions...
          </div>
        ) : (
          <RequisitionsSection
            requisitions={requisitions}
            filterQuery={filterQuery}
            onFilterChange={setFilterQuery}
          />
        )}
      </div>

      <aside className="xl:col-span-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-md">Priority Review Queue</h2>
          <StatusBadge label={`${stats?.byStatus.Applied ?? 0} waiting`} tone="tertiary" />
        </div>

        {loading ? (
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Loading candidates...
          </p>
        ) : awaitingReview.length === 0 ? (
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-gutter-sm">
            No candidates currently awaiting initial review.
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {awaitingReview.map((candidate) => (
              <div key={candidate._id} className="py-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-body-md truncate">{candidate.candidateName}</p>
                    <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {getJobTitleFromApplication(candidate)} · {candidate.experienceYears} yrs
                    </p>
                  </div>
                  <StatusBadge label={candidate.status} tone="tertiary" />
                </div>
                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => void handleShortlist(candidate)}
                    className="flex-1 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-medium transition-opacity duration-state-change ease-state-change hover:opacity-90"
                  >
                    Shortlist
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/admin/talent-pool')}
                    className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm transition-colors duration-state-change ease-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>
    </>
  )
}
