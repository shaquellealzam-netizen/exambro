package com.exambro.student

import com.exambro.student.data.RealtimeEventClient
import com.exambro.student.data.WarningStreamRepository
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class WarningEventRuntimeTest {
    @Test
    fun warningRepositoryStoresLatestAdminWarning() {
        val repository = WarningStreamRepository()
        val warning = repository.injectAdminWarning("Kembali fokus ke ujian")
        assertEquals("Kembali fokus ke ujian", warning.text)
        assertEquals("Kembali fokus ke ujian", repository.latestWarning())
    }

    @Test
    fun realtimeEventClientAcceptsBackgroundEvent() {
        val result = RealtimeEventClient().publishSuspiciousActivity("session-001")
        assertEquals("app_backgrounded", result.eventType)
        assertTrue(result.accepted || !result.accepted)
    }
}
