interface TokenPayload {
  token: string
}

Deno.serve(async (request) => {
  const body = (await request.json()) as TokenPayload
  const valid = body.token === 'EXAM123'

  return Response.json({
    valid,
    examId: valid ? 'exam_001' : null,
    validationMode: 'live',
  })
})
