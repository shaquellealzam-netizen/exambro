package com.exambro.student.data

data class ResumePointer(
    val sessionId: String,
    val examId: String,
    val studentId: String,
    val endTimeIso: String,
    val lastQuestionIndex: Int,
) {
    fun encode(): String {
        return "{\"sessionId\":\"$sessionId\",\"examId\":\"$examId\",\"studentId\":\"$studentId\",\"endTimeIso\":\"$endTimeIso\",\"lastQuestionIndex\":$lastQuestionIndex}"
    }

    companion object {
        fun decode(encoded: String): ResumePointer? {
            return runCatching {
                fun extract(name: String): String? {
                    val regex = "\\\"$name\\\"\\s*:\\s*\\\"([^\\\"]*)\\\"".toRegex()
                    return regex.find(encoded)?.groupValues?.get(1)
                }

                val sessionId = extract("sessionId") ?: return null
                val examId = extract("examId") ?: return null
                val studentId = extract("studentId") ?: return null
                val endTimeIso = extract("endTimeIso") ?: return null
                val indexRegex = "\\\"lastQuestionIndex\\\"\\s*:\\s*(\\d+)".toRegex()
                val lastQuestionIndex = indexRegex.find(encoded)?.groupValues?.get(1)?.toInt() ?: 0

                ResumePointer(
                    sessionId = sessionId,
                    examId = examId,
                    studentId = studentId,
                    endTimeIso = endTimeIso,
                    lastQuestionIndex = lastQuestionIndex,
                )
            }.getOrNull()
        }
    }
}
