import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('kpi measurement script source', () => {
  it('defines all required measurement targets', () => {
    const script = readFileSync('D:/Coding/ExamBro/scripts/measure-phase5-kpi.mjs', 'utf8')
    expect(script).toContain('warning_flow')
    expect(script).toContain('session_policy')
    expect(script).toContain('realtime_event')
    expect(script).toContain('event_log')
  })
})
