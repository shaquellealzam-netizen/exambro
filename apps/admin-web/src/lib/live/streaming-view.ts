export function streamViewMode(isLiveConfigured: boolean): 'live' | 'mock' {
  return isLiveConfigured ? 'live' : 'mock'
}

export function buildStreamRoomId(examId: string): string {
  return `room-${examId}`
}

export function streamTokenMode() {
  return 'livekit-live'
}
