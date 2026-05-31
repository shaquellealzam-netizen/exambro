import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    })
  }

  const { examId } = await req.json()
  if (!examId) {
    return new Response(JSON.stringify({ error: "examId is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  const { data: questions } = await supabase
    .from("questions")
    .select("id, correct_answer, points")
    .eq("exam_id", examId)
    .eq("type", "mcq")

  const { data: sessions } = await supabase
    .from("exam_sessions")
    .select("id, student_id, submitted_at")
    .eq("exam_id", examId)
    .eq("status", "submitted")

  const sessionIds = (sessions ?? []).map((s) => s.id)
  const { data: allAnswers } = await supabase
    .from("answers")
    .select("id, session_id, question_id, answer")
    .in("session_id", sessionIds.length ? sessionIds : ["00000000-0000-0000-0000-000000000000"])

  const correctMap: Record<string, string> = {}
  const pointsMap: Record<string, number> = {}
  for (const q of questions ?? []) {
    correctMap[q.id] = q.correct_answer ?? ""
    pointsMap[q.id] = q.points ?? 1
  }

  const totalPoints = Object.values(pointsMap).reduce((sum, p) => sum + p, 0)
  const results: Array<{ sessionId: string; studentId: string; totalScore: number; maxScore: number; gradedAt: string }> = []

  for (const session of sessions ?? []) {
    let earnedScore = 0
    for (const a of allAnswers ?? []) {
      if (a.session_id === session.id && correctMap[a.question_id]) {
        const awarded = a.answer === correctMap[a.question_id] ? pointsMap[a.question_id] : 0
        earnedScore += awarded
        await supabase.from("answers").update({ score: awarded }).eq("id", a.id)
      }
    }

    results.push({
      sessionId: session.id,
      studentId: session.student_id,
      totalScore: earnedScore,
      maxScore: totalPoints,
      gradedAt: new Date().toISOString(),
    })
  }

  return new Response(JSON.stringify({ results, totalStudents: results.length }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
})
