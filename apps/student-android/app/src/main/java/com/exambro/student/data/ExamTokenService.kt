package com.exambro.student.data

class ExamTokenService {
    fun validate(token: String): Boolean = token == "EXAM123"
}
