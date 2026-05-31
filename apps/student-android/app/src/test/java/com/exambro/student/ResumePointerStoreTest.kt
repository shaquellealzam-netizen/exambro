package com.exambro.student

import com.exambro.student.data.ResumePointer
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class ResumePointerStoreTest {
    @Test
    fun encodeDecode_roundTrip_preservesFields() {
        val pointer = ResumePointer(
            sessionId = "sess_123",
            examId = "exam_123",
            studentId = "student_123",
            endTimeIso = "2026-06-01T00:00:00Z",
            lastQuestionIndex = 7,
        )

        val encoded = pointer.encode()
        val decoded = ResumePointer.decode(encoded)

        requireNotNull(decoded)
        assertEquals(pointer.sessionId, decoded.sessionId)
        assertEquals(pointer.examId, decoded.examId)
        assertEquals(pointer.studentId, decoded.studentId)
        assertEquals(pointer.endTimeIso, decoded.endTimeIso)
        assertEquals(pointer.lastQuestionIndex, decoded.lastQuestionIndex)
    }

    @Test
    fun decode_invalid_returnsNull() {
        assertNull(ResumePointer.decode("not-json"))
    }
}
