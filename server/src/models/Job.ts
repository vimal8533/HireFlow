import { Schema, model, type Document, type Types } from 'mongoose'

export type JobStatus = 'Open' | 'Closed'
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship'

export interface IJob extends Document {
  title: string
  description: string
  department: string
  location: string
  stack: string
  employmentType: EmploymentType
  status: JobStatus
  createdBy: Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const jobSchema = new Schema<IJob>(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [120, 'Job title must not exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [5000, 'Description must not exceed 5000 characters'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      maxlength: [80, 'Department must not exceed 80 characters'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [120, 'Location must not exceed 120 characters'],
    },
    stack: {
      type: String,
      required: [true, 'Primary stack is required'],
      trim: true,
      maxlength: [200, 'Stack must not exceed 200 characters'],
    },
    employmentType: {
      type: String,
      enum: {
        values: ['Full-time', 'Part-time', 'Contract', 'Internship'],
        message: 'Invalid employment type',
      },
      default: 'Full-time',
      required: true,
    },
    status: {
      type: String,
      enum: {
        values: ['Open', 'Closed'],
        message: 'Status must be either Open or Closed',
      },
      default: 'Open',
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'createdBy user reference is required'],
    },
  },
  {
    timestamps: true,
  },
)

jobSchema.index({ status: 1, createdAt: -1 })
jobSchema.index({ department: 1, status: 1 })

export const Job = model<IJob>('Job', jobSchema)
