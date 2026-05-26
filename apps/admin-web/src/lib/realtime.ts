export const monitoringEvents = [
  'student_joined',
  'student_disconnected',
  'camera_inactive',
  'app_backgrounded',
  'warning_sent',
  'warning_acknowledged',
  'exam_submitted',
]

export function createWarningPayload(studentId: string, message: string) {
  return {
    studentId,
    message,
    type: 'warning_sent',
  }
}
