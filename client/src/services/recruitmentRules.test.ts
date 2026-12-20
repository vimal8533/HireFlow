import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { Application, Job } from '../types/recruitment.ts'
import {
  createJobRecord,
  deleteJobAndLinkedApplications,
  updateApplicationStatusInList,
  updateJobRecord,
  validateApplicationInput,
  validateJobInput,
} from './recruitmentRules.ts'

const sampleJobs: Job[] = [
  {
    id: 'job-1',
    title: 'Backend Engineer',
    department: 'Engineering',
    location: 'Remote',
    stack: 'Node.js / MongoDB',
    status: 'Open',
    createdAt: '2026-12-01',
  },
  {
    id: 'job-2',
    title: 'Product Designer',
    department: 'Design',
    location: 'Remote',
    stack: 'Figma',
    status: 'Closed',
    createdAt: '2026-11-20',
  },
]

const sampleApps: Application[] = [
  {
    id: 'app-1',
    jobId: 'job-1',
    candidateName: 'Jordan Lee',
    email: 'jordan.lee@example.com',
    experienceYears: 4,
    summary: 'Built REST APIs with TypeScript.',
    status: 'Applied',
    appliedAt: '2026-12-10',
  },
]

describe('recruitmentRules', () => {
  it('validates required job fields', () => {
    assert.equal(
      validateJobInput({ title: '', department: 'Eng', location: 'Remote', stack: 'TS' }),
      'All fields are required.',
    )
    assert.equal(
      validateJobInput({ title: 'SRE', department: 'Infra', location: 'Remote', stack: 'K8s' }),
      null,
    )
  })

  it('creates and updates job records cleanly', () => {
    const created = createJobRecord(
      { title: '  QA Engineer ', department: 'Quality', location: 'Remote', stack: 'Playwright' },
      'job-3',
      '2026-12-20',
    )
    assert.equal(created.title, 'QA Engineer')
    assert.equal(created.status, 'Open')

    const updated = updateJobRecord([created], 'job-3', {
      title: 'Senior QA Engineer',
      department: 'Quality',
      location: 'Hybrid',
      stack: 'Playwright / TS',
    })
    assert.equal(updated[0]?.title, 'Senior QA Engineer')
    assert.equal(updated[0]?.location, 'Hybrid')
  })

  it('prevents duplicate applications for the same job and email', () => {
    const error = validateApplicationInput(
      {
        jobId: 'job-1',
        candidateName: 'Jordan Lee',
        email: 'JORDAN.LEE@example.com',
        phone: '+1 555-0148',
        experienceYears: 4,
        summary: 'Duplicate test',
        resumeFileName: 'resume.pdf',
      },
      sampleJobs,
      sampleApps,
    )
    assert.equal(error, 'You have already applied to this position with that email.')
  })

  it('blocks applications to closed or missing jobs', () => {
    const closedErr = validateApplicationInput(
      {
        jobId: 'job-2',
        candidateName: 'Alex Kim',
        email: 'alex@example.com',
        phone: '+1 555-0100',
        experienceYears: 5,
        summary: 'Design portfolio',
        resumeFileName: 'cv.pdf',
      },
      sampleJobs,
      sampleApps,
    )
    assert.equal(closedErr, 'This position is no longer accepting applications.')

    const missingErr = validateApplicationInput(
      {
        jobId: 'does-not-exist',
        candidateName: 'Alex Kim',
        email: 'alex@example.com',
        phone: '+1 555-0100',
        experienceYears: 5,
        summary: 'Portfolio',
        resumeFileName: 'cv.pdf',
      },
      sampleJobs,
      sampleApps,
    )
    assert.equal(missingErr, 'This position is no longer accepting applications.')
  })

  it('updates application status consistently', () => {
    const updated = updateApplicationStatusInList(sampleApps, 'app-1', 'Interview')
    assert.equal(updated[0]?.status, 'Interview')
  })

  it('removes linked applications when a job is deleted', () => {
    const result = deleteJobAndLinkedApplications(sampleJobs, sampleApps, 'job-1')
    assert.equal(result.jobs.length, 1)
    assert.equal(result.jobs[0]?.id, 'job-2')
    assert.equal(result.applications.length, 0)
  })
})
