package com.exambro.student

import com.exambro.student.data.MockExamRepository
import org.junit.Assert.assertEquals
import org.junit.Test

class MockExamRepositoryTest {
    @Test
    fun activeExam_hasNinetyMinuteDuration() {
        assertEquals(90, MockExamRepository.activeExam.durationMinutes)
    }
}
