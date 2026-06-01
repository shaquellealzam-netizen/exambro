package com.exambro.student.data

import com.exambro.student.BuildConfig
import java.io.BufferedReader
import java.net.HttpURLConnection
import java.net.URL
import org.json.JSONObject

private const val FUNCTION_LOAD_SOAL = "/functions/v1/load-soal"
private const val FUNCTION_SUBMIT_JAWABAN = "/functions/v1/submit-jawaban"

data class QuestionOption(
    val key: String,
    val text: String,
)

data class LiveQuestion(
    val id: String,
    val type: String,
    val content: String,
    val points: Int,
    val currentAnswer: String?,
    val options: List<QuestionOption> = emptyList(),
)

data class LoadQuestionsResult(
    val questions: List<LiveQuestion>,
    val total: Int,
)

class LiveExamRepository(private val isLiveConfigured: Boolean) {
    fun source(): String = if (isLiveConfigured) "live" else "mock"

    fun validationMode(): String = if (isLiveConfigured) "live" else "mock"

    fun loadQuestions(examId: String, sessionId: String): Result<LoadQuestionsResult> {
        if (!isLiveConfigured) {
            return Result.success(LoadQuestionsResult(emptyList(), 0))
        }

        return runCatching {
            val endpoint = URL("${BuildConfig.SUPABASE_URL}$FUNCTION_LOAD_SOAL?exam_id=$examId&session_id=$sessionId")
            val connection = (endpoint.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                setRequestProperty("Authorization", "Bearer ${BuildConfig.SUPABASE_ANON_KEY}")
            }

            val statusCode = connection.responseCode
            val body = (if (statusCode in 200..299) connection.inputStream else connection.errorStream)
                .bufferedReader()
                .use(BufferedReader::readText)

            if (statusCode !in 200..299) {
                throw IllegalStateException(extractJsonString(body, "error") ?: "load_questions_failed")
            }

            LoadQuestionsResult(
                questions = parseQuestions(body),
                total = extractJsonInt(body, "total") ?: 0,
            )
        }
    }

    fun submitAnswer(sessionId: String, questionId: String, answer: String, isFinal: Boolean = false): Result<Boolean> {
        if (!isLiveConfigured) return Result.success(true)

        return runCatching {
            val endpoint = URL(BuildConfig.SUPABASE_URL + FUNCTION_SUBMIT_JAWABAN)
            val connection = (endpoint.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("Authorization", "Bearer ${BuildConfig.SUPABASE_ANON_KEY}")
            }

            val payload = "{\"sessionId\":\"$sessionId\",\"questionId\":\"$questionId\",\"answer\":\"${answer.replace("\"", "\\\"")}\",\"isFinal\":$isFinal}"
            connection.outputStream.use { it.write(payload.toByteArray()) }

            val statusCode = connection.responseCode
            val body = (if (statusCode in 200..299) connection.inputStream else connection.errorStream)
                .bufferedReader()
                .use(BufferedReader::readText)

            if (statusCode !in 200..299) {
                throw IllegalStateException(extractJsonString(body, "error") ?: "submit_answer_failed")
            }

            extractJsonBoolean(body, "saved") ?: false
        }
    }

    private fun parseQuestions(json: String): List<LiveQuestion> {
        return runCatching {
            val root = JSONObject(json)
            val questions = root.optJSONArray("questions") ?: return emptyList()

            buildList {
                for (i in 0 until questions.length()) {
                    val q = questions.optJSONObject(i) ?: continue

                    val optionsArray = q.optJSONArray("options")
                    val options = buildList {
                        if (optionsArray != null) {
                            for (j in 0 until optionsArray.length()) {
                                val opt = optionsArray.optJSONObject(j) ?: continue
                                val key = opt.optString("key")
                                if (key.isNotBlank()) {
                                    add(
                                        QuestionOption(
                                            key = key,
                                            text = opt.optString("text"),
                                        ),
                                    )
                                }
                            }
                        }
                    }

                    val id = q.optString("id")
                    if (id.isBlank()) continue

                    add(
                        LiveQuestion(
                            id = id,
                            type = q.optString("type", "mcq"),
                            content = q.optString("content"),
                            points = q.optInt("points", 1),
                            currentAnswer = q.optString("answer").ifBlank {
                                q.optString("currentAnswer")
                            }.ifBlank { null },
                            options = options,
                        ),
                    )
                }
            }
        }.getOrDefault(emptyList())
    }

    private fun extractJsonString(json: String, key: String): String? {
        return runCatching { JSONObject(json).optString(key).ifBlank { null } }.getOrNull()
    }

    private fun extractJsonBoolean(json: String, key: String): Boolean? {
        return runCatching {
            val value = JSONObject(json).opt(key)
            when (value) {
                is Boolean -> value
                is String -> value.toBooleanStrictOrNull()
                else -> null
            }
        }.getOrNull()
    }

    private fun extractJsonInt(json: String, key: String): Int? {
        return runCatching {
            val value = JSONObject(json).opt(key)
            when (value) {
                is Int -> value
                is Number -> value.toInt()
                is String -> value.toIntOrNull()
                else -> null
            }
        }.getOrNull()
    }
}
