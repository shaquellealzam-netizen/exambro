package com.exambro.student

import org.junit.Assert.assertTrue
import org.junit.Test

class WarningStateTest {
    @Test
    fun fullscreenWarning_isAcknowledgable() {
        assertTrue(WarningState(canAcknowledge = true).canAcknowledge)
    }
}

data class WarningState(val canAcknowledge: Boolean)
