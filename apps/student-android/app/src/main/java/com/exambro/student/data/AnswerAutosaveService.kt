package com.exambro.student.data

class AnswerAutosaveService {
    fun canAutosave(answer: String): Boolean = answer.isNotBlank()

    fun autosave(
        repository: LiveExamRepository,
        sessionId: String,
        questionId: String,
        answer: String,
    ): Result<Boolean> {
        if (!canAutosave(answer)) {
            return Result.failure(IllegalArgumentException("answer_blank"))
        }
        return repository.submitAnswer(
            sessionId = sessionId,
            questionId = questionId,
            answer = answer,
            isFinal = false,
        )
    }
}
