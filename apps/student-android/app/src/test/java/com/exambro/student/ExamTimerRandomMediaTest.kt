package com.exambro.student

import com.exambro.student.exam.ExamTimer
import com.exambro.student.exam.MediaQuestionRenderer
import com.exambro.student.exam.QuestionRandomizer
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ExamTimerRandomMediaTest {
    @Test
    fun timerDecrementsByOneSecond() {
        val timer = ExamTimer(initialSeconds = 120)
        timer.tick()
        assertEquals(119, timer.remainingSeconds())
    }

    @Test
    fun questionRandomizerKeepsAllItems() {
        val randomizer = QuestionRandomizer()
        val input = listOf("q1", "q2", "q3")
        val output = randomizer.shuffle(input)
        assertEquals(input.size, output.size)
        assertTrue(output.containsAll(input))
    }

    @Test
    fun mediaRendererFallbacksWhenUrlMissing() {
        val renderer = MediaQuestionRenderer()
        assertEquals("media-unavailable", renderer.renderMode(""))
    }
}
