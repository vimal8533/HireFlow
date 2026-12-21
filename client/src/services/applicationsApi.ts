import type {
  AdminDashboardStats,
  ApiApplication,
  ApiResumeMetadata,
  ApplicationStatus,
  PaginatedResult,
} from '../types/api'
import { apiDownloadFile, apiRequest, apiUpload } from './apiClient'

export interface ApplicationQueryParams {
  search?: string
  jobId?: string
  status?: ApplicationStatus | ''
  page?: number
  limit?: number
}

function toQueryString(params: ApplicationQueryParams): string {
  const sp = new URLSearchParams()
  if (params.search?.trim()) sp.set('search', params.search.trim())
  if (params.jobId) sp.set('jobId', params.jobId)
  if (params.status) sp.set('status', params.status)
  if (params.page) sp.set('page', String(params.page))
  if (params.limit) sp.set('limit', String(params.limit))
  const qs = sp.toString()
  return qs ? `?${qs}` : ''
}

export function submitApplication(payload: {
  jobId: string
  phone?: string
  experienceYears: number
  summary: string
}): Promise<{ application: ApiApplication }> {
  return apiRequest<{ application: ApiApplication }>('/applications', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getMyApplications(
  params: ApplicationQueryParams = {},
): Promise<PaginatedResult<ApiApplication>> {
  return apiRequest<PaginatedResult<ApiApplication>>(`/applications/me${toQueryString(params)}`)
}

export function getMyApplication(id: string): Promise<{ application: ApiApplication }> {
  return apiRequest<{ application: ApiApplication }>(`/applications/me/${encodeURIComponent(id)}`)
}

export function uploadMyResume(
  applicationId: string,
  file: File,
): Promise<{ resume: ApiResumeMetadata }> {
  const formData = new FormData()
  formData.append('resume', file)
  return apiUpload<{ resume: ApiResumeMetadata }>(
    `/applications/me/${encodeURIComponent(applicationId)}/resume`,
    formData,
  )
}

export function downloadMyResume(applicationId: string, fallbackName: string): Promise<void> {
  return apiDownloadFile(
    `/applications/me/${encodeURIComponent(applicationId)}/resume`,
    fallbackName,
  )
}

export function getAdminApplications(
  params: ApplicationQueryParams = {},
): Promise<PaginatedResult<ApiApplication>> {
  return apiRequest<PaginatedResult<ApiApplication>>(
    `/admin/applications${toQueryString(params)}`,
  )
}

export function getAdminApplication(id: string): Promise<{ application: ApiApplication }> {
  return apiRequest<{ application: ApiApplication }>(
    `/admin/applications/${encodeURIComponent(id)}`,
  )
}

export function updateAdminApplicationStatus(
  id: string,
  status: ApplicationStatus,
): Promise<{ application: ApiApplication }> {
  return apiRequest<{ application: ApiApplication }>(
    `/admin/applications/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
  )
}

export function downloadAdminResume(applicationId: string, fallbackName: string): Promise<void> {
  return apiDownloadFile(
    `/admin/applications/${encodeURIComponent(applicationId)}/resume`,
    fallbackName,
  )
}

export function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  return apiRequest<AdminDashboardStats>('/admin/applications/stats')
}
