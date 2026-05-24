package com.exambro.student

import org.junit.Assert.assertEquals
import org.junit.Test

class SessionStateTest {
    @Test
    fun defaultRoute_afterLogin_isTokenEntry() {
        assertEquals("token-entry", SessionState.defaultRoute())
    }
}
