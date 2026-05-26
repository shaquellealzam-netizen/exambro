package com.exambro.student

import com.exambro.student.data.StudentAuthService
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class StudentLiveAuthTest {
    @Test
    fun liveModeFollowsConfigurationFlag() {
        val service = StudentAuthService(isLiveConfigured = true)
        assertTrue(service.isLiveMode())
    }

    @Test
    fun blankCredentialsAreRejected() {
        val service = StudentAuthService(isLiveConfigured = true)
        assertFalse(service.canAttemptLogin("", ""))
    }
}
