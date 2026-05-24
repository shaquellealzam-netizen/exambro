import { describe, expect, it } from 'vitest'
import { hasSupabaseEnv } from '../../src/lib/supabase'

describe('live supabase readiness', () => {
  it('returns false without env variables', () => {
    expect(hasSupabaseEnv()).toBe(false)
  })
})
