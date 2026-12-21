import path from 'node:path'
import { Readable } from 'node:stream'
import type { NextFunction, Request, Response } from 'express'
import { Types } from 'mongoose'
import { Application, type IResumeMetadata } from '../models/Application'
import {
  defaultResumeStorageAdapter,
  type ResumeStorageAdapter,
} from '../services/resumeStorageService'
import { assertValidApplicationObjectId } from '../services/applicationService'
import { HttpError } from '../utils/httpError'
import { sanitizeFilename, validateResumeFile } from '../utils/resumeValidation'

const DOWNLOAD_TIMEOUT_MS = 15_000

export async function replaceApplicationResumeMetadata(options: {
  applicationId: string
  candidateId: string
  file: {
    originalname: string
    mimetype: string
    size: number
    buffer: Buffer
  }
  storage?: ResumeStorageAdapter
}): Promise<IResumeMetadata> {
  const storage = options.storage ?? defaultResumeStorageAdapter
  assertValidApplicationObjectId(options.applicationId)

  const candidateObjectId = new Types.ObjectId(options.candidateId)
  const existingApp = await Application.findOne({
    _id: options.applicationId,
    candidateId: candidateObjectId,
  }).select('_id resume')

  if (!existingApp) {
    throw new HttpError(404, 'Application not found.')
  }

  const validated = validateResumeFile(options.file)
  const previousStorageKey = existingApp.resume?.storageKey

  const uploaded = await storage.upload(validated.buffer, validated.extension)

  const nextResume: IResumeMetadata = {
    originalName: validated.originalName,
    mimeType: validated.mimeType,
    sizeBytes: validated.sizeBytes,
    storageKey: uploaded.publicId,
  }

  let updated
  try {
    updated = await Application.findOneAndUpdate(
      { _id: options.applicationId, candidateId: candidateObjectId },
      { $set: { resume: nextResume } },
      { new: true, runValidators: true },
    )
  } catch (dbErr) {
    try {
      await storage.delete(uploaded.publicId)
    } catch {
      // Best-effort cleanup; do not mask original DB error
    }
    throw dbErr
  }

  if (!updated) {
    try {
      await storage.delete(uploaded.publicId)
    } catch {
      // Best-effort cleanup
    }
    throw new HttpError(404, 'Application not found.')
  }

  if (previousStorageKey && previousStorageKey !== uploaded.publicId) {
    try {
      await storage.delete(previousStorageKey)
    } catch {
      // Previous asset cleanup failure must not fail the already-persisted replacement
      console.error('Warning: failed to delete previous resume asset from Cloudinary.')
    }
  }

  return nextResume
}

async function streamResumeToResponse(
  resume: IResumeMetadata,
  res: Response,
  storage: ResumeStorageAdapter = defaultResumeStorageAdapter,
): Promise<void> {
  if (!resume.storageKey) {
    throw new HttpError(404, 'Resume file not found.')
  }

  const safeName = sanitizeFilename(resume.originalName)
  const format = path.extname(resume.storageKey).replace(/^\./, '').toLowerCase() || 'pdf'
  const signedUrl = storage.getSignedDownloadUrl(resume.storageKey, format)

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT_MS)

  try {
    const upstream = await fetch(signedUrl, { signal: controller.signal })
    if (!upstream.ok || !upstream.body) {
      throw new HttpError(502, 'Failed to retrieve resume from storage provider.')
    }

    res.setHeader('Content-Type', resume.mimeType || 'application/octet-stream')
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`)
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')

    const nodeStream = Readable.fromWeb(upstream.body as Parameters<typeof Readable.fromWeb>[0])
    await new Promise<void>((resolve, reject) => {
      nodeStream.on('error', reject)
      res.on('error', reject)
      res.on('finish', resolve)
      nodeStream.pipe(res)
    })
  } catch (err) {
    if (err instanceof HttpError) {
      throw err
    }
    if (err instanceof Error && err.name === 'AbortError') {
      throw new HttpError(504, 'Resume download timed out.')
    }
    throw new HttpError(502, 'Failed to stream resume from storage provider.')
  } finally {
    clearTimeout(timeout)
  }
}

export async function uploadCandidateResume(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required.')
    }
    if (!req.file) {
      throw new HttpError(400, 'Resume file is required in field "resume".')
    }

    const resume = await replaceApplicationResumeMetadata({
      applicationId: String(req.params.id),
      candidateId: req.user.id,
      file: req.file,
    })

    res.status(200).json({
      success: true,
      data: { resume },
    })
  } catch (err) {
    next(err)
  }
}

export async function downloadCandidateResume(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required.')
    }
    const id = String(req.params.id)
    assertValidApplicationObjectId(id)

    const application = await Application.findOne({
      _id: id,
      candidateId: new Types.ObjectId(req.user.id),
    }).select('resume')

    if (!application || !application.resume?.storageKey) {
      throw new HttpError(404, 'Resume not found.')
    }

    await streamResumeToResponse(application.resume, res)
  } catch (err) {
    next(err)
  }
}

export async function downloadAdminResume(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = String(req.params.id)
    assertValidApplicationObjectId(id)

    const application = await Application.findById(id).select('resume')
    if (!application || !application.resume?.storageKey) {
      throw new HttpError(404, 'Resume not found.')
    }

    await streamResumeToResponse(application.resume, res)
  } catch (err) {
    next(err)
  }
}
