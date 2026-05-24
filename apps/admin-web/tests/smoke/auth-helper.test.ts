import { describe, expect, it } from 'vitest'
import { getLoginRedirect } from '../../src/lib/auth'

describe('auth helper', () => {
  it('redirects authenticated users to dashboard', () => {
    expect(getLoginRedirect(true)).toBe('/dashboard')
  })
})
