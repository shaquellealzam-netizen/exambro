package com.exambro.student.data

class StudentAuthService(private val isLiveConfigured: Boolean) {
    fun isLiveMode(): Boolean = isLiveConfigured

    fun canAttemptLogin(email: String, password: String): Boolean {
        return email.isNotBlank() && password.isNotBlank()
    }
}
