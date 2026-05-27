import { describe, expect, it } from 'vitest'
import { monitoringEvents } from '../../src/lib/realtime'

describe('event log schema', () => {
  it('contains required PRD analytics events', () => {
    expect(monitoringEvents).toEqual(
      expect.arrayContaining([
        'exam_started',
        'question_answered',
        'app_backgrounded',
        'suspicious_activity',
        'warning_sent',
        'exam_submitted',
      ]),
    )
  })
})
