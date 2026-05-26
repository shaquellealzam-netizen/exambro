package com.exambro.student.data

class LiveExamRepository(private val isLiveConfigured: Boolean) {
    fun source(): String = if (isLiveConfigured) "live" else "mock"

    fun validationMode(): String = if (isLiveConfigured) "live" else "mock"
}
