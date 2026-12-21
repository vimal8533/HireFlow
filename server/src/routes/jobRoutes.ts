import { Router } from 'express'
import { getPublicJob, getPublicJobs } from '../controllers/jobController'

const router = Router()

router.get('/', getPublicJobs)
router.get('/:id', getPublicJob)

export default router
