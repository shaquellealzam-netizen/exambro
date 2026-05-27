export function realtimeChannelName(examId: string): string {
  return `exam-events-${examId}`
}

export function buildRealtimeEventPayload(type: string, actorId: string) {
  return {
    type,
    actorId,
    createdAt: new Date().toISOString(),
    persisted: true,
    table: 'realtime_events',
  }
}
