create table if not exists event_logs (
  id text primary key,
  event_type text not null,
  actor_id text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
