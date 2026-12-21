import type { NextFunction, Request, Response } from 'express'
import { User } from '../models/User'
import { loginUser, registerCandidate, sanitizeUser } from '../services/authService'
import { HttpError } from '../utils/httpError'

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await registerCandidate(req.body ?? {})
    res.status(201).json({
      success: true,
      data: result,
    })
  } catch (err) {
    next(err)
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await loginUser(req.body ?? {})
    res.status(200).json({
      success: true,
      data: result,
    })
  } catch (err) {
    next(err)
  }
}

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required.')
    }
    const user = await User.findById(req.user.id)
    if (!user) {
      throw new HttpError(401, 'Authenticated user no longer exists.')
    }
    res.status(200).json({
      success: true,
      data: { user: sanitizeUser(user) },
    })
  } catch (err) {
    next(err)
  }
}
