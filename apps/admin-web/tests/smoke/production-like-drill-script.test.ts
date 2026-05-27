import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('production-like drill script source', () => {
  it('contains all required drill targets', () => {
    const script = readFileSync('D:/Coding/ExamBro/scripts/run-production-like-drill.mjs', 'utf8')
    expect(script).toContain('warning_flow_drill')
    expect(script).toContain('load_soal_drill')
    expect(script).toContain('event_persistence_drill')
    expect(script).toContain('camera_session_mapping_drill')
  })
})
