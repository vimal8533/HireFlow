import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { ApiError } from '../../services/apiClient'
import {
  getMyApplications,
  submitApplication,
  uploadMyResume,
} from '../../services/applicationsApi'
import { getPublicJob } from '../../services/jobsApi'
import type { ApiApplication, ApiJob } from '../../types/api'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_EXTENSIONS = ['.pdf', '.docx']

export function ApplyJobPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const navigate = useNavigate()
  const { user, showToast } = useAuth()

  const [job, setJob] = useState<ApiJob | null>(null)
  const [existingApp, setExistingApp] = useState<ApiApplication | null>(null)
  const [loadingJob, setLoadingJob] = useState(true)
  const [phone, setPhone] = useState('')
  const [experienceYears, setExperienceYears] = useState('3')
  const [summary, setSummary] = useState('')
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [createdAppId, setCreatedAppId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!jobId) return
    let cancelled = false
    setLoadingJob(true)
    Promise.all([getPublicJob(jobId), getMyApplications({ jobId, limit: 1 })])
      .then(([jobRes, appRes]) => {
        if (!cancelled) {
          setJob(jobRes.job)
          setExistingApp(appRes.items[0] ?? null)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setJob(null)
          setExistingApp(null)
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingJob(false)
      })
    return () => {
      cancelled = true
    }
  }, [jobId])

  if (loadingJob) {
    return (
      <div className="p-gutter-lg text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Loading application form...
      </div>
    )
  }

  if (!job || job.status !== 'Open') {
    return (
      <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md items-start">
        <h1 className="font-headline text-headline-md">Applications Unavailable</h1>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          This position is closed or could not be found.
        </p>
        <Link
          to="/candidate/jobs"
          className="px-3.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm"
        >
          Back to Explore Jobs
        </Link>
      </div>
    )
  }

  if (existingApp && !createdAppId) {
    return (
      <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md items-start">
        <h1 className="font-headline text-headline-md">Already Applied</h1>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          You have already submitted an application for <strong>{job.title}</strong>. Current
          status: <strong>{existingApp.status}</strong>.
        </p>
        <Link
          to="/candidate/applications"
          className="px-3.5 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-medium whitespace-nowrap"
        >
          View My Applications
        </Link>
      </div>
    )
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) {
      setResumeFile(null)
      return
    }
    const lowerName = file.name.toLowerCase()
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
    if (!hasValidExt) {
      setError('Resume must be a PDF or DOCX file.')
      setResumeFile(null)
      e.target.value = ''
      return
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('Resume file size must be 5 MB or smaller.')
      setResumeFile(null)
      e.target.value = ''
      return
    }
    setError(null)
    setResumeFile(file)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (
      !createdAppId &&
      (!summary.trim() || Number.isNaN(Number(experienceYears)) || Number(experienceYears) < 0)
    ) {
      setError('Please enter valid years of experience and a short summary.')
      return
    }
    if (!resumeFile) {
      setError('Please select a PDF or DOCX resume file.')
      return
    }

    setError(null)
    setSubmitting(true)
    let appId = createdAppId

    try {
      if (!appId) {
        const { application } = await submitApplication({
          jobId: job._id,
          phone: phone.trim() || undefined,
          experienceYears: Number(experienceYears),
          summary: summary.trim(),
        })
        appId = application._id
        setCreatedAppId(appId)
      }

      await uploadMyResume(appId, resumeFile)
      showToast(`Application and resume submitted for "${job.title}"`)
      navigate('/candidate/applications', { replace: true })
    } catch (err) {
      if (appId && !createdAppId) {
        setError(
          `Your application was saved, but resume upload failed (${
            err instanceof ApiError ? err.message : 'upload error'
          }). Please retry uploading your resume below without creating a duplicate application.`,
        )
      } else {
        setError(err instanceof ApiError ? err.message : 'Failed to submit application.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-gutter-lg max-w-[680px]">
      <Link
        to={`/candidate/jobs/${job._id}`}
        className="text-label-sm text-light-primary dark:text-dark-primary hover:underline self-start"
      >
        ← Back to {job.title}
      </Link>

      <form
        onSubmit={handleSubmit}
        className="p-gutter-lg lg:p-gutter-xl rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md"
      >
        <div>
          <h1 className="font-headline text-headline-md">Apply for {job.title}</h1>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Applying as {user?.name} ({user?.email}).
          </p>
        </div>

        {error && (
          <p role="alert" className="text-body-sm text-light-error dark:text-dark-error">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1 text-label-sm">
            <span>Phone</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={submitting || Boolean(createdAppId)}
              placeholder="+1 555-0100"
              className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-1 text-label-sm">
            <span>Years of Experience *</span>
            <input
              type="number"
              min="0"
              max="60"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              disabled={submitting || Boolean(createdAppId)}
              className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-label-sm">
          <span>Short Summary *</span>
          <textarea
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            disabled={submitting || Boolean(createdAppId)}
            placeholder="Briefly highlight relevant experience..."
            className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
          />
        </label>

        <label className="flex flex-col gap-1 text-label-sm">
          <span>Resume (PDF or DOCX, max 5 MB) *</span>
          <input
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileChange}
            disabled={submitting}
            className="text-body-sm"
          />
          {resumeFile && (
            <span className="font-mono text-label-sm text-light-primary dark:text-dark-primary">
              Selected: {resumeFile.name} ({Math.ceil(resumeFile.size / 1024)} KB)
            </span>
          )}
        </label>

        <div className="flex justify-end gap-gutter-sm pt-gutter-xs">
          <Link
            to={`/candidate/jobs/${job._id}`}
            className="px-3.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm whitespace-nowrap"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-medium whitespace-nowrap disabled:opacity-60"
          >
            {submitting
              ? createdAppId
                ? 'Uploading resume...'
                : 'Submitting...'
              : createdAppId
                ? 'Retry Resume Upload'
                : 'Submit Application'}
          </button>
        </div>
      </form>
    </div>
  )
}
