import { describe, expect, it } from 'vitest'
import { createWarningPayload } from '../../src/lib/realtime'

describe('warning send flow', () => {
  it('creates warning payload with persistence marker', () => {
    const payload = createWarningPayload('usr_student_001', 'Kembali fokus ke ujian')
    expect(payload.studentId).toBe('usr_student_001')
    expect(payload.message).toBe('Kembali fokus ke ujian')
    expect(payload.persisted).toBe(true)
  })
})
