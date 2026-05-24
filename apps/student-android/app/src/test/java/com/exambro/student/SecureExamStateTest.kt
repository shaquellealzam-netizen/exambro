package com.exambro.student

import org.junit.Assert.assertEquals
import org.junit.Test

class SecureExamStateTest {
    @Test
    fun secureExamState_defaultsToFullscreenWarning() {
        assertEquals("fullscreen-warning", SecureExamState.defaultMode())
    }
}

object SecureExamState {
    fun defaultMode(): String = "fullscreen-warning"
}
