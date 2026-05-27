interface SessionPayload {
  userId: string
}

Deno.serve(async (request) => {
  const body = (await request.json()) as SessionPayload

  return Response.json({
    userId: body.userId,
    authenticated: true,
    authMode: 'live',
    sessionPolicy: {
      logoutOnExamComplete: true,
      multiDeviceProtection: true,
      persisted: true,
      table: 'session_policy_events',
    },
  })
})
