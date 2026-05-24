package com.exambro.student

import com.exambro.student.data.SupabaseSessionRepository
import org.junit.Assert.assertTrue
import org.junit.Test

class LiveSupabaseBoundaryTest {
    @Test
    fun supabaseSession_detectsLiveConfiguration() {
        assertTrue(SupabaseSessionRepository().isConfigured())
    }
}
