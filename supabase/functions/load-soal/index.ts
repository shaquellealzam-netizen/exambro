import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  const url = new URL(req.url)
  const examId = url.searchParams.get("exam_id")
  const sessionId = url.searchParams.get("session_id")

  if (!examId || !sessionId) {
    return new Response(JSON.stringify({ error: "exam_id and session_id are required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  const { data: questions, error } = await supabase
    .from("questions")
    .select("id, type, content, options, points, sort_order")
    .eq("exam_id", examId)
    .order("sort_order", { ascending: true })

  if (error || !questions) {
    return new Response(JSON.stringify({ error: "Failed to load questions" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }

  const { data: answers } = await supabase
    .from("answers")
    .select("question_id, answer")
    .eq("session_id", sessionId)

  const answerMap: Record<string, string> = {}
  for (const a of answers ?? []) {
    answerMap[a.question_id] = a.answer
  }

  const questionsWithAnswers = questions.map((q) => ({
    ...q,
    currentAnswer: answerMap[q.id] ?? null,
  }))

  return new Response(JSON.stringify({ questions: questionsWithAnswers, total: questions.length }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
})
