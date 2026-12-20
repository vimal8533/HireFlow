import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MetricCard } from '../components/dashboard/MetricCard'
import { PipelineMomentumChart } from '../components/dashboard/PipelineMomentumChart'
import { RequisitionsSection } from '../components/dashboard/RequisitionsSection'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useRecruitment } from '../context/RecruitmentContext'
import { PIPELINE_DAYS } from '../data/dashboardData'
import type { DashboardMetric, Requisition } from '../types/dashboard'

export function DashboardPage() {
  const { jobs, applications, updateApplicationStatus } = useRecruitment()
  const [filterQuery, setFilterQuery] = useState('')
  const navigate = useNavigate()

  const activeCandidates = applications.filter((a) => a.status !== 'Rejected').length
  const awaitingReview = applications.filter((a) => a.status === 'Applied')
  const openJobs = jobs.filter((j) => j.status === 'Open')
  const interviewCount = applications.filter((a) => a.status === 'Interview').length

  const metrics: DashboardMetric[] = [
    {
      id: 'active-candidates',
      label: 'Active Candidates',
      value: String(activeCandidates),
      meta: `${applications.length} total`,
      tone: 'primary',
    },
    {
      id: 'awaiting-review',
      label: 'Awaiting Review',
      value: String(awaitingReview.length),
      meta: awaitingReview.length > 0 ? 'Priority' : 'Clear',
      tone: 'tertiary',
    },
    {
      id: 'open-roles',
      label: 'Open Roles',
      value: String(openJobs.length),
      meta: `${interviewCount} interviewing`,
      tone: 'primary',
    },
  ]

  const requisitions: Requisition[] = openJobs.map((job) => {
    const jobApps = applications.filter((a) => a.jobId === job.id)
    const interviewing = jobApps.filter((a) => a.status === 'Interview').length
    const offered = jobApps.filter((a) => a.status === 'Offered').length
    const progressPercent = jobApps.length === 0 ? 0 : Math.min(100, Math.round(((interviewing + offered) / jobApps.length) * 100))

    return {
      id: job.id,
      title: job.title,
      locationAndStack: `${job.location} · ${job.stack}`,
      applicants: jobApps.length,
      progressPercent,
      stageSummary: offered > 0 ? `${offered} Offered` : `${interviewing} in Interview`,
      tone: offered > 0 ? 'tertiary' : 'primary',
    }
  })

  const getJobTitle = (jobId: string) => jobs.find((j) => j.id === jobId)?.title ?? 'Unknown role'

  return (
    <>
      <div className="xl:col-span-8 flex flex-col gap-gutter-lg">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          {metrics.map((metric) => (
            <MetricCard key={metric.id} metric={metric} />
          ))}
        </section>

        <PipelineMomentumChart days={PIPELINE_DAYS} />

        <RequisitionsSection
          requisitions={requisitions}
          filterQuery={filterQuery}
          onFilterChange={setFilterQuery}
        />
      </div>

      <aside className="xl:col-span-4 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-md">Priority Review Queue</h2>
          <StatusBadge label={`${awaitingReview.length} waiting`} tone="tertiary" />
        </div>

        {awaitingReview.length === 0 ? (
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-gutter-sm">
            No candidates currently awaiting initial review.
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {awaitingReview.map((candidate) => (
              <div key={candidate.id} className="py-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-body-md truncate">{candidate.candidateName}</p>
                    <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {getJobTitle(candidate.jobId)} · {candidate.experienceYears} yrs
                    </p>
                  </div>
                  <StatusBadge label={candidate.status} tone="tertiary" />
                </div>
                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => updateApplicationStatus(candidate.id, 'Shortlisted')}
                    className="flex-1 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-medium transition-opacity duration-state-change ease-state-change hover:opacity-90"
                  >
                    Shortlist
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/talent-pool')}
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
