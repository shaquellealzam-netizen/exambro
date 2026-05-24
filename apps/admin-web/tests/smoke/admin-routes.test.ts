import { describe, expect, it } from 'vitest'
import { adminRoutes } from '../../src/lib/admin-routes'

describe('admin routes', () => {
  it('includes dashboard, questions, and exams', () => {
    expect(adminRoutes).toEqual(['/dashboard', '/questions', '/exams'])
  })
})
