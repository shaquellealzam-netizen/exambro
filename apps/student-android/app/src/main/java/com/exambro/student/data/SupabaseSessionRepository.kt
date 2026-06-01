package com.exambro.student.data

import com.exambro.student.BuildConfig
import java.io.BufferedReader
import java.net.HttpURLConnection
import java.net.URL

private const val FUNCTION_AUTH_SESSION = "/functions/v1/auth-session"
private const val FUNCTION_SESSION_POLICY = "/functions/v1/session-policy"

data class ExamSession(
    val sessionId: String,
    val examId: String,
    val examTitle: String,
    val cameraRequired: Boolean,
    val endTime: String,
)

class SupabaseSessionRepository {
    fun isLoggedIn(): Boolean = false

    fun isConfigured(): Boolean =
        BuildConfig.SUPABASE_URL.isNotBlank() && BuildConfig.SUPABASE_ANON_KEY.isNotBlank()

    fun authMode(): String = if (isConfigured()) "live" else "mock"

    fun startSession(token: String, studentId: String): Result<ExamSession> {
        if (!isConfigured()) {
            return Result.failure(IllegalStateException("supabase_not_configured"))
        }

        return runCatching {
            val endpoint = URL(BuildConfig.SUPABASE_URL + FUNCTION_AUTH_SESSION)
            val connection = (endpoint.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("Authorization", "Bearer ${BuildConfig.SUPABASE_ANON_KEY}")
            }

            val payload = "{\"token\":\"$token\",\"studentId\":\"$studentId\"}"
            connection.outputStream.use { it.write(payload.toByteArray()) }

            val statusCode = connection.responseCode
            val source = if (statusCode in 200..299) connection.inputStream else connection.errorStream
            val body = source?.bufferedReader()?.use(BufferedReader::readText).orEmpty()

            if (statusCode !in 200..299) {
                throw IllegalStateException(extractJsonString(body, "error") ?: "auth_session_failed")
            }

            ExamSession(
                sessionId = extractJsonString(body, "sessionId") ?: "",
                examId = extractJsonString(body, "examId") ?: "",
                examTitle = extractJsonString(body, "examTitle") ?: "",
                cameraRequired = extractJsonBoolean(body, "cameraRequired") ?: false,
                endTime = extractJsonString(body, "endTime") ?: "",
            )
        }
    }

    data class SessionPolicyResult(
        val valid: Boolean,
        val status: String,
        val reason: String?,
    )

    fun fetchSessionPolicy(sessionId: String): Result<SessionPolicyResult> {
        if (!isConfigured()) {
            return Result.failure(IllegalStateException("supabase_not_configured"))
        }

        return runCatching {
            val endpoint = URL(BuildConfig.SUPABASE_URL + FUNCTION_SESSION_POLICY)
            val connection = (endpoint.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                setRequestProperty("Authorization", "Bearer ${BuildConfig.SUPABASE_ANON_KEY}")
                setRequestProperty("x-session-id", sessionId)
            }

            val statusCode = connection.responseCode
            val source = if (statusCode in 200..299) connection.inputStream else connection.errorStream
            val body = source?.bufferedReader()?.use(BufferedReader::readText).orEmpty()

            if (statusCode !in 200..299) {
                throw IllegalStateException(extractJsonString(body, "error") ?: "session_policy_failed")
            }

            val valid = extractJsonBoolean(body, "valid")
                ?: throw IllegalStateException("session_policy_invalid_payload_missing_valid")
            val status = extractJsonString(body, "status")
                ?: if (valid) {
                    throw IllegalStateException("session_policy_invalid_payload_missing_status")
                } else {
                    "unknown"
                }

            SessionPolicyResult(
                valid = valid,
                status = status,
                reason = extractJsonString(body, "reason"),
            )
        }
    }

    private fun extractJsonString(json: String, key: String): String? {
        val regex = Regex("\"$key\"\\s*:\\s*\"([^\"]*)\"")
        return regex.find(json)?.groupValues?.getOrNull(1)
    }

    private fun extractJsonBoolean(json: String, key: String): Boolean? {
        val regex = Regex("\"$key\"\\s*:\\s*(true|false)")
        return regex.find(json)?.groupValues?.getOrNull(1)?.toBooleanStrictOrNull()
    }
}
