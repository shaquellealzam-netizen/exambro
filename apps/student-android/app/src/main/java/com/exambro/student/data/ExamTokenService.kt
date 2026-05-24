package com.exambro.student.data

class ExamTokenService {
    fun validate(token: String): Boolean = token.isNotBlank() && token == "EXAM123"
    fun validationMode(isLiveConfigured: Boolean): String = if (isLiveConfigured) "live" else "mock"
}
