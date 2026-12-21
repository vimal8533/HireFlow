import cors from 'cors'
import express, { type Application } from 'express'
import helmet from 'helmet'
import { env } from './config/env'
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware'
import adminApplicationRoutes from './routes/adminApplicationRoutes'
import adminJobRoutes from './routes/adminJobRoutes'
import applicationRoutes from './routes/applicationRoutes'
import authRoutes from './routes/authRoutes'
import healthRoutes from './routes/healthRoutes'
import jobRoutes from './routes/jobRoutes'

export function createApp(): Application {
  const app = express()

  app.use(helmet())
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true)
          return
        }
        const normalized = origin.trim().replace(/\/+$/, '')
        if (env.allowedOrigins.includes(normalized)) {
          callback(null, true)
          return
        }
        callback(null, false)
      },
      credentials: true,
    }),
  )
  app.use(express.json())

  app.use('/api/health', healthRoutes)
  app.use('/api/auth', authRoutes)
  app.use('/api/jobs', jobRoutes)
  app.use('/api/admin/jobs', adminJobRoutes)
  app.use('/api/applications', applicationRoutes)
  app.use('/api/admin/applications', adminApplicationRoutes)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}

export default createApp()
