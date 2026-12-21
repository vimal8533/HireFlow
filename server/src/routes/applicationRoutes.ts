import { Router } from 'express'
import {
  getMyApplication,
  getMyApplications,
  submitApplication,
} from '../controllers/applicationController'
import { downloadCandidateResume, uploadCandidateResume } from '../controllers/resumeController'
import { authenticate, authorizeRoles } from '../middleware/authMiddleware'
import {
  parseSingleResumeUpload,
  resumeUploadRateLimiter,
} from '../middleware/resumeUploadMiddleware'

const router = Router()

router.use(authenticate, authorizeRoles('candidate'))

router.post('/', submitApplication)
router.get('/me', getMyApplications)
router.get('/me/:id', getMyApplication)
router.post('/me/:id/resume', resumeUploadRateLimiter, parseSingleResumeUpload, uploadCandidateResume)
router.get('/me/:id/resume', downloadCandidateResume)

export default router
