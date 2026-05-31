package com.exambro.student.data

enum class ResumeDecision {
    ResumeExam,
    GoToResult,
    RestartFlow,
}

class SessionResumeValidator {
    fun decide(status: String, ended: Boolean): ResumeDecision {
        if (status == "submitted") return ResumeDecision.GoToResult
        if (ended) return ResumeDecision.RestartFlow
        if (status == "active") return ResumeDecision.ResumeExam
        return ResumeDecision.RestartFlow
    }
}
