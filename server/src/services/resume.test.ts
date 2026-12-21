import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  DOCX_MIME_TYPE,
  MAX_RESUME_SIZE_BYTES,
  PDF_MIME_TYPE,
  sanitizeFilename,
  validateResumeFile,
} from '../utils/resumeValidation'

describe('resumeValidation', () => {
  it('accepts a valid PDF buffer and sanitizes filename', () => {
    const buffer = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF')
    const result = validateResumeFile({
      originalname: '../../my resume (final)?.pdf',
      mimetype: PDF_MIME_TYPE,
      size: buffer.length,
      buffer,
    })
    assert.equal(result.extension, '.pdf')
    assert.equal(result.mimeType, PDF_MIME_TYPE)
    assert.equal(result.originalName.includes('..'), false)
    assert.equal(result.originalName.endsWith('.pdf'), true)
  })

  it('accepts a valid minimal DOCX-like ZIP buffer', () => {
    const header = Buffer.from([0x50, 0x4b, 0x03, 0x04])
    const body = Buffer.from('[Content_Types].xml word/document.xml')
    const buffer = Buffer.concat([header, body])
    const result = validateResumeFile({
      originalname: 'candidate-cv.docx',
      mimetype: DOCX_MIME_TYPE,
      size: buffer.length,
      buffer,
    })
    assert.equal(result.extension, '.docx')
    assert.equal(result.mimeType, DOCX_MIME_TYPE)
  })

  it('rejects renamed executable or malformed PDF', () => {
    const exeBuffer = Buffer.from('MZ\x90\x00\x03\x00\x00\x00')
    assert.throws(
      () =>
        validateResumeFile({
          originalname: 'malware.pdf',
          mimetype: PDF_MIME_TYPE,
          size: exeBuffer.length,
          buffer: exeBuffer,
        }),
      /not a valid PDF/,
    )
  })

  it('rejects unsupported file extensions', () => {
    const buffer = Buffer.from('plain text')
    assert.throws(
      () =>
        validateResumeFile({
          originalname: 'notes.txt',
          mimetype: 'text/plain',
          size: buffer.length,
          buffer,
        }),
      /Only PDF and DOCX/,
    )
  })

  it('rejects empty and oversized files', () => {
    assert.throws(
      () =>
        validateResumeFile({
          originalname: 'empty.pdf',
          mimetype: PDF_MIME_TYPE,
          size: 0,
          buffer: Buffer.alloc(0),
        }),
      /cannot be empty/,
    )

    const oversized = Buffer.alloc(MAX_RESUME_SIZE_BYTES + 1)
    assert.throws(
      () =>
        validateResumeFile({
          originalname: 'big.pdf',
          mimetype: PDF_MIME_TYPE,
          size: oversized.length,
          buffer: oversized,
        }),
      /exceeds the 5 MB limit/,
    )
  })

  it('sanitizes unsafe filenames safely', () => {
    assert.equal(sanitizeFilename('../../evil\r\nname.pdf'), 'evilname.pdf')
    assert.equal(sanitizeFilename('...'), 'resume')
  })
})
