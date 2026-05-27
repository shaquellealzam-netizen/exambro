import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('drill template', () => {
  it('contains required production-like drill sections', () => {
    const template = readFileSync('D:/Coding/ExamBro/docs/qa/drill-results.md', 'utf8')
    expect(template).toContain('Warning Flow Drill')
    expect(template).toContain('Load Soal Drill')
    expect(template).toContain('Event Persistence Drill')
    expect(template).toContain('Camera/Session Mapping Drill')
  })
})
