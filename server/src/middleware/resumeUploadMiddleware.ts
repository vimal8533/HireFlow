import type { NextFunction, Request, Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import multer from 'multer'
import { HttpError } from '../utils/httpError'
import { MAX_RESUME_SIZE_BYTES } from '../utils/resumeValidation'

export const resumeUploadRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many resume upload attempts. Please try again later.',
  },
})

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_SIZE_BYTES,
    files: 1,
    fields: 0,
  },
}).single('resume')

export function parseSingleResumeUpload(req: Request, res: Response, next: NextFunction): void {
  upload(req, res, (err: unknown) => {
    if (!err) {
      next()
      return
    }
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        next(new HttpError(413, 'Resume file exceeds the 5 MB limit.'))
        return
      }
      if (err.code === 'LIMIT_UNEXPECTED_FILE' || err.code === 'LIMIT_FILE_COUNT') {
        next(new HttpError(400, 'Upload must contain a single file in field "resume".'))
        return
      }
      next(new HttpError(400, 'Invalid multipart file upload request.'))
      return
    }
    next(err)
  })
}
