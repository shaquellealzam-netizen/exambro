interface StreamSessionPayload {
  examId: string
  role: 'student-publisher' | 'admin-subscriber'
}

Deno.serve(async (request) => {
  const body = (await request.json()) as StreamSessionPayload
  const roomId = `room-${body.examId}`

  return Response.json({
    roomId,
    role: body.role,
    tokenMode: 'livekit-live',
  })
})
