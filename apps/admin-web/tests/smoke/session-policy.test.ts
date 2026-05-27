import { describe, expect, it } from 'vitest'
import { buildSessionPolicyPayload } from '../../src/lib/session'

describe('session policy payload', () => {
  it('builds payload for exam completion logout with persistence marker', () => {
    const payload = buildSessionPolicyPayload('usr_student_001', 'exam_completed')
    expect(payload.userId).toBe('usr_student_001')
    expect(payload.reason).toBe('exam_completed')
    expect(payload.persisted).toBe(true)
  })
})
