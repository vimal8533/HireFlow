export type JobStatus = 'Open' | 'Closed'

export type ApplicationStatus =
  | 'Applied'
  | 'Shortlisted'
  | 'Interview'
  | 'Offered'
  | 'Rejected'

export interface Job {
  id: string
  title: string
  department: string
  location: string
  stack: string
  status: JobStatus
  createdAt: string
}

export interface JobInput {
  title: string
  department: string
  location: string
  stack: string
}

export interface Application {
  id: string
  jobId: string
  candidateName: string
  email: string
  experienceYears: number
  summary: string
  status: ApplicationStatus
  appliedAt: string
}

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Offered',
  'Rejected',
]
