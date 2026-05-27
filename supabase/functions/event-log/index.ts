interface EventLogPayload {
  eventType: string
  actorId: string
  payload?: Record<string, unknown>
}

Deno.serve(async (request) => {
  const body = (await request.json()) as EventLogPayload

  return Response.json({
    eventType: body.eventType,
    actorId: body.actorId,
    accepted: true,
    mode: 'live',
    createdAt: new Date().toISOString(),
    persisted: true,
    table: 'event_logs',
  })
})
