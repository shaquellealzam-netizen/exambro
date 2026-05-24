import { describe, expect, it } from 'vitest'
import { dashboardSummary } from '../../src/lib/mocks/admin-dashboard'

describe('mock dashboard data', () => {
  it('contains at least one active exam card', () => {
    expect(dashboardSummary.activeExams).toBeGreaterThan(0)
  })
})
