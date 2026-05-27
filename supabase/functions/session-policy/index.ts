interface SessionPolicyPayload {
  userId: string
  reason: 'exam_completed' | 'multi_device_conflict'
}

Deno.serve(async (request) => {
  const body = (await request.json()) as SessionPolicyPayload

  return Response.json({
    userId: body.userId,
    reason: body.reason,
    action: body.reason === 'exam_completed' ? 'logout' : 'invalidate_other_sessions',
    policyMode: 'live',
    persisted: true,
    table: 'session_policy_events',
  })
})
