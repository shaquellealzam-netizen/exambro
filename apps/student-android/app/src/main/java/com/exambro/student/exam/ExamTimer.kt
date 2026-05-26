package com.exambro.student.exam

class ExamTimer(initialSeconds: Int) {
    private var remaining = initialSeconds

    fun tick() {
        if (remaining > 0) remaining -= 1
    }

    fun remainingSeconds(): Int = remaining
}
