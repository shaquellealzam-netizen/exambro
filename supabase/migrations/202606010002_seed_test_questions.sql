insert into questions (
  id,
  exam_id,
  type,
  content,
  options,
  correct_answer,
  points,
  sort_order,
  created_at
)
values
  (
    'q_mcq_test_001',
    'exam_test_001',
    'mcq',
    '2 + 2 = ? ',
    '[{"key":"A","text":"3"},{"key":"B","text":"4"},{"key":"C","text":"5"},{"key":"D","text":"6"}]'::jsonb,
    'B',
    1,
    1,
    now()
  ),
  (
    'q_essay_test_001',
    'exam_test_001',
    'essay',
    'Jelaskan proses fotosintesis secara singkat.',
    null,
    null,
    5,
    2,
    now()
  )
on conflict (id) do update set
  content = excluded.content,
  options = excluded.options,
  correct_answer = excluded.correct_answer,
  points = excluded.points,
  sort_order = excluded.sort_order;