package com.exambro.student.data

class WarningStreamRepository {
    fun latestWarning(): String = "Peringatan"

    fun consumeWarning(payload: String): String {
        return if (payload.isBlank()) "warning_empty" else "warning_received"
    }

    fun acknowledgeWarning(): String = "warning_acknowledged"

    fun persistenceSource(): String = "warning_history"
}
