package com.exambro.student.streaming

class CameraStreamPublisher {
    private var currentState: String = "idle"

    fun startPublishing() {
        currentState = "publishing"
    }

    fun stopPublishing() {
        currentState = "idle"
    }

    fun state(): String = currentState

    fun roomId(examId: String): String = "room-$examId"

    fun tokenMode(): String = "livekit-live"
}
