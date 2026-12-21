import { Types } from 'mongoose'
import { Application } from '../models/Application'
import { Job, type EmploymentType, type IJob, type JobStatus } from '../models/Job'
import { HttpError } from '../utils/httpError'

const ALLOWED_EMPLOYMENT_TYPES: EmploymentType[] = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
]
const ALLOWED_STATUSES: JobStatus[] = ['Open', 'Closed']
const ALLOWED_CREATE_FIELDS = new Set([
  'title',
  'description',
  'department',
  'location',
  'stack',
  'employmentType',
  'status',
])
const ALLOWED_UPDATE_FIELDS = ALLOWED_CREATE_FIELDS

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 10
const MAX_LIMIT = 100

export interface JobQueryOptions {
  search?: string
  department?: string
  employmentType?: EmploymentType
  status?: JobStatus
  page: number
  limit: number
}

export interface PaginatedJobsResult {
  items: IJob[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function assertValidObjectId(id: string): void {
  if (!Types.ObjectId.isValid(id)) {
    throw new HttpError(400, 'Invalid job ID format.')
  }
}

function assertRecord(body: unknown): Record<string, unknown> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'Request body must be a JSON object.')
  }
  return body as Record<string, unknown>
}

export function parseJobQuery(
  rawQuery: Record<string, unknown>,
  allowStatusFilter: boolean,
): JobQueryOptions {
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

  let employmentType: EmploymentType | undefined
  if (rawQuery.employmentType !== undefined && rawQuery.employmentType !== '') {
    const val = String(rawQuery.employmentType) as EmploymentType
    if (!ALLOWED_EMPLOYMENT_TYPES.includes(val)) {
      throw new HttpError(400, 'Invalid employmentType query parameter.')
    }
    employmentType = val
  }

  let status: JobStatus | undefined
  if (allowStatusFilter && rawQuery.status !== undefined && rawQuery.status !== '') {
    const val = String(rawQuery.status) as JobStatus
    if (!ALLOWED_STATUSES.includes(val)) {
      throw new HttpError(400, 'Invalid status query parameter.')
    }
    status = val
  }

  const search =
    typeof rawQuery.search === 'string' && rawQuery.search.trim()
      ? rawQuery.search.trim()
      : undefined
  const department =
    typeof rawQuery.department === 'string' && rawQuery.department.trim()
      ? rawQuery.department.trim()
      : undefined

  return { search, department, employmentType, status, page, limit }
}

export function validateCreateJobPayload(body: unknown): {
  title: string
  description: string
  department: string
  location: string
  stack: string
  employmentType: EmploymentType
  status: JobStatus
} {
  const data = assertRecord(body)
  for (const key of Object.keys(data)) {
    if (!ALLOWED_CREATE_FIELDS.has(key)) {
      throw new HttpError(400, `Unexpected or protected field: "${key}".`)
    }
  }

  const title = typeof data.title === 'string' ? data.title.trim() : ''
  const description = typeof data.description === 'string' ? data.description.trim() : ''
  const department = typeof data.department === 'string' ? data.department.trim() : ''
  const location = typeof data.location === 'string' ? data.location.trim() : ''
  const stack = typeof data.stack === 'string' ? data.stack.trim() : ''

  if (!title || !department || !location || !stack) {
    throw new HttpError(400, 'title, department, location, and stack are required.')
  }

  const employmentType: EmploymentType =
    data.employmentType === undefined ? 'Full-time' : (data.employmentType as EmploymentType)
  if (!ALLOWED_EMPLOYMENT_TYPES.includes(employmentType)) {
    throw new HttpError(400, 'Invalid employmentType value.')
  }

  const status: JobStatus = data.status === undefined ? 'Open' : (data.status as JobStatus)
  if (!ALLOWED_STATUSES.includes(status)) {
    throw new HttpError(400, 'Invalid status value. Must be Open or Closed.')
  }

  return { title, description, department, location, stack, employmentType, status }
}

export function validateUpdateJobPayload(body: unknown): Record<string, unknown> {
  const data = assertRecord(body)
  const keys = Object.keys(data)
  if (keys.length === 0) {
    throw new HttpError(400, 'At least one field must be provided for update.')
  }

  const updates: Record<string, unknown> = {}
  for (const key of keys) {
    if (!ALLOWED_UPDATE_FIELDS.has(key)) {
      throw new HttpError(400, `Unexpected or protected field: "${key}".`)
    }
    const value = data[key]
    if (key === 'employmentType') {
      if (typeof value !== 'string' || !ALLOWED_EMPLOYMENT_TYPES.includes(value as EmploymentType)) {
        throw new HttpError(400, 'Invalid employmentType value.')
      }
      updates.employmentType = value
    } else if (key === 'status') {
      if (typeof value !== 'string' || !ALLOWED_STATUSES.includes(value as JobStatus)) {
        throw new HttpError(400, 'Invalid status value. Must be Open or Closed.')
      }
      updates.status = value
    } else if (key === 'description') {
      if (typeof value !== 'string') {
        throw new HttpError(400, 'description must be a string.')
      }
      updates.description = value.trim()
    } else {
      if (typeof value !== 'string' || !value.trim()) {
        throw new HttpError(400, `${key} must be a non-empty string.`)
      }
      updates[key] = value.trim()
    }
  }

  return updates
}

function buildMongoFilter(options: JobQueryOptions, forceOpen: boolean): Record<string, unknown> {
  const filter: Record<string, unknown> = {}

  if (forceOpen) {
    filter.status = 'Open'
  } else if (options.status) {
    filter.status = options.status
  }

  if (options.department) {
    filter.department = new RegExp(`^${escapeRegex(options.department)}$`, 'i')
  }

  if (options.employmentType) {
    filter.employmentType = options.employmentType
  }

  if (options.search) {
    const regex = new RegExp(escapeRegex(options.search), 'i')
    filter.$or = [{ title: regex }, { department: regex }, { stack: regex }]
  }

  return filter
}

async function queryJobs(
  options: JobQueryOptions,
  forceOpen: boolean,
): Promise<PaginatedJobsResult> {
  const filter = buildMongoFilter(options, forceOpen)
  const skip = (options.page - 1) * options.limit

  const [items, total] = await Promise.all([
    Job.find(filter).sort({ createdAt: -1 }).skip(skip).limit(options.limit),
    Job.countDocuments(filter),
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

export async function listPublicJobs(rawQuery: Record<string, unknown>): Promise<PaginatedJobsResult> {
  const options = parseJobQuery(rawQuery, false)
  return queryJobs(options, true)
}

export async function getPublicJobById(id: string): Promise<IJob> {
  assertValidObjectId(id)
  const job = await Job.findOne({ _id: id, status: 'Open' })
  if (!job) {
    throw new HttpError(404, 'Open job not found.')
  }
  return job
}

export async function listAdminJobs(rawQuery: Record<string, unknown>): Promise<PaginatedJobsResult> {
  const options = parseJobQuery(rawQuery, true)
  return queryJobs(options, false)
}

export async function getAdminJobById(id: string): Promise<IJob> {
  assertValidObjectId(id)
  const job = await Job.findById(id)
  if (!job) {
    throw new HttpError(404, 'Job not found.')
  }
  return job
}

export async function createJob(body: unknown, adminUserId: string): Promise<IJob> {
  const payload = validateCreateJobPayload(body)
  return Job.create({
    ...payload,
    createdBy: new Types.ObjectId(adminUserId),
  })
}

export async function updateJob(id: string, body: unknown): Promise<IJob> {
  assertValidObjectId(id)
  const updates = validateUpdateJobPayload(body)
  const job = await Job.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true })
  if (!job) {
    throw new HttpError(404, 'Job not found.')
  }
  return job
}

export async function deleteJob(id: string): Promise<void> {
  assertValidObjectId(id)
  const job = await Job.findById(id)
  if (!job) {
    throw new HttpError(404, 'Job not found.')
  }

  const hasApplications = await Application.exists({ jobId: job._id })
  if (hasApplications) {
    throw new HttpError(
      409,
      'Cannot delete a job that has linked applications. Close the job instead.',
    )
  }

  await job.deleteOne()
}
