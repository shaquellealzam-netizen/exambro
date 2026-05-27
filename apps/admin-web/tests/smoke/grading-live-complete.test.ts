import { describe, expect, it } from 'vitest'
import { buildEssayReviewState, capScore, resultVisibilityPolicy } from '../../src/lib/grading'

describe('grading live complete', () => {
  it('caps formula adjustment at 100', () => {
    expect(capScore(120)).toBe(100)
  })

  it('returns manual review state for essay workflow', () => {
    expect(buildEssayReviewState()).toBe('manual_review')
  })

  it('keeps result visibility policy immediate', () => {
    expect(resultVisibilityPolicy()).toBe('immediate')
  })
})
