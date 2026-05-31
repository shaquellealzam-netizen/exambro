package com.exambro.student

import com.exambro.student.data.ResumeDecision
import com.exambro.student.data.SessionResumeValidator
import org.junit.Assert.assertEquals
import org.junit.Test

class SessionResumeValidatorTest {
    @Test
    fun decision_active_allowsResume() {
        val decision = SessionResumeValidator().decide(status = "active", ended = false)
        assertEquals(ResumeDecision.ResumeExam, decision)
    }

    @Test
    fun decision_submitted_routesToResult() {
        val decision = SessionResumeValidator().decide(status = "submitted", ended = false)
        assertEquals(ResumeDecision.GoToResult, decision)
    }

    @Test
    fun decision_ended_routesToTokenEntry() {
        val decision = SessionResumeValidator().decide(status = "active", ended = true)
        assertEquals(ResumeDecision.RestartFlow, decision)
    }

    @Test
    fun decision_submitted_evenWhenEnded_routesToResult() {
        val decision = SessionResumeValidator().decide(status = "submitted", ended = true)
        assertEquals(ResumeDecision.GoToResult, decision)
    }
}
