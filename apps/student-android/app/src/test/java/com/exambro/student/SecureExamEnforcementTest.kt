package com.exambro.student

import com.exambro.student.security.SecureExamController
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class SecureExamEnforcementTest {
    @Test
    fun backgroundingCreatesSuspiciousActivityEvent() {
        val controller = SecureExamController()
        assertEquals("app_backgrounded", controller.onAppBackgrounded())
    }

    @Test
    fun secureModeEnablesFullscreenRequirement() {
        val controller = SecureExamController()
        assertTrue(controller.requiresFullscreen())
    }
}
