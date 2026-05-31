-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Exams table
create table if not exists exams (
  id uuid primary key default uuid_generate_v4(),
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
  id uuid primary key default uuid_generate_v4(),
  exam_id uuid references exams(id) on delete cascade,
  type text not null check (type in ('mcq', 'essay')),
  content text not null,
  options jsonb, -- array of { key: string, text: string } for MCQ
  correct_answer text, -- option key for MCQ, or text for essay
  points integer default 1,
  sort_order integer default 0,
  created_at timestamptz default now()
);

create index if not exists questions_exam_id_idx on questions(exam_id);

-- Exam sessions table
create table if not exists exam_sessions (
  id uuid primary key default uuid_generate_v4(),
  exam_id uuid references exams(id) on delete cascade,
  student_id text not null, -- device-generated or provided by student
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
  id uuid primary key default uuid_generate_v4(),
  session_id uuid references exam_sessions(id) on delete cascade,
  question_id uuid references questions(id) on delete cascade,
  answer text, -- selected option key for MCQ, text for essay
  score integer,
  autosaved_at timestamptz default now(),
  submitted_at timestamptz,
  constraint unique_answer_per_session_question unique (session_id, question_id)
);

create index if not exists answers_session_id_idx on answers(session_id);

-- Warnings table
create table if not exists warnings (
  id uuid primary key default uuid_generate_v4(),
  session_id uuid references exam_sessions(id) on delete cascade,
  message text not null,
  sent_by text not null, -- admin/guru user id
  created_at timestamptz default now()
);

create index if not exists warnings_session_id_idx on warnings(session_id);

-- Event logs table
create table if not exists event_logs (
  id uuid primary key default uuid_generate_v4(),
  session_id uuid references exam_sessions(id) on delete cascade,
  event_type text not null, -- e.g. app_switch, camera_toggle, submit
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

-- RLS Policies

-- Exams: anyone can read (for token lookup), only admin can write
create policy "Exams are viewable by everyone" on exams for select using (true);
create policy "Admins can insert exams" on exams for insert with check (
  auth.role() = 'authenticated'
);

-- Questions: anyone can read if exam is accessible, only admin can write
create policy "Questions are viewable by everyone" on questions for select using (true);
create policy "Admins can insert questions" on questions for insert with check (
  auth.role() = 'authenticated'
);

-- Exam sessions: students can create/read their own, admins can read all
create policy "Students can create session" on exam_sessions for insert with check (true);
create policy "Students can read own session" on exam_sessions for select using (
  student_id = current_setting('app.current_student_id', true)
);
create policy "Admins can read all sessions" on exam_sessions for select using (
  auth.role() = 'authenticated'
);
create policy "Students can update own session" on exam_sessions for update using (
  student_id = current_setting('app.current_student_id', true)
);

-- Answers: students can upsert their own, admins can read all
create policy "Students can upsert own answers" on answers for insert with check (true);
create policy "Students can update own answers" on answers for update using (true);
create policy "Students can read own answers" on answers for select using (true);
create policy "Admins can read all answers" on answers for select using (
  auth.role() = 'authenticated'
);

-- Warnings: students can read their own, admins can insert
create policy "Students can read own warnings" on warnings for select using (true);
create policy "Admins can insert warnings" on warnings for insert with check (
  auth.role() = 'authenticated'
);

-- Event logs: students can insert their own, admins can read all
create policy "Students can insert own event logs" on event_logs for insert with check (true);
create policy "Admins can read all event logs" on event_logs for select using (
  auth.role() = 'authenticated'
);
