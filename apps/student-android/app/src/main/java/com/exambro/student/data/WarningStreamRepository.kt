package com.exambro.student.data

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

    fun acknowledgeWarning(): String = "warning_acknowledged"

    fun persistenceSource(): String = "warning_history"
}
