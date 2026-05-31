package com.exambro.student.security

class SecureExamController {
    private var isSecureModeEnabled: Boolean = false

    fun enableSecureMode() {
        isSecureModeEnabled = true
    }

    fun disableSecureMode() {
        isSecureModeEnabled = false
    }

    fun secureModeEnabled(): Boolean = isSecureModeEnabled

    fun requiresFullscreen(): Boolean = true

    fun blocksScreenshot(): Boolean = true

    fun blocksSplitScreen(): Boolean = true

    fun blocksCopyPaste(): Boolean = true

    fun onAppBackgrounded(): String = "app_backgrounded"

    fun onScreenshotAttempted(): String = "screenshot_blocked"

    fun onCameraDisabled(): String = "camera_disabled"
}
