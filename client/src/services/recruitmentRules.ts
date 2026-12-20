import type {
  Application,
  ApplicationInput,
  ApplicationStatus,
  Job,
  JobInput,
} from '../types/recruitment.ts'

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024
export const ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.docx']

export function validateJobInput(input: JobInput): string | null {
  if (
    !input.title.trim() ||
    !input.department.trim() ||
    !input.location.trim() ||
    !input.stack.trim()
  ) {
    return 'All fields are required.'
  }
  return null
}

export function createJobRecord(input: JobInput, id: string, createdAt: string): Job {
  return {
    id,
    title: input.title.trim(),
    department: input.department.trim(),
    location: input.location.trim(),
    stack: input.stack.trim(),
    status: 'Open',
    createdAt,
  }
}

export function updateJobRecord(jobs: Job[], id: string, input: JobInput): Job[] {
  return jobs.map((job) =>
    job.id === id
      ? {
          ...job,
          title: input.title.trim(),
          department: input.department.trim(),
          location: input.location.trim(),
          stack: input.stack.trim(),
        }
      : job,
  )
}

export function deleteJobAndLinkedApplications(
  jobs: Job[],
  applications: Application[],
  jobId: string,
): { jobs: Job[]; applications: Application[] } {
  return {
    jobs: jobs.filter((job) => job.id !== jobId),
    applications: applications.filter((app) => app.jobId !== jobId),
  }
}

export function validateApplicationInput(
  input: ApplicationInput,
  jobs: Job[],
  applications: Application[],
): string | null {
  if (
    !input.candidateName.trim() ||
    !input.email.trim() ||
    !input.phone.trim() ||
    !input.summary.trim()
  ) {
    return 'Please fill in all required fields.'
  }
  if (!EMAIL_PATTERN.test(input.email.trim())) {
    return 'Please enter a valid email address.'
  }
  if (!input.resumeFileName.trim()) {
    return 'Please select a PDF or DOCX resume file.'
  }
  if (Number.isNaN(input.experienceYears) || input.experienceYears < 0) {
    return 'Please enter valid years of experience.'
  }

  const job = jobs.find((j) => j.id === input.jobId)
  if (!job || job.status !== 'Open') {
    return 'This position is no longer accepting applications.'
  }

  const normalizedEmail = input.email.trim().toLowerCase()
  const isDuplicate = applications.some(
    (app) => app.jobId === input.jobId && app.email.trim().toLowerCase() === normalizedEmail,
  )
  if (isDuplicate) {
    return 'You have already applied to this position with that email.'
  }

  return null
}

export function updateApplicationStatusInList(
  applications: Application[],
  id: string,
  status: ApplicationStatus,
): Application[] {
  return applications.map((app) => (app.id === id ? { ...app, status } : app))
}
