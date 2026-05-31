import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    })
  }

  const { sessionId, eventType, payload } = await req.json()

  if (!sessionId || !eventType) {
    return new Response(JSON.stringify({ error: "sessionId and eventType are required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  const { data, error } = await supabase
    .from("event_logs")
    .insert({ session_id: sessionId, event_type: eventType, payload: payload ?? {} })
    .select()
    .single()

  if (error || !data) {
    return new Response(JSON.stringify({ error: "Failed to log event" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }

  return new Response(JSON.stringify({ logged: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
})
