import { Types } from 'mongoose'
import {
  Application,
  type ApplicationStatus,
  type IApplication,
} from '../models/Application'
import { Job } from '../models/Job'
import type { AuthenticatedUser } from '../types/express'
import { HttpError } from '../utils/httpError'
import { escapeRegex } from './jobService'

export const ALLOWED_APPLICATION_STATUSES: ApplicationStatus[] = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Offered',
  'Rejected',
]

const ALLOWED_CREATE_FIELDS = new Set(['jobId', 'phone', 'experienceYears', 'summary'])
const ALLOWED_STATUS_UPDATE_FIELDS = new Set(['status'])
const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 10
const MAX_LIMIT = 100
const JOB_POPULATE_FIELDS = 'title department location stack employmentType status'

export interface ApplicationQueryOptions {
  search?: string
  jobId?: string
  status?: ApplicationStatus
  page: number
  limit: number
}

export interface PaginatedApplicationsResult {
  items: IApplication[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export function assertValidApplicationObjectId(id: string, label = 'application ID'): void {
  if (!Types.ObjectId.isValid(id)) {
    throw new HttpError(400, `Invalid ${label} format.`)
  }
}

function assertRecord(body: unknown): Record<string, unknown> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'Request body must be a JSON object.')
  }
  return body as Record<string, unknown>
}

export function validateCreateApplicationPayload(body: unknown): {
  jobId: string
  phone?: string
  experienceYears: number
  summary: string
} {
  const data = assertRecord(body)
  for (const key of Object.keys(data)) {
    if (!ALLOWED_CREATE_FIELDS.has(key)) {
      throw new HttpError(400, `Unexpected or protected field: "${key}".`)
    }
  }

  const jobId = typeof data.jobId === 'string' ? data.jobId.trim() : ''
  assertValidApplicationObjectId(jobId, 'jobId')

  let phone: string | undefined
  if (data.phone !== undefined) {
    if (typeof data.phone !== 'string') {
      throw new HttpError(400, 'phone must be a string.')
    }
    const trimmed = data.phone.trim()
    if (trimmed.length > 30) {
      throw new HttpError(400, 'phone must not exceed 30 characters.')
    }
    phone = trimmed || undefined
  }

  if (typeof data.experienceYears !== 'number' || Number.isNaN(data.experienceYears)) {
    throw new HttpError(400, 'experienceYears must be a valid number.')
  }
  if (data.experienceYears < 0 || data.experienceYears > 60) {
    throw new HttpError(400, 'experienceYears must be between 0 and 60.')
  }

  const summary = typeof data.summary === 'string' ? data.summary.trim() : ''
  if (!summary) {
    throw new HttpError(400, 'summary is required.')
  }
  if (summary.length > 2000) {
    throw new HttpError(400, 'summary must not exceed 2000 characters.')
  }

  return { jobId, phone, experienceYears: data.experienceYears, summary }
}

export function validateStatusUpdatePayload(body: unknown): ApplicationStatus {
  const data = assertRecord(body)
  const keys = Object.keys(data)
  if (keys.length === 0) {
    throw new HttpError(400, 'status is required.')
  }
  for (const key of keys) {
    if (!ALLOWED_STATUS_UPDATE_FIELDS.has(key)) {
      throw new HttpError(400, `Unexpected or protected field: "${key}".`)
    }
  }

  const status = data.status
  if (
    typeof status !== 'string' ||
    !ALLOWED_APPLICATION_STATUSES.includes(status as ApplicationStatus)
  ) {
    throw new HttpError(
      400,
      `Invalid status value. Allowed values: ${ALLOWED_APPLICATION_STATUSES.join(', ')}.`,
    )
  }

  return status as ApplicationStatus
}

export function parseApplicationQuery(
  rawQuery: Record<string, unknown>,
  allowSearch: boolean,
): ApplicationQueryOptions {
  const pageRaw = rawQuery.page !== undefined ? String(rawQuery.page) : String(DEFAULT_PAGE)
  const limitRaw = rawQuery.limit !== undefined ? String(rawQuery.limit) : String(DEFAULT_LIMIT)

  const page = Number.parseInt(pageRaw, 10)
  const limit = Number.parseInt(limitRaw, 10)

  if (Number.isNaN(page) || page < 1) {
    throw new HttpError(400, 'Query parameter "page" must be a positive integer.')
  }
  if (Number.isNaN(limit) || limit < 1 || limit > MAX_LIMIT) {
    throw new HttpError(400, `Query parameter "limit" must be between 1 and ${MAX_LIMIT}.`)
  }

  let status: ApplicationStatus | undefined
  if (rawQuery.status !== undefined && rawQuery.status !== '') {
    const val = String(rawQuery.status) as ApplicationStatus
    if (!ALLOWED_APPLICATION_STATUSES.includes(val)) {
      throw new HttpError(400, 'Invalid status query parameter.')
    }
    status = val
  }

  let jobId: string | undefined
  if (rawQuery.jobId !== undefined && rawQuery.jobId !== '') {
    const val = String(rawQuery.jobId).trim()
    assertValidApplicationObjectId(val, 'jobId')
    jobId = val
  }

  const search =
    allowSearch && typeof rawQuery.search === 'string' && rawQuery.search.trim()
      ? rawQuery.search.trim()
      : undefined

  return { search, jobId, status, page, limit }
}

export function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 11000
  )
}

export async function createApplication(
  body: unknown,
  user: AuthenticatedUser,
): Promise<IApplication> {
  const payload = validateCreateApplicationPayload(body)

  const job = await Job.findById(payload.jobId).select('_id status')
  if (!job) {
    throw new HttpError(404, 'Job not found.')
  }
  if (job.status !== 'Open') {
    throw new HttpError(409, 'This job is closed and is no longer accepting applications.')
  }

  const candidateObjectId = new Types.ObjectId(user.id)
  const existing = await Application.exists({
    candidateId: candidateObjectId,
    jobId: job._id,
  })
  if (existing) {
    throw new HttpError(409, 'You have already applied to this job.')
  }

  try {
    const application = await Application.create({
      jobId: job._id,
      candidateId: candidateObjectId,
      candidateName: user.name,
      email: user.email,
      phone: payload.phone,
      experienceYears: payload.experienceYears,
      summary: payload.summary,
      status: 'Applied',
    })
    return application
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new HttpError(409, 'You have already applied to this job.')
    }
    throw err
  }
}

async function queryApplications(
  filter: Record<string, unknown>,
  options: ApplicationQueryOptions,
): Promise<PaginatedApplicationsResult> {
  const skip = (options.page - 1) * options.limit
  const [items, total] = await Promise.all([
    Application.find(filter)
      .populate('jobId', JOB_POPULATE_FIELDS)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(options.limit),
    Application.countDocuments(filter),
  ])

  return {
    items,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / options.limit),
    },
  }
}

export async function listCandidateApplications(
  candidateId: string,
  rawQuery: Record<string, unknown>,
): Promise<PaginatedApplicationsResult> {
  const options = parseApplicationQuery(rawQuery, false)
  const filter: Record<string, unknown> = {
    candidateId: new Types.ObjectId(candidateId),
  }
  if (options.status) filter.status = options.status
  if (options.jobId) filter.jobId = new Types.ObjectId(options.jobId)
  return queryApplications(filter, options)
}

export async function getCandidateApplicationById(
  id: string,
  candidateId: string,
): Promise<IApplication> {
  assertValidApplicationObjectId(id)
  const application = await Application.findOne({
    _id: id,
    candidateId: new Types.ObjectId(candidateId),
  }).populate('jobId', JOB_POPULATE_FIELDS)
  if (!application) {
    throw new HttpError(404, 'Application not found.')
  }
  return application
}

export async function listAdminApplications(
  rawQuery: Record<string, unknown>,
): Promise<PaginatedApplicationsResult> {
  const options = parseApplicationQuery(rawQuery, true)
  const filter: Record<string, unknown> = {}
  if (options.status) filter.status = options.status
  if (options.jobId) filter.jobId = new Types.ObjectId(options.jobId)
  if (options.search) {
    const regex = new RegExp(escapeRegex(options.search), 'i')
    filter.$or = [{ candidateName: regex }, { email: regex }]
  }
  return queryApplications(filter, options)
}

export async function getAdminApplicationById(id: string): Promise<IApplication> {
  assertValidApplicationObjectId(id)
  const application = await Application.findById(id).populate('jobId', JOB_POPULATE_FIELDS)
  if (!application) {
    throw new HttpError(404, 'Application not found.')
  }
  return application
}

export async function updateApplicationStatus(
  id: string,
  body: unknown,
): Promise<IApplication> {
  assertValidApplicationObjectId(id)
  const status = validateStatusUpdatePayload(body)
  const application = await Application.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true, runValidators: true },
  ).populate('jobId', JOB_POPULATE_FIELDS)
  if (!application) {
    throw new HttpError(404, 'Application not found.')
  }
  return application
}
