update exams
set
  start_time = now() - interval '1 hour',
  end_time = now() + interval '3 hours'
where id = 'exam_test_001';
