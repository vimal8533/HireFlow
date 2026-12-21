import type { NextFunction, Request, Response } from 'express'
import { Application } from '../models/Application'
import { Job } from '../models/Job'
import {
  createApplication,
  getAdminApplicationById,
  getCandidateApplicationById,
  listAdminApplications,
  listCandidateApplications,
  updateApplicationStatus,
} from '../services/applicationService'
import { HttpError } from '../utils/httpError'

export async function getAdminStats(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const [totalJobs, openJobs, closedJobs, totalApplications, statusAgg] = await Promise.all([
      Job.countDocuments(),
      Job.countDocuments({ status: 'Open' }),
      Job.countDocuments({ status: 'Closed' }),
      Application.countDocuments(),
      Application.aggregate<{ _id: string; count: number }>([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ])

    const byStatus = {
      Applied: 0,
      Shortlisted: 0,
      Interview: 0,
      Offered: 0,
      Rejected: 0,
    }
    for (const row of statusAgg) {
      if (row._id in byStatus) {
        byStatus[row._id as keyof typeof byStatus] = row.count
      }
    }

    res.status(200).json({
      success: true,
      data: {
        totalJobs,
        openJobs,
        closedJobs,
        totalApplications,
        activeCandidates: totalApplications - byStatus.Rejected,
        byStatus,
      },
    })
  } catch (err) {
    next(err)
  }
}

export async function submitApplication(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required.')
    }
    const application = await createApplication(req.body, req.user)
    res.status(201).json({ success: true, data: { application } })
  } catch (err) {
    next(err)
  }
}

export async function getMyApplications(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required.')
    }
    const result = await listCandidateApplications(
      req.user.id,
      req.query as Record<string, unknown>,
    )
    res.status(200).json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
}

export async function getMyApplication(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required.')
    }
    const application = await getCandidateApplicationById(String(req.params.id), req.user.id)
    res.status(200).json({ success: true, data: { application } })
  } catch (err) {
    next(err)
  }
}

export async function getAdminApplications(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await listAdminApplications(req.query as Record<string, unknown>)
    res.status(200).json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
}

export async function getAdminApplication(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const application = await getAdminApplicationById(String(req.params.id))
    res.status(200).json({ success: true, data: { application } })
  } catch (err) {
    next(err)
  }
}

export async function patchApplicationStatus(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const application = await updateApplicationStatus(String(req.params.id), req.body)
    res.status(200).json({ success: true, data: { application } })
  } catch (err) {
    next(err)
  }
}
