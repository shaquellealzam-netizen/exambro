interface StreamSessionPayload {
  roomName?: string
  identity?: string
  role?: 'publisher' | 'subscriber' | 'student-publisher' | 'admin-subscriber'
  examId?: string
}

function normalizePayload(payload: StreamSessionPayload) {
  const roomName = payload.roomName ?? (payload.examId ? `room-${payload.examId}` : '')
  const identity = payload.identity ?? (payload.role === 'admin-subscriber' ? 'admin_subscriber' : 'student_publisher')

  const normalizedRole = payload.role === 'student-publisher'
    ? 'publisher'
    : payload.role === 'admin-subscriber'
      ? 'subscriber'
      : payload.role

  return {
    roomName,
    identity,
    role: normalizedRole,
  }
}

function buildMockToken(roomName: string, identity: string, role: string) {
  const encoded = btoa(`${roomName}:${identity}:${role}:${Date.now()}`)
  return `lk_mock_${encoded}`
}

Deno.serve(async (request) => {
  const body = (await request.json()) as StreamSessionPayload
  const normalized = normalizePayload(body)

  if (!normalized.roomName || !normalized.identity || !normalized.role) {
    return Response.json(
      {
        error: 'invalid_payload',
        required: ['roomName', 'identity', 'role'],
      },
      { status: 400 },
    )
  }

  return Response.json({
    token: buildMockToken(normalized.roomName, normalized.identity, normalized.role),
    roomName: normalized.roomName,
    identity: normalized.identity,
  })
})
