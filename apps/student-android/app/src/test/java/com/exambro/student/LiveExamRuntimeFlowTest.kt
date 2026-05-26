package com.exambro.student

import com.exambro.student.data.AnswerAutosaveService
import com.exambro.student.data.LiveExamRepository
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class LiveExamRuntimeFlowTest {
    @Test
    fun liveExamRepositorySource_isLiveOrMock() {
        assertTrue(setOf("live", "mock").contains(LiveExamRepository(isLiveConfigured = true).source()))
    }

    @Test
    fun autosaveService_acceptsNonBlankAnswer() {
        val autosaveService = AnswerAutosaveService()
        assertTrue(autosaveService.canAutosave("answer"))
    }

    @Test
    fun validToken_mapsToLiveValidationMode() {
        val repository = LiveExamRepository(isLiveConfigured = true)
        assertEquals("live", repository.validationMode())
    }
}
