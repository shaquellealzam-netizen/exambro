# Phase 1: Supabase Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create the Supabase database schema (tables + RLS policies) and deploy all core Edge Functions so that Student Android and Admin Web can read/write exam data.

**Architecture:** Supabase Postgres as the central data store. Edge Functions handle all business logic (auth, validation, autosave). RLS enforces row-level security so students can only access their own session data.

**Tech Stack:** Supabase CLI, Deno (Edge Functions), PostgreSQL, Supabase JS SDK, Vitest

---

## File Structure Lock-in

- `supabase/migrations/001_create_tables.sql` — all tables, indexes, RLS policies
- `supabase/functions/auth-session/index.ts` — validate token → create session
- `supabase/functions/session-policy/index.ts` — check session validity
- `supabase/functions/load-soal/index.ts` — fetch questions for session
- `supabase/functions/submit-jawaban/index.ts` — upsert answer + autosave
- `supabase/functions/warning-send/index.ts` — insert warning + realtime broadcast
- `supabase/functions/event-log/index.ts` — log event for audit
- `supabase/functions/grading-auto/index.ts` — auto-grade MCQ
- `apps/admin-web/tests/smoke/supabase-schema.test.ts` — smoke test for schema structure
- `apps/admin-web/tests/smoke/edge-functions.test.ts` — smoke test for function contracts

---

## Task 1: Create Database Migration

**Files:**
- Create: `supabase/migrations/001_create_tables.sql`

- [ ] **Step 1: Create the migration file**

Create `supabase/migrations/001_create_tables.sql`:

```sql
-- Prefer pgcrypto for portable UUID generation
create extension if not exists pgcrypto;

-- Helper functions for RLS
create or replace function is_admin_user()
returns boolean
language sql
stable
as $$
  select auth.role() = 'service_role'
    or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('admin', 'guru');
$$;

create or replace function current_student_id()
returns text
language sql
stable
as $$
  select nullif(current_setting('app.current_student_id', true), '');
$$;

-- Exams table
create table if not exists exams (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  token text not null unique,
  start_time timestamptz not null,
  end_time timestamptz not null,
  kkm integer default 70,
  camera_required boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists exams_token_idx on exams(token);

-- Questions table
create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid references exams(id) on delete cascade,
  type text not null check (type in ('mcq', 'essay')),
  content text not null,
  options jsonb,
  correct_answer text,
  points integer default 1,
  sort_order integer default 0,
  created_at timestamptz default now()
);

create index if not exists questions_exam_id_idx on questions(exam_id);

-- Exam sessions table
create table if not exists exam_sessions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid references exams(id) on delete cascade,
  student_id text not null,
  token text not null,
  started_at timestamptz default now(),
  submitted_at timestamptz,
  status text not null default 'active' check (status in ('active', 'submitted', 'expired')),
  constraint unique_session_per_exam_student unique (exam_id, student_id)
);

create index if not exists exam_sessions_exam_id_idx on exam_sessions(exam_id);
create index if not exists exam_sessions_student_id_idx on exam_sessions(student_id);
create index if not exists exam_sessions_status_idx on exam_sessions(status);

-- Answers table
create table if not exists answers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references exam_sessions(id) on delete cascade,
  question_id uuid references questions(id) on delete cascade,
  answer text,
  score integer,
  autosaved_at timestamptz default now(),
  submitted_at timestamptz,
  constraint unique_answer_per_session_question unique (session_id, question_id)
);

create index if not exists answers_session_id_idx on answers(session_id);

-- Warnings table
create table if not exists warnings (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references exam_sessions(id) on delete cascade,
  message text not null,
  sent_by text not null,
  created_at timestamptz default now()
);

create index if not exists warnings_session_id_idx on warnings(session_id);

-- Event logs table
create table if not exists event_logs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references exam_sessions(id) on delete cascade,
  event_type text not null,
  payload jsonb,
  created_at timestamptz default now()
);

create index if not exists event_logs_session_id_idx on event_logs(session_id);

-- Enable RLS on all tables
alter table exams enable row level security;
alter table questions enable row level security;
alter table exam_sessions enable row level security;
alter table answers enable row level security;
alter table warnings enable row level security;
alter table event_logs enable row level security;

-- Exams: only admins/service role read/write directly; students go through Edge Functions
create policy "Admins can read exams" on exams for select using (is_admin_user());
create policy "Admins can insert exams" on exams for insert with check (is_admin_user());
create policy "Admins can update exams" on exams for update using (is_admin_user()) with check (is_admin_user());
create policy "Admins can delete exams" on exams for delete using (is_admin_user());

-- Questions: only admins/service role read/write directly; students go through Edge Functions
create policy "Admins can read questions" on questions for select using (is_admin_user());
create policy "Admins can insert questions" on questions for insert with check (is_admin_user());
create policy "Admins can update questions" on questions for update using (is_admin_user()) with check (is_admin_user());
create policy "Admins can delete questions" on questions for delete using (is_admin_user());

-- Exam sessions: students can create/read their own session; admins can read/update all
create policy "Students can create own session" on exam_sessions for insert with check (
  current_student_id() is not null
  and student_id = current_student_id()
  and exists (
    select 1 from exams e where e.id = exam_id and e.token = token
  )
);
create policy "Students can read own session" on exam_sessions for select using (
  student_id = current_student_id()
);
create policy "Admins can read all sessions" on exam_sessions for select using (is_admin_user());
create policy "Admins can update all sessions" on exam_sessions for update using (is_admin_user()) with check (is_admin_user());

-- Answers: students can read/write only answers for their own session; admins can read all
create policy "Students can insert own answers" on answers for insert with check (
  exists (
    select 1 from exam_sessions s
    where s.id = session_id and s.student_id = current_student_id()
  )
);
create policy "Students can update own answers" on answers for update using (
  exists (
    select 1 from exam_sessions s
    where s.id = session_id and s.student_id = current_student_id()
  )
) with check (
  exists (
    select 1 from exam_sessions s
    where s.id = session_id and s.student_id = current_student_id()
  )
);
create policy "Students can read own answers" on answers for select using (
  exists (
    select 1 from exam_sessions s
    where s.id = session_id and s.student_id = current_student_id()
  )
);
create policy "Admins can read all answers" on answers for select using (is_admin_user());

-- Warnings: students can read own warnings; admins can insert/read all
create policy "Students can read own warnings" on warnings for select using (
  exists (
    select 1 from exam_sessions s
    where s.id = session_id and s.student_id = current_student_id()
  )
);
create policy "Admins can read all warnings" on warnings for select using (is_admin_user());
create policy "Admins can insert warnings" on warnings for insert with check (is_admin_user());

-- Event logs: students can insert/read only their own; admins can read all
create policy "Students can insert own event logs" on event_logs for insert with check (
  exists (
    select 1 from exam_sessions s
    where s.id = session_id and s.student_id = current_student_id()
  )
);
create policy "Students can read own event logs" on event_logs for select using (
  exists (
    select 1 from exam_sessions s
    where s.id = session_id and s.student_id = current_student_id()
  )
);
create policy "Admins can read all event logs" on event_logs for select using (is_admin_user());
```

- [ ] **Step 2: Apply migration locally**

Run:
```bash
cd D:/Coding/ExamBro
npx supabase db push --db-url "postgresql://postgres:postgres@localhost:54322/postgres"
```
Expected: Tables created successfully with no errors.

If `supabase` CLI is not installed:
```bash
npm install -g supabase
```

- [ ] **Step 3: Commit**

```bash
git add supabase/migrations/001_create_tables.sql
git commit -m "phase1: add database schema with tables and RLS policies"
```

---

## Task 2: Deploy Edge Function auth-session

**Files:**
- Create: `supabase/functions/auth-session/index.ts`
- Create: `apps/admin-web/tests/smoke/edge-functions.test.ts`

- [ ] **Step 1: Create the function directory and file**

Create `supabase/functions/auth-session/index.ts`:

```typescript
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

    // Find exam by token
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

    // Check if exam is within time window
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

    // Create or get existing session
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
        { onConflict: "exam_id,student_id" }
      )
      .select()
      .single()

    if (sessionError) {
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
      }
    )
  } catch (error) {
    return new Response(JSON.stringify({ error: "Internal server error", details: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
})
```

- [ ] **Step 2: Deploy the function**

Run:
```bash
cd D:/Coding/ExamBro
supabase functions deploy auth-session
```
Expected: Deployment successful with function URL.

- [ ] **Step 3: Test the function**

Run:
```bash
curl -X POST https://<your-project-ref>.supabase.co/functions/v1/auth-session \
  -H "Content-Type: application/json" \
  -d '{"token": "TEST123", "studentId": "student-001"}'
```
Expected: `400` with "Invalid exam token" (no exam with token TEST123 exists yet) — this confirms the function is running.

- [ ] **Step 4: Add smoke test**

Append to `apps/admin-web/tests/smoke/edge-functions.test.ts` (create if not exists):

```typescript
import { describe, expect, it } from 'vitest'

describe('Edge Function contracts', () => {
  it('auth-session function exists and returns 400 for invalid token', async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/auth-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: 'INVALID', studentId: 'test' }),
    })
    expect(res.status).toBe(400)
  })
})
```

- [ ] **Step 5: Commit**

```bash
git add supabase/functions/auth-session/index.ts apps/admin-web/tests/smoke/edge-functions.test.ts
git commit -m "phase1: deploy auth-session Edge Function"
```

---

## Task 3: Deploy Edge Function session-policy

**Files:**
- Create: `supabase/functions/session-policy/index.ts`

- [ ] **Step 1: Create the function**

Create `supabase/functions/session-policy/index.ts`:

```typescript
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

  const endTime = new Date(session.exams?.end_time)
  if (new Date() > endTime) {
    // Mark expired
    await supabase.from("exam_sessions").update({ status: "expired" }).eq("id", sessionId)
    return new Response(JSON.stringify({ valid: false, reason: "EXPIRED" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  }

  return new Response(
    JSON.stringify({ valid: true, status: session.status }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  )
})
```

- [ ] **Step 2: Deploy**

```bash
supabase functions deploy session-policy
```

- [ ] **Step 3: Commit**

```bash
git add supabase/functions/session-policy/index.ts
git commit -m "phase1: deploy session-policy Edge Function"
```

---

## Task 4: Deploy Edge Function load-soal

**Files:**
- Create: `supabase/functions/load-soal/index.ts`

- [ ] **Step 1: Create the function**

Create `supabase/functions/load-soal/index.ts`:

```typescript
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

  // Fetch questions (hide correct_answer for essay auto-grading context)
  const { data: questions, error } = await supabase
    .from("questions")
    .select("id, type, content, options, points, sort_order")
    .eq("exam_id", examId)
    .order("sort_order", { ascending: true })

  if (error) {
    return new Response(JSON.stringify({ error: "Failed to load questions" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }

  // Fetch existing answers for this session
  const { data: answers } = await supabase
    .from("answers")
    .select("question_id, answer")
    .eq("session_id", sessionId)

  const answerMap: Record<string, string> = {}
  for (const a of answers ?? []) {
    answerMap[a.question_id] = a.answer
  }

  // Merge questions with existing answers
  const questionsWithAnswers = questions.map((q) => ({
    ...q,
    currentAnswer: answerMap[q.id] ?? null,
  }))

  return new Response(
    JSON.stringify({ questions: questionsWithAnswers, total: questions.length }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  )
})
```

- [ ] **Step 2: Deploy**

```bash
supabase functions deploy load-soal
```

- [ ] **Step 3: Commit**

```bash
git add supabase/functions/load-soal/index.ts
git commit -m "phase1: deploy load-soal Edge Function"
```

---

## Task 5: Deploy Edge Function submit-jawaban

**Files:**
- Create: `supabase/functions/submit-jawaban/index.ts`

- [ ] **Step 1: Create the function**

Create `supabase/functions/submit-jawaban/index.ts`:

```typescript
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

  // Upsert answer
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
      { onConflict: "session_id,question_id" }
    )
    .select()
    .single()

  if (error) {
    return new Response(JSON.stringify({ error: "Failed to save answer", details: error }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }

  // If final submit, mark session as submitted
  if (isFinal) {
    await supabase
      .from("exam_sessions")
      .update({ status: "submitted", submitted_at: new Date().toISOString() })
      .eq("id", sessionId)
  }

  return new Response(
    JSON.stringify({ saved: true, answerId: data.id }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  )
})
```

- [ ] **Step 2: Deploy**

```bash
supabase functions deploy submit-jawaban
```

- [ ] **Step 3: Commit**

```bash
git add supabase/functions/submit-jawaban/index.ts
git commit -m "phase1: deploy submit-jawaban Edge Function"
```

---

## Task 6: Deploy Edge Function warning-send

**Files:**
- Create: `supabase/functions/warning-send/index.ts`

- [ ] **Step 1: Create the function**

Create `supabase/functions/warning-send/index.ts`:

```typescript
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

  if (error) {
    return new Response(JSON.stringify({ error: "Failed to send warning", details: error }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }

  return new Response(
    JSON.stringify({ warningId: data.id, createdAt: data.created_at }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  )
})
```

- [ ] **Step 2: Deploy**

```bash
supabase functions deploy warning-send
```

- [ ] **Step 3: Commit**

```bash
git add supabase/functions/warning-send/index.ts
git commit -m "phase1: deploy warning-send Edge Function"
```

---

## Task 7: Deploy Edge Function event-log

**Files:**
- Create: `supabase/functions/event-log/index.ts`

- [ ] **Step 1: Create the function**

Create `supabase/functions/event-log/index.ts`:

```typescript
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

  if (error) {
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
```

- [ ] **Step 2: Deploy**

```bash
supabase functions deploy event-log
```

- [ ] **Step 3: Commit**

```bash
git add supabase/functions/event-log/index.ts
git commit -m "phase1: deploy event-log Edge Function"
```

---

## Task 8: Deploy Edge Function grading-auto

**Files:**
- Create: `supabase/functions/grading-auto/index.ts`

- [ ] **Step 1: Create the function**

Create `supabase/functions/grading-auto/index.ts`:

```typescript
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

  // Fetch all MCQ questions for this exam
  const { data: questions } = await supabase
    .from("questions")
    .select("id, correct_answer, points")
    .eq("exam_id", examId)
    .eq("type", "mcq")

  const correctMap: Record<string, string> = {}
  const pointsMap: Record<string, number> = {}
  for (const q of questions ?? []) {
    correctMap[q.id] = q.correct_answer
    pointsMap[q.id] = q.points ?? 1
  }

  // Fetch all sessions for this exam
  const { data: sessions } = await supabase
    .from("exam_sessions")
    .select("id, student_id, submitted_at")
    .eq("exam_id", examId)
    .eq("status", "submitted")

  // Fetch all answers for these sessions
  const sessionIds = (sessions ?? []).map((s) => s.id)
  const { data: allAnswers } = await supabase
    .from("answers")
    .select("session_id, question_id, answer")
    .in("session_id", sessionIds)

  // Grade each session
  const results: Array<{ sessionId: string; studentId: string; totalScore: number; maxScore: number; gradedAt: string }> = []
  const totalPoints = Object.values(pointsMap).reduce((sum, p) => sum + p, 0)

  for (const session of sessions ?? []) {
    const sessionAnswers: Record<string, string> = {}
    for (const a of allAnswers ?? []) {
      if (a.session_id === session.id) {
        sessionAnswers[a.question_id] = a.answer
      }
    }

    let earnedScore = 0
    for (const [qId, correct] of Object.entries(correctMap)) {
      const answer = sessionAnswers[qId]
      if (answer === correct) {
        earnedScore += pointsMap[qId]
      }
    }

    // Update answer scores
    for (const a of allAnswers ?? []) {
      if (a.session_id === session.id && correctMap[a.question_id]) {
        const isCorrect = a.answer === correctMap[a.question_id]
        await supabase
          .from("answers")
          .update({ score: isCorrect ? pointsMap[a.question_id] : 0 })
          .eq("id", a.id)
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

  return new Response(
    JSON.stringify({ results, totalStudents: results.length }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  )
})
```

- [ ] **Step 2: Deploy**

```bash
supabase functions deploy grading-auto
```

- [ ] **Step 3: Commit**

```bash
git add supabase/functions/grading-auto/index.ts
git commit -m "phase1: deploy grading-auto Edge Function"
```

---

## Task 9: Verify Phase 1 Gate

**Files:**
- (Run verification commands)

- [ ] **Step 1: Run admin-web smoke tests**

```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" run lint
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run --exclude ".claude/worktrees/**"
```

Expected: All tests pass, lint clean.

- [ ] **Step 2: Verify all functions are deployed**

```bash
supabase functions list
```

Expected: `auth-session`, `session-policy`, `load-soal`, `submit-jawaban`, `warning-send`, `event-log`, `grading-auto` all listed.

- [ ] **Step 3: Seed a test exam**

Insert a test exam for local testing:

```bash
psql $DATABASE_URL -c "
INSERT INTO exams (title, token, start_time, end_time, kkm, camera_required)
VALUES ('Test Exam', 'TEST123', now() - interval '1 hour', now() + interval '2 hours', 70, true);
"
```

Then test auth-session with the real token:

```bash
curl -X POST https://<ref>.supabase.co/functions/v1/auth-session \
  -H "Content-Type: application/json" \
  -d '{"token": "TEST123", "studentId": "student-001"}'
```

Expected: `200` with `{ sessionId, examId, examTitle, cameraRequired, startedAt, endTime }`.

- [ ] **Step 4: Commit Phase 1 verification**

```bash
git add -A
git commit -m "phase1: complete Supabase foundation verification"
```

---

## Spec Coverage Check

- ✅ Database tables: `exams`, `questions`, `exam_sessions`, `answers`, `warnings`, `event_logs`
- ✅ RLS policies: student-scoped reads/writes, admin full access
- ✅ Edge Function `auth-session`: token validation + session creation
- ✅ Edge Function `session-policy`: session validity check
- ✅ Edge Function `load-soal`: question fetch with existing answers
- ✅ Edge Function `submit-jawaban`: answer autosave + final submit
- ✅ Edge Function `warning-send`: warning insert
- ✅ Edge Function `event-log`: event logging
- ✅ Edge Function `grading-auto`: MCQ auto-grading
- ✅ Smoke tests for function contracts
- ✅ Local seeding script for testing