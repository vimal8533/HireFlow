import path from 'node:path'
import dotenv from 'dotenv'

dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const rawPort = process.env.PORT ?? '5000'
const parsedPort = Number.parseInt(rawPort, 10)

if (Number.isNaN(parsedPort) || parsedPort <= 0 || parsedPort > 65535) {
  throw new Error(`Invalid PORT value: "${rawPort}". Expected a valid port number (1-65535).`)
}

const nodeEnv = process.env.NODE_ENV ?? 'development'

function parseAllowedOrigins(): string[] {
  const configured = (process.env.CLIENT_URLS ?? process.env.CLIENT_URL ?? '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter((origin) => origin.length > 0 && origin !== '*')

  const origins = new Set(configured)

  if (nodeEnv !== 'production') {
    origins.add('http://localhost:5173')
    origins.add('http://localhost:4173')
  }

  return Array.from(origins)
}

export const env = {
  port: parsedPort,
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  allowedOrigins: parseAllowedOrigins(),
  nodeEnv,
  mongodbUri: process.env.MONGODB_URI ?? '',
  jwtSecret: process.env.JWT_SECRET ?? '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1h',
  adminName: process.env.ADMIN_NAME ?? '',
  adminEmail: process.env.ADMIN_EMAIL ?? '',
  adminPassword: process.env.ADMIN_PASSWORD ?? '',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME ?? '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY ?? '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET ?? '',
} as const

export function requireJwtSecret(): string {
  if (!env.jwtSecret || env.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be set and at least 32 characters long.')
  }
  return env.jwtSecret
}

export function requireCloudinaryConfig(): {
  cloud_name: string
  api_key: string
  api_secret: string
} {
  if (!env.cloudinaryCloudName || !env.cloudinaryApiKey || !env.cloudinaryApiSecret) {
    throw new Error('Cloudinary credentials are not fully configured in environment variables.')
  }
  return {
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
  }
}
