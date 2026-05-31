package com.exambro.student

import com.exambro.student.data.AnswerAutosaveService
import com.exambro.student.data.LiveExamRepository
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class AutosaveSubmitFlowTest {
    @Test
    fun autosaveRejectsBlankAnswer() {
        val service = AnswerAutosaveService()
        val result = service.autosave(
            repository = LiveExamRepository(isLiveConfigured = false),
            sessionId = "session-1",
            questionId = "q-1",
            answer = "",
        )
        assertTrue(result.isFailure)
    }

    @Test
    fun autosaveMockModeReturnsSuccessForNonBlankAnswer() {
        val service = AnswerAutosaveService()
        val result = service.autosave(
            repository = LiveExamRepository(isLiveConfigured = false),
            sessionId = "session-1",
            questionId = "q-1",
            answer = "A",
        )
        assertTrue(result.getOrDefault(false))
    }

    @Test
    fun submitInMockModeReturnsSuccess() {
        val repository = LiveExamRepository(isLiveConfigured = false)
        val result = repository.submitAnswer(
            sessionId = "session-1",
            questionId = "q-1",
            answer = "A",
            isFinal = true,
        )
        assertFalse(result.isFailure)
        assertTrue(result.getOrDefault(false))
    }
}
