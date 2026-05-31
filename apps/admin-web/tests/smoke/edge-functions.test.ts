import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('Edge Function contracts', () => {
  it('auth-session contract file includes required fields', () => {
    const src = readFileSync('D:/Coding/ExamBro/supabase/functions/auth-session/index.ts', 'utf8')
    expect(src).toContain('token and studentId are required')
    expect(src).toContain('Invalid exam token')
    expect(src).toContain('sessionId')
    expect(src).toContain('cameraRequired')
  })
})
