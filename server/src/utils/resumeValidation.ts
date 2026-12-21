import path from 'node:path'
import { HttpError } from './httpError'

export const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
export const ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.docx'] as const
export const PDF_MIME_TYPE = 'application/pdf'
export const DOCX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

export type ResumeExtension = '.pdf' | '.docx'

export interface ValidatedResume {
  originalName: string
  extension: ResumeExtension
  mimeType: string
  sizeBytes: number
  buffer: Buffer
}

export function sanitizeFilename(rawName: string): string {
  const base = path.basename(rawName || 'resume')
  const cleaned = base
    .replace(/[\x00-\x1f\x7f]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.{2,}/g, '.')
    .replace(/^[._-]+/, '')
  const result = cleaned.slice(0, 120)
  return result || 'resume'
}

function isPdfBuffer(buffer: Buffer): boolean {
  if (buffer.length < 5) return false
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-'
}

function isDocxBuffer(buffer: Buffer): boolean {
  if (buffer.length < 4) return false
  // ZIP local file header signature: PK\x03\x04
  if (buffer[0] !== 0x50 || buffer[1] !== 0x4b || buffer[2] !== 0x03 || buffer[3] !== 0x04) {
    return false
  }
  // Bounded inspection of the buffer for required OOXML entries without full decompression
  const maxInspect = Math.min(buffer.length, MAX_RESUME_SIZE_BYTES)
  const slice = buffer.subarray(0, maxInspect).toString('latin1')
  return slice.includes('[Content_Types].xml') && slice.includes('word/')
}

export function validateResumeFile(file: {
  originalname: string
  mimetype: string
  size: number
  buffer: Buffer
}): ValidatedResume {
  if (!file.buffer || file.size === 0 || file.buffer.length === 0) {
    throw new HttpError(400, 'Resume file cannot be empty.')
  }

  if (file.size > MAX_RESUME_SIZE_BYTES || file.buffer.length > MAX_RESUME_SIZE_BYTES) {
    throw new HttpError(413, 'Resume file exceeds the 5 MB limit.')
  }

  const sanitizedName = sanitizeFilename(file.originalname)
  const ext = path.extname(sanitizedName).toLowerCase()

  if (ext === '.pdf') {
    if (file.mimetype !== PDF_MIME_TYPE && file.mimetype !== 'application/octet-stream') {
      throw new HttpError(415, 'Unsupported MIME type for PDF resume.')
    }
    if (!isPdfBuffer(file.buffer)) {
      throw new HttpError(415, 'File content is not a valid PDF document.')
    }
    return {
      originalName: sanitizedName,
      extension: '.pdf',
      mimeType: PDF_MIME_TYPE,
      sizeBytes: file.buffer.length,
      buffer: file.buffer,
    }
  }

  if (ext === '.docx') {
    if (file.mimetype !== DOCX_MIME_TYPE && file.mimetype !== 'application/octet-stream') {
      throw new HttpError(415, 'Unsupported MIME type for DOCX resume.')
    }
    if (!isDocxBuffer(file.buffer)) {
      throw new HttpError(415, 'File content is not a valid DOCX document.')
    }
    return {
      originalName: sanitizedName,
      extension: '.docx',
      mimeType: DOCX_MIME_TYPE,
      sizeBytes: file.buffer.length,
      buffer: file.buffer,
    }
  }

  throw new HttpError(415, 'Only PDF and DOCX resume files are supported.')
}
