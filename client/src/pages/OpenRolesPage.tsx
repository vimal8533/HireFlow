import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useRecruitment } from '../context/RecruitmentContext'
import type { Job, JobInput } from '../types/recruitment'

const EMPTY_FORM: JobInput = {
  title: '',
  department: '',
  location: '',
  stack: '',
}

export function OpenRolesPage() {
  const { jobs, applications, addJob, updateJob, toggleJobStatus, deleteJob } = useRecruitment()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<JobInput>(EMPTY_FORM)
  const [error, setError] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingId(null)
      setForm(EMPTY_FORM)
      setError(null)
      setShowForm(true)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const normalized = query.trim().toLowerCase()
  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(normalized) ||
      job.department.toLowerCase().includes(normalized) ||
      job.location.toLowerCase().includes(normalized) ||
      job.stack.toLowerCase().includes(normalized),
  )

  const openCreateForm = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError(null)
    setShowForm(true)
  }

  const openEditForm = (job: Job) => {
    setEditingId(job.id)
    setForm({
      title: job.title,
      department: job.department,
      location: job.location,
      stack: job.stack,
    })
    setError(null)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError(null)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (
      !form.title.trim() ||
      !form.department.trim() ||
      !form.location.trim() ||
      !form.stack.trim()
    ) {
      setError('All fields are required.')
      return
    }
    if (editingId) {
      updateJob(editingId, form)
    } else {
      addJob(form)
    }
    closeForm()
  }

  const getApplicantCount = (jobId: string) =>
    applications.filter((app) => app.jobId === jobId).length

  return (
    <div className="xl:col-span-12 flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <label htmlFor="jobsSearch" className="sr-only">
            Search jobs
          </label>
          <input
            id="jobsSearch"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search roles by title, team, or location..."
            className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm w-full sm:w-80 focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
          />
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="px-3.5 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-lg font-medium flex items-center gap-1.5 self-start sm:self-auto"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
            add
          </span>
          <span>New Role</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-md">
              {editingId ? 'Edit Role' : 'Create New Role'}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
            >
              Cancel
            </button>
          </div>

          {error && (
            <p role="alert" className="text-body-sm text-light-error dark:text-dark-error">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1 text-label-sm">
              <span>Role Title *</span>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Backend Engineer"
                className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm">
              <span>Department *</span>
              <input
                type="text"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                placeholder="e.g. Engineering"
                className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm">
              <span>Location *</span>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="e.g. Remote"
                className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm">
              <span>Primary Stack *</span>
              <input
                type="text"
                value={form.stack}
                onChange={(e) => setForm((f) => ({ ...f, stack: e.target.value }))}
                placeholder="e.g. Node.js / MongoDB"
                className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
              />
            </label>
          </div>

          <div className="flex justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={closeForm}
              className="px-3.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-medium"
            >
              {editingId ? 'Save Changes' : 'Create Role'}
            </button>
          </div>
        </form>
      )}

      {filteredJobs.length === 0 ? (
        <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No roles match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {filteredJobs.map((job) => {
            const count = getApplicantCount(job.id)
            const isConfirming = confirmDeleteId === job.id
            return (
              <article
                key={job.id}
                className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md"
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <h3 className="font-headline text-title-md">{job.title}</h3>
                    <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {job.department} · {job.location} · {job.stack}
                    </p>
                  </div>
                  <StatusBadge
                    label={job.status}
                    tone={job.status === 'Open' ? 'primary' : 'tertiary'}
                    variant="pill"
                  />
                </div>

                <div className="flex items-center justify-between text-mono-sm font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span>{count} applicant{count === 1 ? '' : 's'}</span>
                  <span>Posted {job.createdAt}</span>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <button
                    type="button"
                    onClick={() => openEditForm(job)}
                    className="px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleJobStatus(job.id)}
                    className="px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                  >
                    {job.status === 'Open' ? 'Close' : 'Reopen'}
                  </button>
                  {isConfirming ? (
                    <div className="flex items-center gap-gutter-xs ml-auto">
                      <span className="text-label-sm text-light-error dark:text-dark-error">
                        Delete?
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          deleteJob(job.id)
                          setConfirmDeleteId(null)
                        }}
                        className="px-2.5 py-1 rounded bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error text-label-sm font-medium"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(job.id)}
                      className="px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-error dark:text-dark-error ml-auto hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                    >
                      Delete
                    </button>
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
