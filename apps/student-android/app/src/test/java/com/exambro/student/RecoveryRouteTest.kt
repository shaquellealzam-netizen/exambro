package com.exambro.student

import com.exambro.student.data.ResumePointer
import org.junit.Assert.assertTrue
import org.junit.Test

class RecoveryRouteTest {
    @Test
    fun recoveryRoute_canBeConstructed() {
        val pointer = ResumePointer("sess", "exam", "student", "2026-06-01T00:00:00Z", 0)
        val route: AppRoute = AppRoute.Recovery(pointer)
        assertTrue(route is AppRoute.Recovery)
    }
}
