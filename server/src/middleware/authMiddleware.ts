import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { requireJwtSecret } from '../config/env'
import { User, type UserRole } from '../models/User'
import { HttpError } from '../utils/httpError'

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new HttpError(401, 'Authentication token is required.')
    }

    const token = authHeader.slice(7).trim()
    if (!token) {
      throw new HttpError(401, 'Authentication token is required.')
    }

    const secret = requireJwtSecret()
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] })

    if (typeof decoded !== 'object' || decoded === null || typeof decoded.sub !== 'string') {
      throw new HttpError(401, 'Invalid authentication token.')
    }

    const user = await User.findById(decoded.sub).select('name email role')
    if (!user) {
      throw new HttpError(401, 'Authenticated user no longer exists.')
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    }

    next()
  } catch (err) {
    if (err instanceof HttpError) {
      next(err)
      return
    }
    if (err instanceof jwt.TokenExpiredError) {
      next(new HttpError(401, 'Authentication token has expired.'))
      return
    }
    if (err instanceof jwt.JsonWebTokenError) {
      next(new HttpError(401, 'Invalid authentication token.'))
      return
    }
    next(err)
  }
}

export function authorizeRoles(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new HttpError(401, 'Authentication required.'))
      return
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new HttpError(403, 'You do not have permission to access this resource.'))
      return
    }
    next()
  }
}
