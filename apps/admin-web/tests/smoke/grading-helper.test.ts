import { describe, expect, it } from 'vitest'
import { capScore } from '../../src/lib/grading'

describe('grading helper', () => {
  it('caps scores at 100', () => {
    expect(capScore(120)).toBe(100)
  })
})
