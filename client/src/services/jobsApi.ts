import type {
  ApiJob,
  EmploymentType,
  JobPayload,
  JobStatus,
  PaginatedResult,
} from '../types/api'
import { apiRequest } from './apiClient'

export interface JobQueryParams {
  search?: string
  department?: string
  employmentType?: EmploymentType | ''
  status?: JobStatus | ''
  page?: number
  limit?: number
}

function toQueryString(params: JobQueryParams): string {
  const sp = new URLSearchParams()
  if (params.search?.trim()) sp.set('search', params.search.trim())
  if (params.department && params.department !== 'All') sp.set('department', params.department)
  if (params.employmentType) sp.set('employmentType', params.employmentType)
  if (params.status) sp.set('status', params.status)
  if (params.page) sp.set('page', String(params.page))
  if (params.limit) sp.set('limit', String(params.limit))
  const qs = sp.toString()
  return qs ? `?${qs}` : ''
}

export function getPublicJobs(params: JobQueryParams = {}): Promise<PaginatedResult<ApiJob>> {
  return apiRequest<PaginatedResult<ApiJob>>(`/jobs${toQueryString(params)}`)
}

export function getPublicJob(id: string): Promise<{ job: ApiJob }> {
  return apiRequest<{ job: ApiJob }>(`/jobs/${encodeURIComponent(id)}`)
}

export function getAdminJobs(params: JobQueryParams = {}): Promise<PaginatedResult<ApiJob>> {
  return apiRequest<PaginatedResult<ApiJob>>(`/admin/jobs${toQueryString(params)}`)
}

export function getAdminJob(id: string): Promise<{ job: ApiJob }> {
  return apiRequest<{ job: ApiJob }>(`/admin/jobs/${encodeURIComponent(id)}`)
}

export function createAdminJob(payload: JobPayload): Promise<{ job: ApiJob }> {
  return apiRequest<{ job: ApiJob }>('/admin/jobs', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateAdminJob(
  id: string,
  payload: Partial<JobPayload>,
): Promise<{ job: ApiJob }> {
  return apiRequest<{ job: ApiJob }>(`/admin/jobs/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function deleteAdminJob(id: string): Promise<void> {
  return apiRequest<void>(`/admin/jobs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}
