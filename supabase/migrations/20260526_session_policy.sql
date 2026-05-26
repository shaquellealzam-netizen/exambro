create table if not exists session_policy_events (
  id text primary key,
  user_id text not null,
  reason text not null,
  created_at timestamptz not null default now()
);
