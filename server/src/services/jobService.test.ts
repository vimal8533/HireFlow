import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  escapeRegex,
  parseJobQuery,
  validateCreateJobPayload,
  validateUpdateJobPayload,
} from './jobService'

describe('jobService validation', () => {
  it('escapes regex metacharacters safely', () => {
    assert.equal(escapeRegex('C++ (Senior) [Remote]?'), 'C\\+\\+ \\(Senior\\) \\[Remote\\]\\?')
  })

  it('validates create job payloads and applies defaults', () => {
    const result = validateCreateJobPayload({
      title: '  Backend Engineer ',
      department: 'Engineering',
      location: 'Remote',
      stack: 'Node.js / MongoDB',
    })
    assert.equal(result.title, 'Backend Engineer')
    assert.equal(result.employmentType, 'Full-time')
    assert.equal(result.status, 'Open')
  })

  it('rejects unexpected or protected fields such as createdBy', () => {
    assert.throws(
      () =>
        validateCreateJobPayload({
          title: 'Backend Engineer',
          department: 'Engineering',
          location: 'Remote',
          stack: 'Node.js',
          createdBy: 'fake-user-id',
        }),
      /Unexpected or protected field/,
    )
    assert.throws(() => validateUpdateJobPayload({ createdBy: 'other' }), /Unexpected or protected/)
  })

  it('validates update payloads require at least one allowed field', () => {
    assert.throws(() => validateUpdateJobPayload({}), /At least one field/)
    const updates = validateUpdateJobPayload({ status: 'Closed' })
    assert.equal(updates.status, 'Closed')
  })

  it('validates query pagination and enum filters', () => {
    const parsed = parseJobQuery({ page: '2', limit: '20', status: 'Open' }, true)
    assert.equal(parsed.page, 2)
    assert.equal(parsed.limit, 20)
    assert.equal(parsed.status, 'Open')

    assert.throws(() => parseJobQuery({ limit: '500' }, false), /between 1 and 100/)
    assert.throws(() => parseJobQuery({ page: '0' }, false), /positive integer/)
    assert.throws(() => parseJobQuery({ employmentType: 'Freelance' }, false), /employmentType/)
  })
})
