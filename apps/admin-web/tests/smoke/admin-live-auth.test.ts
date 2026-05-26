import { describe, expect, it } from 'vitest'
import { getAuthMode, hasLiveAuthClient } from '../../src/lib/auth/live-auth'

describe('admin live auth', () => {
  it('reports live or mock auth mode deterministically', () => {
    expect(['live', 'mock']).toContain(getAuthMode())
  })

  it('matches live client availability to auth mode', () => {
    expect(hasLiveAuthClient()).toBe(getAuthMode() === 'live')
  })
})
