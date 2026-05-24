import { describe, expect, it } from 'vitest'
import { stateLabel } from '../../src/components/ui/state-card'

describe('admin states', () => {
  it('returns loading label for loading state', () => {
    expect(stateLabel('loading')).toBe('Loading')
  })
})
