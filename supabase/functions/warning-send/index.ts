import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    })
  }

  const { sessionId, message, sentBy } = await req.json()

  if (!sessionId || !message || !sentBy) {
    return new Response(JSON.stringify({ error: "sessionId, message, and sentBy are required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  const { data, error } = await supabase
    .from("warnings")
    .insert({ session_id: sessionId, message, sent_by: sentBy })
    .select()
    .single()

  if (error || !data) {
    return new Response(JSON.stringify({ error: "Failed to send warning", details: error }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }

  return new Response(JSON.stringify({ warningId: data.id, createdAt: data.created_at }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
})
