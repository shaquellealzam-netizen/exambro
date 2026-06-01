package com.exambro.student

import com.exambro.student.data.ResumePointer
import org.junit.Assert.assertTrue
import org.junit.Test

class ResumeHydrationFlowTest {
    @Test
    fun initialRoute_whenPointerExists_isRecovery() {
        val route = initialRouteFromPointer(
            ResumePointer("sess", "exam", "student", "2026-06-01T00:00:00Z", 2),
        )
        assertTrue(route is AppRoute.Recovery)
    }

    @Test
    fun initialRoute_whenPointerMissing_isLogin() {
        val route = initialRouteFromPointer(null)
        assertTrue(route is AppRoute.Login)
    }
}
