import type { NextFunction, Request, Response } from 'express'
import {
  createJob,
  deleteJob,
  getAdminJobById,
  getPublicJobById,
  listAdminJobs,
  listPublicJobs,
  updateJob,
} from '../services/jobService'
import { HttpError } from '../utils/httpError'

export async function getPublicJobs(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await listPublicJobs(req.query as Record<string, unknown>)
    res.status(200).json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
}

export async function getPublicJob(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const job = await getPublicJobById(String(req.params.id))
    res.status(200).json({ success: true, data: { job } })
  } catch (err) {
    next(err)
  }
}

export async function getAdminJobs(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await listAdminJobs(req.query as Record<string, unknown>)
    res.status(200).json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
}

export async function getAdminJob(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const job = await getAdminJobById(String(req.params.id))
    res.status(200).json({ success: true, data: { job } })
  } catch (err) {
    next(err)
  }
}

export async function createAdminJob(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required.')
    }
    const job = await createJob(req.body, req.user.id)
    res.status(201).json({ success: true, data: { job } })
  } catch (err) {
    next(err)
  }
}

export async function updateAdminJob(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const job = await updateJob(String(req.params.id), req.body)
    res.status(200).json({ success: true, data: { job } })
  } catch (err) {
    next(err)
  }
}

export async function deleteAdminJob(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await deleteJob(String(req.params.id))
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}
