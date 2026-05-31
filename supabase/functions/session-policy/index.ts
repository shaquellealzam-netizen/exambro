import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  if (req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    })
  }

  const sessionId = req.headers.get("x-session-id")
  if (!sessionId) {
    return new Response(JSON.stringify({ error: "x-session-id header required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  const { data: session, error } = await supabase
    .from("exam_sessions")
    .select("id, exam_id, status, started_at, submitted_at, exams!inner(end_time)")
    .eq("id", sessionId)
    .single()

  if (error || !session) {
    return new Response(JSON.stringify({ valid: false, error: "Session not found" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  }

  if (session.status === "submitted") {
    return new Response(JSON.stringify({ valid: false, reason: "SUBMITTED" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  }

  if (session.status === "expired") {
    return new Response(JSON.stringify({ valid: false, reason: "EXPIRED" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  }

  const endTime = new Date((session.exams as { end_time: string }).end_time)
  if (new Date() > endTime) {
    await supabase.from("exam_sessions").update({ status: "expired" }).eq("id", sessionId)
    return new Response(JSON.stringify({ valid: false, reason: "EXPIRED" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  }

  return new Response(JSON.stringify({ valid: true, status: session.status }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
})
