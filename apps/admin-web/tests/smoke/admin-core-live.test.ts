import { describe, expect, it } from 'vitest'
import { adminCoreMode, featureFlags } from '../../src/lib/live/admin-core-services'

describe('admin core live baseline', () => {
  it('returns live or mock mode', () => {
    expect(['live', 'mock']).toContain(adminCoreMode())
  })

  it('exposes core module feature flags', () => {
    expect(featureFlags()).toEqual({
      questions: true,
      imports: true,
      exams: true,
      kkm: true,
      exports: true,
      rbac: true,
    })
  })
})
