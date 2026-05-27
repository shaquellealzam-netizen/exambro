interface ScoreAdjustmentPayload {
  originalScore: number
  classAverage: number
  kkm: number
  adjustmentWeight: number
}

Deno.serve(async (request) => {
  const body = (await request.json()) as ScoreAdjustmentPayload
  const adjusted = Math.min(
    100,
    body.originalScore + (body.kkm - body.classAverage) * body.adjustmentWeight,
  )

  return Response.json({
    adjustedScore: adjusted,
    cappedAt100: adjusted >= 100,
    auditEvent: 'score_adjusted',
  })
})
