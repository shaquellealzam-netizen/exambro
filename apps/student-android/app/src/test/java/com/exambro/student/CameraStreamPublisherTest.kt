package com.exambro.student

import com.exambro.student.streaming.CameraStreamPublisher
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class CameraStreamPublisherTest {
    @Test
    fun publisherStartsInIdleMode() {
        val publisher = CameraStreamPublisher()
        assertEquals("idle", publisher.state())
    }

    @Test
    fun publisherCanEnterPublishingState() {
        val publisher = CameraStreamPublisher()
        publisher.startPublishing()
        assertTrue(publisher.state() == "publishing")
    }
}
