package com.exambro.student.data

class RealtimeEventClient {
    fun publish(eventType: String, actorId: String): Map<String, String> {
        return mapOf(
            "type" to eventType,
            "actorId" to actorId,
            "persisted" to "true",
            "table" to "realtime_events",
        )
    }
}
