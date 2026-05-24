package com.exambro.student

import com.exambro.student.data.SupabaseSessionRepository
import org.junit.Assert.assertFalse
import org.junit.Test

class LiveSupabaseBoundaryTest {
    @Test
    fun supabaseSession_defaultsToNotConfigured() {
        assertFalse(SupabaseSessionRepository().isConfigured())
    }
}
