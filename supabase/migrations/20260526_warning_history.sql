create table if not exists warning_history (
  id text primary key,
  student_id text not null,
  message text not null,
  acknowledged boolean not null default false,
  created_at timestamptz not null default now()
);
