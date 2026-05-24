# Auth Contract v1

## Admin/Guru Session
```json
{
  "user": {
    "id": "usr_admin_001",
    "role": "guru",
    "schoolId": "sch_001",
    "name": "Ayu Rahma"
  },
  "session": {
    "accessToken": "mock-access-token",
    "expiresAt": "2026-05-25T10:00:00Z"
  }
}
```

## Student Session
```json
{
  "user": {
    "id": "usr_student_001",
    "role": "student",
    "schoolId": "sch_001",
    "name": "Budi"
  },
  "session": {
    "accessToken": "mock-access-token",
    "expiresAt": "2026-05-25T10:00:00Z"
  }
}
```

## Integration note
- Frontend currently supports mock-safe rendering.
- Live mode is active when Supabase env/config is present.
