package com.exambro.student.data

data class ResumePointer(
    val sessionId: String,
    val examId: String,
    val studentId: String,
    val endTimeIso: String,
    val lastQuestionIndex: Int,
) {
    fun encode(): String {
        return "{\"sessionId\":\"${escapeJson(sessionId)}\",\"examId\":\"${escapeJson(examId)}\",\"studentId\":\"${escapeJson(studentId)}\",\"endTimeIso\":\"${escapeJson(endTimeIso)}\",\"lastQuestionIndex\":$lastQuestionIndex}"
    }

    companion object {
        fun decode(encoded: String): ResumePointer? {
            return runCatching {
                fun extractEscaped(name: String): String? {
                    val regex = ("\\\"" + name + "\\\"\\s*:\\s*\\\"((?:\\\\.|[^\\\"])*)\\\"").toRegex()
                    return regex.find(encoded)?.groupValues?.get(1)
                }

                val sessionId = extractEscaped("sessionId")?.let(::unescapeJson) ?: return null
                val examId = extractEscaped("examId")?.let(::unescapeJson) ?: return null
                val studentId = extractEscaped("studentId")?.let(::unescapeJson) ?: return null
                val endTimeIso = extractEscaped("endTimeIso")?.let(::unescapeJson) ?: return null

                val indexRegex = "\\\"lastQuestionIndex\\\"\\s*:\\s*(-?\\d+)".toRegex()
                val indexMatch = indexRegex.find(encoded)?.groupValues?.get(1) ?: return null
                val lastQuestionIndex = indexMatch.toInt()

                ResumePointer(
                    sessionId = sessionId,
                    examId = examId,
                    studentId = studentId,
                    endTimeIso = endTimeIso,
                    lastQuestionIndex = lastQuestionIndex,
                )
            }.getOrNull()
        }

        private fun escapeJson(value: String): String {
            return value
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t")
        }

        private fun unescapeJson(value: String): String {
            val sb = StringBuilder()
            var i = 0
            while (i < value.length) {
                val c = value[i]
                if (c == '\\' && i + 1 < value.length) {
                    when (val n = value[i + 1]) {
                        '\\' -> sb.append('\\')
                        '"' -> sb.append('"')
                        'n' -> sb.append('\n')
                        'r' -> sb.append('\r')
                        't' -> sb.append('\t')
                        else -> sb.append(n)
                    }
                    i += 2
                    continue
                }
                sb.append(c)
                i += 1
            }
            return sb.toString()
        }
    }
}

interface ResumePointerRepository {
    fun load(): ResumePointer?
    fun save(pointer: ResumePointer)
    fun clear()
}

class InMemoryResumePointerRepository : ResumePointerRepository {
    @Volatile
    private var latest: ResumePointer? = null

    override fun load(): ResumePointer? = latest

    override fun save(pointer: ResumePointer) {
        latest = pointer
    }

    override fun clear() {
        latest = null
    }
}
