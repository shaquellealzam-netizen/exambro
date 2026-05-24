# Exam Contract v1

## Exam Summary
```json
{
  "examId": "exam_001",
  "title": "Matematika Kelas 9",
  "durationMinutes": 90,
  "kkm": 75,
  "tokenRequired": true,
  "questionCount": 40
}
```

## Multiple Choice Question
```json
{
  "id": "q_mcq_001",
  "type": "multiple_choice",
  "prompt": "2 + 2 = ?",
  "options": [
    { "id": "a", "label": "3" },
    { "id": "b", "label": "4" }
  ]
}
```

## Essay Question
```json
{
  "id": "q_essay_001",
  "type": "essay",
  "prompt": "Jelaskan proses fotosintesis"
}
```

## Integration note
- Token validation boundary is implemented.
- Full live token verification must resolve through Edge Functions in integrated environments.
