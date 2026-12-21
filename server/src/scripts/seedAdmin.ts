import bcrypt from 'bcryptjs'
import { connectDatabase, disconnectDatabase } from '../config/db'
import { env } from '../config/env'
import { User } from '../models/User'

const BCRYPT_SALT_ROUNDS = 10

async function seedAdmin(): Promise<void> {
  const name = env.adminName.trim()
  const email = env.adminEmail.trim().toLowerCase()
  const password = env.adminPassword

  if (!name || !email || !password) {
    throw new Error(
      'ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set in server/.env to run seed:admin.',
    )
  }

  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('ADMIN_PASSWORD must be between 8 characters and 72 bytes.')
  }

  await connectDatabase()

  try {
    const existing = await User.findOne({ email })
    if (existing) {
      if (existing.role === 'admin') {
        console.log('Admin account already exists. No changes made.')
        return
      }
      throw new Error(
        'An account with ADMIN_EMAIL already exists with role "candidate". Refusing to promote automatically.',
      )
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS)
    await User.create({
      name,
      email,
      passwordHash,
      role: 'admin',
    })
    console.log('Admin account created successfully.')
  } finally {
    await disconnectDatabase()
  }
}

seedAdmin().catch((err) => {
  console.error('Admin seed failed:', err instanceof Error ? err.message : err)
  process.exit(1)
})
