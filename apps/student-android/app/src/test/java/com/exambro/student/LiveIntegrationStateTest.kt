package com.exambro.student

import com.exambro.student.data.ExamTokenService
import org.junit.Assert.assertFalse
import org.junit.Test

class LiveIntegrationStateTest {
    @Test
    fun invalidToken_returnsFalse() {
        assertFalse(ExamTokenService().validate("INVALID"))
    }
}
