# Realtime Events Contract v1

- `student_joined`
- `student_disconnected`
- `camera_inactive`
- `exam_started`
- `question_answered`
- `app_backgrounded`
- `suspicious_activity`
- `warning_sent`
- `warning_acknowledged`
- `exam_submitted`

## Event log persistence
- Event log function must accept these PRD analytics events and persist them in live environments.
- Event payloads should include actor identity plus created-at timestamp.
- Event log responses should identify `event_logs` as persistence source.
