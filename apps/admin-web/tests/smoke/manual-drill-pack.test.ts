import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('manual drill closure pack', () => {
  it('contains all remaining blocker scenarios', () => {
    const pack = readFileSync('D:/Coding/ExamBro/docs/qa/manual-drill-closure-pack.md', 'utf8')
    expect(pack).toContain('Internet Drop Drill')
    expect(pack).toContain('Device Restart Drill')
    expect(pack).toContain('App Crash Drill')
  })
})
