export type UserRole = 'admin' | 'candidate'
export type JobStatus = 'Open' | 'Closed'
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship'
export type ApplicationStatus =
  | 'Applied'
  | 'Shortlisted'
  | 'Interview'
  | 'Offered'
  | 'Rejected'

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Offered',
  'Rejected',
]

export const EMPLOYMENT_TYPES: EmploymentType[] = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
]

export interface ApiUser {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: string
  updatedAt: string
}

export interface ApiJob {
  _id: string
  title: string
  description: string
  department: string
  location: string
  stack: string
  employmentType: EmploymentType
  status: JobStatus
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface JobPayload {
  title: string
  description: string
  department: string
  location: string
  stack: string
  employmentType: EmploymentType
  status: JobStatus
}

export interface ApiResumeMetadata {
  originalName: string
  mimeType?: string
  sizeBytes?: number
  storageKey?: string
}

export interface ApiApplication {
  _id: string
  jobId: ApiJob | string
  candidateId: string
  candidateName: string
  email: string
  phone?: string
  experienceYears: number
  summary: string
  resume?: ApiResumeMetadata
  status: ApplicationStatus
  createdAt: string
  updatedAt: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface PaginatedResult<T> {
  items: T[]
  pagination: PaginationMeta
}

export interface AdminDashboardStats {
  totalJobs: number
  openJobs: number
  closedJobs: number
  totalApplications: number
  activeCandidates: number
  byStatus: Record<ApplicationStatus, number>
}

export function getJobFromApplication(app: ApiApplication): ApiJob | null {
  return typeof app.jobId === 'object' && app.jobId !== null ? app.jobId : null
}

export function getJobTitleFromApplication(app: ApiApplication): string {
  const job = getJobFromApplication(app)
  return job ? job.title : 'Position unavailable'
}
