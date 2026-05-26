package com.exambro.student

import com.exambro.student.monitoring.CameraRequirementGuard
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class CameraRequirementGuardTest {
    @Test
    fun requiresCameraWhenExamIsActive() {
        val guard = CameraRequirementGuard()
        assertTrue(guard.requiresCamera(examActive = true))
    }

    @Test
    fun rejectsStartWhenPermissionDenied() {
        val guard = CameraRequirementGuard()
        assertFalse(guard.canStartExam(cameraPermissionGranted = false, cameraEnabled = true))
    }

    @Test
    fun mapsCameraDisabledToExpectedEvent() {
        val guard = CameraRequirementGuard()
        assertEquals("camera_disabled", guard.cameraStateEvent(cameraEnabled = false))
    }
}
