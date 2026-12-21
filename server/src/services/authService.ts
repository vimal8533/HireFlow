import bcrypt from 'bcryptjs'
import jwt, { type SignOptions } from 'jsonwebtoken'
import { env, requireJwtSecret } from '../config/env'
import { User, type IUser, type UserRole } from '../models/User'
import { HttpError } from '../utils/httpError'

const BCRYPT_SALT_ROUNDS = 10
const MAX_PASSWORD_BYTES = 72
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface SanitizedUser {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: Date
  updatedAt: Date
}

export interface JwtPayloadData {
  sub: string
  role: UserRole
}

export function sanitizeUser(user: IUser): SanitizedUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

export function signAuthToken(user: IUser): string {
  const secret = requireJwtSecret()
  const payload: JwtPayloadData = {
    sub: user._id.toString(),
    role: user.role,
  }
  const options: SignOptions = {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  }
  return jwt.sign(payload, secret, options)
}

function validatePassword(password: unknown): string {
  if (typeof password !== 'string' || password.length < 8) {
    throw new HttpError(400, 'Password must be at least 8 characters long.')
  }
  if (Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) {
    throw new HttpError(400, 'Password must not exceed 72 bytes.')
  }
  return password
}

export async function registerCandidate(input: {
  name?: unknown
  email?: unknown
  password?: unknown
  role?: unknown
}): Promise<{ user: SanitizedUser; token: string }> {
  if (input.role !== undefined && input.role !== 'candidate') {
    throw new HttpError(403, 'Public registration is restricted to candidate accounts.')
  }

  const name = typeof input.name === 'string' ? input.name.trim() : ''
  if (name.length < 2 || name.length > 100) {
    throw new HttpError(400, 'Name must be between 2 and 100 characters.')
  }

  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  if (!EMAIL_PATTERN.test(email)) {
    throw new HttpError(400, 'Please provide a valid email address.')
  }

  const password = validatePassword(input.password)

  const existing = await User.findOne({ email }).lean()
  if (existing) {
    throw new HttpError(409, 'An account with this email already exists.')
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS)

  try {
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: 'candidate',
    })
    const token = signAuthToken(user)
    return { user: sanitizeUser(user), token }
  } catch (err) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code?: unknown }).code === 11000
    ) {
      throw new HttpError(409, 'An account with this email already exists.')
    }
    throw err
  }
}

export async function loginUser(input: {
  email?: unknown
  password?: unknown
}): Promise<{ user: SanitizedUser; token: string }> {
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  const password = typeof input.password === 'string' ? input.password : ''

  if (!EMAIL_PATTERN.test(email) || !password) {
    throw new HttpError(400, 'Valid email and password are required.')
  }

  if (Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) {
    throw new HttpError(401, 'Invalid email or password.')
  }

  const user = await User.findOne({ email }).select('+passwordHash')
  if (!user) {
    throw new HttpError(401, 'Invalid email or password.')
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash)
  if (!isMatch) {
    throw new HttpError(401, 'Invalid email or password.')
  }

  const token = signAuthToken(user)
  return { user: sanitizeUser(user), token }
}
