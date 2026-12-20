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
  phone?: string
  experienceYears: number
  summary: string
  resumeFileName?: string
  status: ApplicationStatus
  appliedAt: string
}

export interface ApplicationInput {
  jobId: string
  candidateName: string
  email: string
  phone: string
  experienceYears: number
  summary: string
  resumeFileName: string
}

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Offered',
  'Rejected',
]

export const DEMO_CANDIDATE = {
  name: 'Jordan Lee',
  email: 'jordan.lee@example.com',
  phone: '+1 555-0148',
}
