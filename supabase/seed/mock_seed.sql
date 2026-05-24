insert into schools (id, name) values ('sch_001', 'Sekolah Demo') on conflict (id) do nothing;

insert into users (id, school_id, role, name)
values ('usr_admin_001', 'sch_001', 'guru', 'Ayu Rahma')
on conflict (id) do nothing;

insert into exams (id, school_id, title, duration_minutes, kkm)
values ('exam_001', 'sch_001', 'Matematika Kelas 9', 90, 75)
on conflict (id) do nothing;
