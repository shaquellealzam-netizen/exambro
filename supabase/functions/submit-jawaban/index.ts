import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    })
  }

  const { sessionId, questionId, answer, isFinal } = await req.json()

  if (!sessionId || !questionId) {
    return new Response(JSON.stringify({ error: "sessionId and questionId are required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  const { data, error } = await supabase
    .from("answers")
    .upsert(
      {
        session_id: sessionId,
        question_id: questionId,
        answer,
        autosaved_at: new Date().toISOString(),
        submitted_at: isFinal ? new Date().toISOString() : null,
      },
      { onConflict: "session_id,question_id" },
    )
    .select()
    .single()

  if (error || !data) {
    return new Response(JSON.stringify({ error: "Failed to save answer", details: error }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }

  if (isFinal) {
    await supabase
      .from("exam_sessions")
      .update({ status: "submitted", submitted_at: new Date().toISOString() })
      .eq("id", sessionId)
  }

  return new Response(JSON.stringify({ saved: true, answerId: data.id }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
})
