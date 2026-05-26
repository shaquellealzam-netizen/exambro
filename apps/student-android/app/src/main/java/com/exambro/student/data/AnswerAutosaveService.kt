package com.exambro.student.data

class AnswerAutosaveService {
    fun canAutosave(answer: String): Boolean = answer.isNotBlank()
}
