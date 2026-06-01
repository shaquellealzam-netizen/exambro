import { describe, expect, it } from 'vitest'
import { isStreamTokenResponse } from '../../src/lib/livekit'

describe('livekit token shape', () => {
  it('accepts minimal token response', () => {
    expect(isStreamTokenResponse({ token: 't', roomName: 'r', identity: 'i' })).toBe(true)
  })

  it('rejects missing token field', () => {
    expect(isStreamTokenResponse({ roomName: 'r', identity: 'i' })).toBe(false)
  })

  it('rejects null input', () => {
    expect(isStreamTokenResponse(null)).toBe(false)
  })

  it('rejects non-object input', () => {
    expect(isStreamTokenResponse('not-an-object')).toBe(false)
  })
})
