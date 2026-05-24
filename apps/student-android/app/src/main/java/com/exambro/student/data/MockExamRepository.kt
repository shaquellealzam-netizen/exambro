package com.exambro.student.data

data class MockExam(
    val id: String,
    val title: String,
    val durationMinutes: Int,
)

object MockExamRepository {
    val activeExam = MockExam(
        id = "exam_001",
        title = "Matematika Kelas 9",
        durationMinutes = 90,
    )

    fun source(isLive: Boolean): String = if (isLive) "live" else "mock"
}
