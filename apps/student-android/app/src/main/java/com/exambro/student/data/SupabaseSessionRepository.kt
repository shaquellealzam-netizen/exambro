package com.exambro.student.data

import com.exambro.student.BuildConfig

class SupabaseSessionRepository {
    fun isLoggedIn(): Boolean = false
    fun isConfigured(): Boolean =
        BuildConfig.SUPABASE_URL.isNotBlank() && BuildConfig.SUPABASE_ANON_KEY.isNotBlank()

    fun authMode(): String = if (isConfigured()) "live" else "mock"
}
