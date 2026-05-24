import { describe, expect, it } from 'vitest'
import { monitoringStudents } from '../../src/lib/mocks/monitoring'

describe('monitoring students', () => {
  it('contains a student with a stable connection status', () => {
    expect(monitoringStudents[0]?.connectionStatus).toBe('stable')
  })
})
