import { describe, expect, it } from 'vitest'
import { getDefaultAdminRoute } from '../../src/lib/session'

describe('admin shell', () => {
  it('returns dashboard as the default authenticated route', () => {
    expect(getDefaultAdminRoute()).toBe('/dashboard')
  })
})
