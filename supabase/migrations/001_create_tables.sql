-- Portable UUID/text helpers for fresh and legacy schemas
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

-- Legacy-compatible exams table bootstrap
create table if not exists exams (
  id text primary key default gen_random_uuid()::text,
  school_id text,
  title text not null,
  duration_minutes integer default 90,
  kkm integer default 70
);

alter table exams add column if not exists token text;
alter table exams add column if not exists start_time timestamptz;
alter table exams add column if not exists end_time timestamptz;
alter table exams add column if not exists camera_required boolean default true;
alter table exams add column if not exists created_at timestamptz default now();
alter table exams add column if not exists updated_at timestamptz default now();

create unique index if not exists exams_token_idx on exams(token);

-- Questions table
create table if not exists questions (
  id text primary key default gen_random_uuid()::text,
  exam_id text not null references exams(id) on delete cascade,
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
  id text primary key default gen_random_uuid()::text,
  exam_id text not null references exams(id) on delete cascade,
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
  id text primary key default gen_random_uuid()::text,
  session_id text not null references exam_sessions(id) on delete cascade,
  question_id text not null references questions(id) on delete cascade,
  answer text,
  score integer,
  autosaved_at timestamptz default now(),
  submitted_at timestamptz,
  constraint unique_answer_per_session_question unique (session_id, question_id)
);

create index if not exists answers_session_id_idx on answers(session_id);

-- Warnings table (separate from legacy warning_history)
create table if not exists warnings (
  id text primary key default gen_random_uuid()::text,
  session_id text not null references exam_sessions(id) on delete cascade,
  message text not null,
  sent_by text not null,
  created_at timestamptz default now()
);

create index if not exists warnings_session_id_idx on warnings(session_id);

-- Event logs compatibility with legacy event_logs
create table if not exists event_logs (
  id text primary key default gen_random_uuid()::text,
  session_id text,
  event_type text not null,
  actor_id text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz default now()
);

alter table event_logs add column if not exists session_id text;
alter table event_logs add column if not exists actor_id text;
alter table event_logs add column if not exists payload jsonb not null default '{}'::jsonb;
alter table event_logs add column if not exists created_at timestamptz default now();
alter table event_logs alter column actor_id drop not null;

create index if not exists event_logs_session_id_idx on event_logs(session_id);

-- Enable RLS on runtime tables
alter table exams enable row level security;
alter table questions enable row level security;
alter table exam_sessions enable row level security;
alter table answers enable row level security;
alter table warnings enable row level security;
alter table event_logs enable row level security;

-- Clean old policies if the migration is replayed on a partially configured environment
DROP POLICY IF EXISTS "Admins can read exams" ON exams;
DROP POLICY IF EXISTS "Admins can insert exams" ON exams;
DROP POLICY IF EXISTS "Admins can update exams" ON exams;
DROP POLICY IF EXISTS "Admins can delete exams" ON exams;
DROP POLICY IF EXISTS "Admins can read questions" ON questions;
DROP POLICY IF EXISTS "Admins can insert questions" ON questions;
DROP POLICY IF EXISTS "Admins can update questions" ON questions;
DROP POLICY IF EXISTS "Admins can delete questions" ON questions;
DROP POLICY IF EXISTS "Students can create own session" ON exam_sessions;
DROP POLICY IF EXISTS "Students can read own session" ON exam_sessions;
DROP POLICY IF EXISTS "Admins can read all sessions" ON exam_sessions;
DROP POLICY IF EXISTS "Admins can update all sessions" ON exam_sessions;
DROP POLICY IF EXISTS "Students can insert own answers" ON answers;
DROP POLICY IF EXISTS "Students can update own answers" ON answers;
DROP POLICY IF EXISTS "Students can read own answers" ON answers;
DROP POLICY IF EXISTS "Admins can read all answers" ON answers;
DROP POLICY IF EXISTS "Students can read own warnings" ON warnings;
DROP POLICY IF EXISTS "Admins can read all warnings" ON warnings;
DROP POLICY IF EXISTS "Admins can insert warnings" ON warnings;
DROP POLICY IF EXISTS "Students can insert own event logs" ON event_logs;
DROP POLICY IF EXISTS "Students can read own event logs" ON event_logs;
DROP POLICY IF EXISTS "Admins can read all event logs" ON event_logs;

-- Exams: only admins/service role read/write directly; students use Edge Functions
create policy "Admins can read exams" on exams for select using (is_admin_user());
create policy "Admins can insert exams" on exams for insert with check (is_admin_user());
create policy "Admins can update exams" on exams for update using (is_admin_user()) with check (is_admin_user());
create policy "Admins can delete exams" on exams for delete using (is_admin_user());

-- Questions: only admins/service role read/write directly; students use Edge Functions
create policy "Admins can read questions" on questions for select using (is_admin_user());
create policy "Admins can insert questions" on questions for insert with check (is_admin_user());
create policy "Admins can update questions" on questions for update using (is_admin_user()) with check (is_admin_user());
create policy "Admins can delete questions" on questions for delete using (is_admin_user());

-- Exam sessions: students can create/read own session; admins can read/update all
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

-- Answers: students can read/write only answers for own session; admins can read all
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
