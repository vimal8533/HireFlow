import { Schema, model, type Document, type Types } from 'mongoose'

export type ApplicationStatus =
  | 'Applied'
  | 'Shortlisted'
  | 'Interview'
  | 'Offered'
  | 'Rejected'

export interface IResumeMetadata {
  originalName: string
  mimeType?: string
  sizeBytes?: number
  storageKey?: string
}

export interface IApplication extends Document {
  jobId: Types.ObjectId
  candidateId: Types.ObjectId
  candidateName: string
  email: string
  phone?: string
  experienceYears: number
  summary: string
  resume?: IResumeMetadata
  status: ApplicationStatus
  createdAt: Date
  updatedAt: Date
}

const resumeMetadataSchema = new Schema<IResumeMetadata>(
  {
    originalName: {
      type: String,
      required: [true, 'Resume filename is required'],
      trim: true,
    },
    mimeType: {
      type: String,
      trim: true,
    },
    sizeBytes: {
      type: Number,
      min: [0, 'File size cannot be negative'],
    },
    storageKey: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
)

const applicationSchema = new Schema<IApplication>(
  {
    jobId: {
      type: Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'jobId reference is required'],
    },
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'candidateId reference is required'],
    },
    candidateName: {
      type: String,
      required: [true, 'Candidate name is required'],
      trim: true,
      maxlength: [100, 'Candidate name must not exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [30, 'Phone number must not exceed 30 characters'],
    },
    experienceYears: {
      type: Number,
      required: [true, 'Years of experience is required'],
      min: [0, 'Experience years cannot be negative'],
      max: [60, 'Experience years cannot exceed 60'],
    },
    summary: {
      type: String,
      required: [true, 'Application summary is required'],
      trim: true,
      maxlength: [2000, 'Summary must not exceed 2000 characters'],
    },
    resume: {
      type: resumeMetadataSchema,
    },
    status: {
      type: String,
      enum: {
        values: ['Applied', 'Shortlisted', 'Interview', 'Offered', 'Rejected'],
        message: 'Invalid application status',
      },
      default: 'Applied',
      required: true,
    },
  },
  {
    timestamps: true,
  },
)

// Prevent duplicate applications from the same candidate to the same job
applicationSchema.index({ candidateId: 1, jobId: 1 }, { unique: true })
applicationSchema.index({ jobId: 1, status: 1 })
applicationSchema.index({ candidateId: 1, createdAt: -1 })

export const Application = model<IApplication>('Application', applicationSchema)
