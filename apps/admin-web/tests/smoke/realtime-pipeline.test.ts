import { describe, expect, it } from 'vitest'
import { buildRealtimeEventPayload, realtimeChannelName } from '../../src/lib/live/realtime-client'

describe('realtime pipeline', () => {
  it('builds expected channel name', () => {
    expect(realtimeChannelName('exam_001')).toBe('exam-events-exam_001')
  })

  it('builds event payload with persistence anchor', () => {
    const payload = buildRealtimeEventPayload('warning_sent', 'usr_admin_001')
    expect(payload.type).toBe('warning_sent')
    expect(payload.actorId).toBe('usr_admin_001')
    expect(payload.persisted).toBe(true)
    expect(payload.table).toBe('realtime_events')
  })
})
