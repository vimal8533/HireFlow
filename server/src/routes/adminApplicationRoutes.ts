import { Router } from 'express'
import {
  getAdminApplication,
  getAdminApplications,
  getAdminStats,
  patchApplicationStatus,
} from '../controllers/applicationController'
import { downloadAdminResume } from '../controllers/resumeController'
import { authenticate, authorizeRoles } from '../middleware/authMiddleware'

const router = Router()

router.use(authenticate, authorizeRoles('admin'))

router.get('/stats', getAdminStats)
router.get('/', getAdminApplications)
router.get('/:id', getAdminApplication)
router.patch('/:id/status', patchApplicationStatus)
router.get('/:id/resume', downloadAdminResume)

export default router
