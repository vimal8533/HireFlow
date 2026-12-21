import { Schema, model, type Document } from 'mongoose'

export type UserRole = 'admin' | 'candidate'

export interface IUser extends Document {
  name: string
  email: string
  passwordHash: string
  role: UserRole
  createdAt: Date
  updatedAt: Date
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name must not exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ['admin', 'candidate'],
        message: 'Role must be either admin or candidate',
      },
      default: 'candidate',
      required: true,
    },
  },
  {
    timestamps: true,
  },
)

export const User = model<IUser>('User', userSchema)
