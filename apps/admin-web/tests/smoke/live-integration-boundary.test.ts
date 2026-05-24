import { describe, expect, it } from 'vitest'
import { isSupabaseConfigured } from '../../src/lib/session'

describe('live integration boundary', () => {
  it('returns false when Supabase env is missing', () => {
    expect(isSupabaseConfigured()).toBe(false)
  })
})
