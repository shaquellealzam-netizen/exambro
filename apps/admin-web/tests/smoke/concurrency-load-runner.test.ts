import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('concurrency load runner source', () => {
  it('contains all required contract targets', () => {
    const script = readFileSync('D:/Coding/ExamBro/scripts/run-concurrency-load-evidence.mjs', 'utf8')
    expect(script).toContain('warning_flow_load')
    expect(script).toContain('session_policy_load')
    expect(script).toContain('realtime_event_load')
    expect(script).toContain('event_log_load')
  })
})
