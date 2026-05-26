package com.exambro.student.security

class SecureExamController {
    fun requiresFullscreen(): Boolean = true

    fun blocksScreenshot(): Boolean = true

    fun blocksSplitScreen(): Boolean = true

    fun blocksCopyPaste(): Boolean = true

    fun onAppBackgrounded(): String = "app_backgrounded"
}
