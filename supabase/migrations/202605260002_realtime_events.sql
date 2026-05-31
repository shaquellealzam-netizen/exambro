create table if not exists realtime_events (
  id text primary key,
  exam_id text not null,
  event_type text not null,
  actor_id text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
