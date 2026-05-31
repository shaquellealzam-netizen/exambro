package com.exambro.student.data

import com.exambro.student.BuildConfig
import java.net.HttpURLConnection
import java.net.URL

private const val FUNCTION_EVENT_LOG = "/functions/v1/event-log"

data class EventPublishResult(
    val accepted: Boolean,
    val eventType: String,
)

class RealtimeEventClient {
    fun publish(eventType: String, actorId: String): EventPublishResult {
        if (BuildConfig.SUPABASE_URL.isBlank() || BuildConfig.SUPABASE_ANON_KEY.isBlank()) {
            return EventPublishResult(accepted = true, eventType = eventType)
        }

        return runCatching {
            val endpoint = URL(BuildConfig.SUPABASE_URL + FUNCTION_EVENT_LOG)
            val connection = (endpoint.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("Authorization", "Bearer ${BuildConfig.SUPABASE_ANON_KEY}")
            }

            val payload = "{\"sessionId\":\"$actorId\",\"eventType\":\"$eventType\",\"payload\":{}}"
            connection.outputStream.use { it.write(payload.toByteArray()) }

            EventPublishResult(
                accepted = connection.responseCode in 200..299,
                eventType = eventType,
            )
        }.getOrDefault(EventPublishResult(accepted = false, eventType = eventType))
    }

    fun publishSuspiciousActivity(actorId: String): EventPublishResult {
        return publish(eventType = "app_backgrounded", actorId = actorId)
    }
}
