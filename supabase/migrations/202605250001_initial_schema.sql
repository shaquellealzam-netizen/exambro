create table if not exists schools (
  id text primary key,
  name text not null
);

create table if not exists users (
  id text primary key,
  school_id text not null references schools(id),
  role text not null,
  name text not null
);

create table if not exists exams (
  id text primary key,
  school_id text not null references schools(id),
  title text not null,
  duration_minutes integer not null,
  kkm integer not null
);
