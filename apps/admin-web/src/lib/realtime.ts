export const monitoringEvents = [
  'student_joined',
  'student_disconnected',
  'camera_inactive',
  'exam_started',
  'question_answered',
  'app_backgrounded',
  'suspicious_activity',
  'warning_sent',
  'warning_acknowledged',
  'exam_submitted',
]

export function createWarningPayload(studentId: string, message: string) {
  return {
    studentId,
    message,
    type: 'warning_sent',
    persisted: true,
  }
}
