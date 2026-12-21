import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  assertValidApplicationObjectId,
  isDuplicateKeyError,
  parseApplicationQuery,
  validateCreateApplicationPayload,
  validateStatusUpdatePayload,
} from './applicationService'

const VALID_OBJECT_ID = '507f1f77bcf86cd799439011'

describe('applicationService validation', () => {
  it('validates a valid create application payload', () => {
    const result = validateCreateApplicationPayload({
      jobId: VALID_OBJECT_ID,
      phone: ' +1 555-0148 ',
      experienceYears: 4,
      summary: ' Built TypeScript APIs. ',
    })
    assert.equal(result.jobId, VALID_OBJECT_ID)
    assert.equal(result.phone, '+1 555-0148')
    assert.equal(result.experienceYears, 4)
    assert.equal(result.summary, 'Built TypeScript APIs.')
  })

  it('rejects protected or unexpected fields such as status, candidateId, or resume', () => {
    assert.throws(
      () =>
        validateCreateApplicationPayload({
          jobId: VALID_OBJECT_ID,
          experienceYears: 2,
          summary: 'Test',
          status: 'Offered',
        }),
      /Unexpected or protected field/,
    )
    assert.throws(
      () =>
        validateCreateApplicationPayload({
          jobId: VALID_OBJECT_ID,
          experienceYears: 2,
          summary: 'Test',
          resume: { storageKey: 'arbitrary' },
        }),
      /Unexpected or protected field/,
    )
  })

  it('rejects invalid ObjectIds', () => {
    assert.throws(() => assertValidApplicationObjectId('not-an-id'), /Invalid application ID/)
    assert.throws(
      () =>
        validateCreateApplicationPayload({
          jobId: 'bad-id',
          experienceYears: 2,
          summary: 'Test',
        }),
      /Invalid jobId/,
    )
  })

  it('validates status updates strictly', () => {
    assert.equal(validateStatusUpdatePayload({ status: 'Interview' }), 'Interview')
    assert.throws(() => validateStatusUpdatePayload({ status: 'Hired' }), /Invalid status value/)
    assert.throws(
      () => validateStatusUpdatePayload({ status: 'Shortlisted', extra: true }),
      /Unexpected or protected field/,
    )
  })

  it('validates pagination and filter query parameters', () => {
    const parsed = parseApplicationQuery(
      { page: '2', limit: '25', status: 'Applied', jobId: VALID_OBJECT_ID, search: 'jordan' },
      true,
    )
    assert.equal(parsed.page, 2)
    assert.equal(parsed.limit, 25)
    assert.equal(parsed.search, 'jordan')

    assert.throws(() => parseApplicationQuery({ limit: '200' }, true), /between 1 and 100/)
    assert.throws(() => parseApplicationQuery({ status: 'Unknown' }, true), /Invalid status/)
  })

  it('detects MongoDB duplicate key errors', () => {
    assert.equal(isDuplicateKeyError({ code: 11000 }), true)
    assert.equal(isDuplicateKeyError({ code: 500 }), false)
  })
})
