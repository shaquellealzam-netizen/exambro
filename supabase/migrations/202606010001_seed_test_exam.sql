insert into schools (id, name)
values ('sch_001', 'Sekolah Demo')
on conflict (id) do nothing;

insert into exams (
  id,
  school_id,
  title,
  duration_minutes,
  kkm,
  token,
  start_time,
  end_time,
  camera_required,
  created_at,
  updated_at
)
values (
  'exam_test_001',
  'sch_001',
  'Exam Token Test',
  90,
  75,
  'TEST123',
  now() - interval '5 minutes',
  now() + interval '2 hours',
  true,
  now(),
  now()
)
on conflict (id) do update set
  token = excluded.token,
  start_time = excluded.start_time,
  end_time = excluded.end_time,
  camera_required = excluded.camera_required,
  updated_at = now();
