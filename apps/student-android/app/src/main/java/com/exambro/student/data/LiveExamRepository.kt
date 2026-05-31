package com.exambro.student.data

import com.exambro.student.BuildConfig
import java.io.BufferedReader
import java.net.HttpURLConnection
import java.net.URL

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
        val questionsArray = Regex("\"questions\"\\s*:\\s*\\[(.*)]\\s*,\\s*\"total\"", RegexOption.DOT_MATCHES_ALL)
            .find(json)
            ?.groupValues
            ?.getOrNull(1)
            ?: return emptyList()

        return questionsArray
            .split(Regex("\\},\\s*\\{"))
            .map { raw ->
                val normalized = raw.trim().trimStart('{').trimEnd('}')
                val objectJson = "{$normalized}"
                LiveQuestion(
                    id = extractJsonString(objectJson, "id") ?: "",
                    type = extractJsonString(objectJson, "type") ?: "mcq",
                    content = extractJsonString(objectJson, "content") ?: "",
                    points = extractJsonInt(objectJson, "points") ?: 1,
                    currentAnswer = extractJsonString(objectJson, "answer")
                        ?: extractJsonString(objectJson, "currentAnswer"),
                    options = parseOptions(objectJson),
                )
            }
            .filter { it.id.isNotBlank() }
    }

    private fun parseOptions(json: String): List<QuestionOption> {
        val optionsBlock = Regex("\"options\"\\s*:\\s*\\[(.*?)]", RegexOption.DOT_MATCHES_ALL)
            .find(json)
            ?.groupValues
            ?.getOrNull(1)
            ?: return emptyList()

        return optionsBlock
            .split(Regex("\\},\\s*\\{"))
            .map { raw ->
                val normalized = raw.trim().trimStart('{').trimEnd('}')
                val objectJson = "{$normalized}"
                QuestionOption(
                    key = extractJsonString(objectJson, "key") ?: "",
                    text = extractJsonString(objectJson, "text") ?: "",
                )
            }
            .filter { it.key.isNotBlank() }
    }

    private fun extractJsonString(json: String, key: String): String? {
        val regex = Regex("\"$key\"\\s*:\\s*\"([^\"]*)\"")
        return regex.find(json)?.groupValues?.getOrNull(1)
    }

    private fun extractJsonBoolean(json: String, key: String): Boolean? {
        val regex = Regex("\"$key\"\\s*:\\s*(true|false)")
        return regex.find(json)?.groupValues?.getOrNull(1)?.toBooleanStrictOrNull()
    }

    private fun extractJsonInt(json: String, key: String): Int? {
        val regex = Regex("\"$key\"\\s*:\\s*(\\d+)")
        return regex.find(json)?.groupValues?.getOrNull(1)?.toIntOrNull()
    }
}
