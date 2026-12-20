import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useRecruitment } from '../../hooks/useRecruitment'
import { DEMO_CANDIDATE } from '../../types/recruitment'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_EXTENSIONS = ['.pdf', '.docx']

export function ApplyJobPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const navigate = useNavigate()
  const { jobs, addApplication } = useRecruitment()
  const job = jobs.find((j) => j.id === jobId)

  const [candidateName, setCandidateName] = useState(DEMO_CANDIDATE.name)
  const [email, setEmail] = useState(DEMO_CANDIDATE.email)
  const [phone, setPhone] = useState(DEMO_CANDIDATE.phone)
  const [experienceYears, setExperienceYears] = useState('3')
  const [summary, setSummary] = useState('')
  const [resumeFileName, setResumeFileName] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (!job || job.status !== 'Open') {
    return (
      <div className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-md items-start">
        <h1 className="font-headline text-headline-md">Applications Unavailable</h1>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {job ? 'This role is closed.' : 'This role could not be found.'}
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

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) {
      setResumeFileName('')
      return
    }
    const lowerName = file.name.toLowerCase()
    const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
    if (!hasValidExtension) {
      setError('Resume must be a PDF or DOCX file.')
      setResumeFileName('')
      e.target.value = ''
      return
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('Resume file size must be 5 MB or smaller.')
      setResumeFileName('')
      e.target.value = ''
      return
    }
    setError(null)
    setResumeFileName(file.name)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!candidateName.trim() || !email.trim() || !phone.trim() || !summary.trim()) {
      setError('Please fill in all required fields.')
      return
    }
    if (!resumeFileName) {
      setError('Please select a PDF or DOCX resume file.')
      return
    }
    const parsedYears = Number(experienceYears)
    if (Number.isNaN(parsedYears) || parsedYears < 0) {
      setError('Please enter valid years of experience.')
      return
    }

    const result = addApplication({
      jobId: job.id,
      candidateName,
      email,
      phone,
      experienceYears: parsedYears,
      summary,
      resumeFileName,
    })

    if (!result.ok) {
      setError(result.error ?? 'Could not submit application.')
      return
    }

    navigate('/candidate/applications')
  }

  return (
    <div className="flex flex-col gap-gutter-lg max-w-[680px]">
      <Link
        to={`/candidate/jobs/${job.id}`}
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
            Demo mode: no data or resume file is uploaded to a server.
          </p>
        </div>

        {error && (
          <p role="alert" className="text-body-sm text-light-error dark:text-dark-error">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1 text-label-sm">
            <span>Full Name *</span>
            <input
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-1 text-label-sm">
            <span>Email *</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-1 text-label-sm">
            <span>Phone *</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-1 text-label-sm">
            <span>Years of Experience *</span>
            <input
              type="number"
              min="0"
              max="50"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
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
            className="text-body-sm"
          />
          {resumeFileName && (
            <span className="font-mono text-label-sm text-light-primary dark:text-dark-primary">
              Selected: {resumeFileName} (validated locally, not uploaded)
            </span>
          )}
        </label>

        <div className="flex justify-end gap-gutter-sm pt-gutter-xs">
          <Link
            to={`/candidate/jobs/${job.id}`}
            className="px-3.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="px-4 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm font-medium"
          >
            Submit Application
          </button>
        </div>
      </form>
    </div>
  )
}
