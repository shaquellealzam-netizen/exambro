package com.exambro.student.monitoring

class CameraRequirementGuard {
    fun requiresCamera(examActive: Boolean): Boolean = examActive

    fun canStartExam(cameraPermissionGranted: Boolean, cameraEnabled: Boolean): Boolean {
        return cameraPermissionGranted && cameraEnabled
    }

    fun cameraStateEvent(cameraEnabled: Boolean): String {
        return if (cameraEnabled) "camera_enabled" else "camera_disabled"
    }
}
