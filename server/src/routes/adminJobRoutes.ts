import { Router } from 'express'
import {
  createAdminJob,
  deleteAdminJob,
  getAdminJob,
  getAdminJobs,
  updateAdminJob,
} from '../controllers/jobController'
import { authenticate, authorizeRoles } from '../middleware/authMiddleware'

const router = Router()

router.use(authenticate, authorizeRoles('admin'))

router.get('/', getAdminJobs)
router.get('/:id', getAdminJob)
router.post('/', createAdminJob)
router.patch('/:id', updateAdminJob)
router.delete('/:id', deleteAdminJob)

export default router
