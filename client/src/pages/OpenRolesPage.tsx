import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useAuth } from '../hooks/useAuth'
import { ApiError } from '../services/apiClient'
import {
  createAdminJob,
  deleteAdminJob,
  getAdminJobs,
  updateAdminJob,
} from '../services/jobsApi'
import {
  EMPLOYMENT_TYPES,
  type ApiJob,
  type EmploymentType,
  type JobPayload,
  type JobStatus,
} from '../types/api'

const EMPTY_FORM: JobPayload = {
  title: '',
  description: '',
  department: '',
  location: '',
  stack: '',
  employmentType: 'Full-time',
  status: 'Open',
}

export function OpenRolesPage() {
  const { showToast } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [jobs, setJobs] = useState<ApiJob[]>([])
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<JobStatus | ''>('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(() => searchParams.get('new') === '1')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<JobPayload>(EMPTY_FORM)
  const [error, setError] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const loadJobs = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getAdminJobs({
        search: query,
        status: statusFilter,
        limit: 50,
      })
      setJobs(res.items)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load jobs.')
    } finally {
      setLoading(false)
    }
  }, [query, statusFilter])

  useEffect(() => {
    void loadJobs()
  }, [loadJobs])

  const openCreateForm = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError(null)
    setShowForm(true)
  }

  const openEditForm = (job: ApiJob) => {
    setEditingId(job._id)
    setForm({
      title: job.title,
      description: job.description,
      department: job.department,
      location: job.location,
      stack: job.stack,
      employmentType: job.employmentType,
      status: job.status,
    })
    setError(null)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError(null)
    if (searchParams.get('new') === '1') {
      setSearchParams({}, { replace: true })
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (
      !form.title.trim() ||
      !form.department.trim() ||
      !form.location.trim() ||
      !form.stack.trim()
    ) {
      setError('Title, department, location, and primary stack are required.')
      return
    }

    setError(null)
    setSubmitting(true)
    try {
      if (editingId) {
        await updateAdminJob(editingId, form)
        showToast(`Updated role "${form.title.trim()}"`)
      } else {
        await createAdminJob(form)
        showToast(`Created role "${form.title.trim()}"`)
      }
      closeForm()
      await loadJobs()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save role.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleStatus = async (job: ApiJob) => {
    const nextStatus: JobStatus = job.status === 'Open' ? 'Closed' : 'Open'
    try {
      await updateAdminJob(job._id, { status: nextStatus })
      showToast(`Marked "${job.title}" as ${nextStatus}`)
      await loadJobs()
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update job status.')
    }
  }

  const handleDelete = async (job: ApiJob) => {
    try {
      await deleteAdminJob(job._id)
      setConfirmDeleteId(null)
      showToast(`Deleted role "${job.title}"`)
      await loadJobs()
    } catch (err) {
      setConfirmDeleteId(null)
      showToast(
        err instanceof ApiError
          ? err.message
          : 'Failed to delete role. If applications exist, close the role instead.',
      )
    }
  }

  return (
    <div className="xl:col-span-12 flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
          <label htmlFor="jobsSearch" className="sr-only">
            Search jobs
          </label>
          <input
            id="jobsSearch"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search roles by title, team, or stack..."
            className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm w-full sm:w-80 focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
          />
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as JobStatus | '')}
            className="px-3 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
          >
            <option value="">All statuses</option>
            <option value="Open">Open</option>
            <option value="Closed">Closed</option>
          </select>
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
                disabled={submitting}
                className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm">
              <span>Department *</span>
              <input
                type="text"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                disabled={submitting}
                className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm">
              <span>Location *</span>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                disabled={submitting}
                className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm">
              <span>Primary Stack *</span>
              <input
                type="text"
                value={form.stack}
                onChange={(e) => setForm((f) => ({ ...f, stack: e.target.value }))}
                disabled={submitting}
                className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm">
              <span>Employment Type *</span>
              <select
                value={form.employmentType}
                onChange={(e) =>
                  setForm((f) => ({ ...f, employmentType: e.target.value as EmploymentType }))
                }
                disabled={submitting}
                className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
              >
                {EMPLOYMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-label-sm">
              <span>Status *</span>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as JobStatus }))}
                disabled={submitting}
                className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
              >
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1 text-label-sm">
            <span>Description</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              disabled={submitting}
              className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
            />
          </label>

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
              disabled={submitting}
              className="px-3.5 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-medium disabled:opacity-60"
            >
              {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Role'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading roles...
        </div>
      ) : jobs.length === 0 ? (
        <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No roles match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {jobs.map((job) => {
            const isConfirming = confirmDeleteId === job._id
            return (
              <article
                key={job._id}
                className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md"
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <h3 className="font-headline text-title-md">{job.title}</h3>
                    <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {job.department} · {job.location} · {job.employmentType}
                    </p>
                  </div>
                  <StatusBadge
                    label={job.status}
                    tone={job.status === 'Open' ? 'primary' : 'tertiary'}
                    variant="pill"
                  />
                </div>

                <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {job.stack}
                </p>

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
                    onClick={() => void handleToggleStatus(job)}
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
                        onClick={() => void handleDelete(job)}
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
                      onClick={() => setConfirmDeleteId(job._id)}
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
