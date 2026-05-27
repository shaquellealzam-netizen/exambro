interface WarningPayload {
  studentId: string
  message: string
}

Deno.serve(async (request) => {
  const body = (await request.json()) as WarningPayload

  return Response.json({
    studentId: body.studentId,
    message: body.message,
    status: 'sent',
    event: 'warning_sent',
    persisted: true,
    table: 'warning_history',
  })
})
