import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    })
  }

  try {
    const { token, studentId } = await req.json()

    if (!token || !studentId) {
      return new Response(JSON.stringify({ error: "token and studentId are required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const { data: exam, error: examError } = await supabase
      .from("exams")
      .select("id, title, start_time, end_time, camera_required")
      .eq("token", token)
      .single()

    if (examError || !exam) {
      return new Response(JSON.stringify({ error: "Invalid exam token" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      })
    }

    const now = new Date()
    const startTime = new Date(exam.start_time)
    const endTime = new Date(exam.end_time)

    if (now < startTime) {
      return new Response(JSON.stringify({ error: "Exam has not started yet", code: "NOT_STARTED" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    if (now > endTime) {
      return new Response(JSON.stringify({ error: "Exam has ended", code: "ENDED" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    const { data: session, error: sessionError } = await supabase
      .from("exam_sessions")
      .upsert(
        {
          exam_id: exam.id,
          student_id: studentId,
          token,
          status: "active",
          started_at: now.toISOString(),
        },
        { onConflict: "exam_id,student_id" },
      )
      .select()
      .single()

    if (sessionError || !session) {
      return new Response(JSON.stringify({ error: "Failed to create session", details: sessionError }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      })
    }

    return new Response(
      JSON.stringify({
        sessionId: session.id,
        examId: exam.id,
        examTitle: exam.title,
        cameraRequired: exam.camera_required,
        startedAt: session.started_at,
        endTime: exam.end_time,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return new Response(JSON.stringify({ error: "Internal server error", details: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
})
