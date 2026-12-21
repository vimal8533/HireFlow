import crypto from 'node:crypto'
import { Readable } from 'node:stream'
import { getCloudinaryClient } from '../config/cloudinary'
import { HttpError } from '../utils/httpError'
import type { ResumeExtension } from '../utils/resumeValidation'

export const RESUME_NAMESPACE = 'hireflow/resumes'
const SIGNED_URL_TTL_SECONDS = 120

export interface UploadedResumeAsset {
  publicId: string
  bytes: number
}

export interface ResumeStorageAdapter {
  upload(buffer: Buffer, extension: ResumeExtension): Promise<UploadedResumeAsset>
  delete(publicId: string): Promise<void>
  getSignedDownloadUrl(publicId: string, format: string): string
}

export const defaultResumeStorageAdapter: ResumeStorageAdapter = {
  upload(buffer: Buffer, extension: ResumeExtension): Promise<UploadedResumeAsset> {
    const cloudinary = getCloudinaryClient()
    const uniqueId = `${Date.now()}-${crypto.randomUUID()}${extension}`
    const publicId = `${RESUME_NAMESPACE}/${uniqueId}`

    return new Promise<UploadedResumeAsset>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          public_id: publicId,
          resource_type: 'raw',
          type: 'authenticated',
          overwrite: false,
          unique_filename: false,
          use_filename: false,
        },
        (error, result) => {
          if (error || !result) {
            reject(new HttpError(502, 'Failed to store resume with storage provider.'))
            return
          }
          resolve({
            publicId: result.public_id,
            bytes: result.bytes,
          })
        },
      )

      Readable.from(buffer).pipe(uploadStream)
    })
  },

  async delete(publicId: string): Promise<void> {
    const cloudinary = getCloudinaryClient()
    await cloudinary.uploader.destroy(publicId, {
      resource_type: 'raw',
      type: 'authenticated',
      invalidate: true,
    })
  },

  getSignedDownloadUrl(publicId: string, format: string): string {
    const cloudinary = getCloudinaryClient()
    const expiresAt = Math.floor(Date.now() / 1000) + SIGNED_URL_TTL_SECONDS
    return cloudinary.utils.private_download_url(publicId, format, {
      resource_type: 'raw',
      type: 'authenticated',
      expires_at: expiresAt,
      attachment: true,
    })
  },
}
