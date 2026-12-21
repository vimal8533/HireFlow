import type { NextFunction, Request, Response } from 'express'
import { env } from '../config/env'
import { HttpError } from '../utils/httpError'

export function notFoundHandler(req: Request, res: Response, _next: NextFunction): void {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const statusCode = err instanceof HttpError ? err.statusCode : 500
  const message =
    err instanceof HttpError
      ? err.message
      : env.nodeEnv === 'production'
        ? 'Internal server error'
        : err instanceof Error
          ? err.message
          : 'Internal server error'

  if (env.nodeEnv !== 'test') {
    console.error('[Error]', err)
  }

  res.status(statusCode).json({
    success: false,
    message,
  })
}
