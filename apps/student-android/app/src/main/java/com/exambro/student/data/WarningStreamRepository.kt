package com.exambro.student.data

import com.exambro.student.BuildConfig
import java.io.BufferedReader
import java.net.HttpURLConnection
import java.net.URL

private const val FUNCTION_WARNING_POLL = "/functions/v1/warning-poll"

data class WarningMessage(
    val text: String,
    val source: String,
)

class WarningStreamRepository {
    private var latest: WarningMessage = WarningMessage(
        text = "Peringatan",
        source = "warning_history",
    )

    fun latestWarning(): String = latest.text

    fun latestWarningMessage(): WarningMessage = latest

    fun consumeWarning(payload: String): String {
        if (payload.isBlank()) return "warning_empty"
        latest = WarningMessage(text = payload, source = persistenceSource())
        return "warning_received"
    }

    fun injectAdminWarning(message: String): WarningMessage {
        latest = WarningMessage(text = message, source = persistenceSource())
        return latest
    }

    fun pollLatestWarning(sessionId: String): WarningMessage? {
        if (BuildConfig.SUPABASE_URL.isBlank() || BuildConfig.SUPABASE_ANON_KEY.isBlank()) return null

        return runCatching {
            val endpoint = URL("${BuildConfig.SUPABASE_URL}$FUNCTION_WARNING_POLL?session_id=$sessionId")
            val connection = (endpoint.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                setRequestProperty("Authorization", "Bearer ${BuildConfig.SUPABASE_ANON_KEY}")
            }

            val statusCode = connection.responseCode
            if (statusCode !in 200..299) return null

            val body = connection.inputStream.bufferedReader().use(BufferedReader::readText)
            val message = Regex("\"message\"\\s*:\\s*\"([^\"]*)\"")
                .find(body)
                ?.groupValues
                ?.getOrNull(1)

            if (message.isNullOrBlank()) {
                null
            } else {
                latest = WarningMessage(text = message, source = persistenceSource())
                latest
            }
        }.getOrNull()
    }

    fun acknowledgeWarning(): String = "warning_acknowledged"

    fun persistenceSource(): String = "warning_history"
}
