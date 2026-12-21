import mongoose from 'mongoose'
import { env } from './env'

export type DatabaseStatus = 'connected' | 'connecting' | 'disconnecting' | 'disconnected'

const READY_STATE_MAP: Record<number, DatabaseStatus> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
}

export function getDatabaseStatus(): DatabaseStatus {
  return READY_STATE_MAP[mongoose.connection.readyState] ?? 'disconnected'
}

export async function connectDatabase(): Promise<void> {
  if (!env.mongodbUri) {
    throw new Error(
      'MONGODB_URI is not configured. Set it in server/.env (see server/.env.example).',
    )
  }

  await mongoose.connect(env.mongodbUri)
  console.log('Connected to MongoDB')
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
    console.log('Disconnected from MongoDB')
  }
}
