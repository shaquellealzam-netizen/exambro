package com.exambro.student

import com.exambro.student.data.InMemoryResumePointerRepository
import com.exambro.student.data.ResumePointer
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class ResumePointerRepositoryTest {
    @Test
    fun saveThenLoad_returnsPointer() {
        val repo = InMemoryResumePointerRepository()
        val pointer = ResumePointer("sess", "exam", "student", "2026-06-01T00:00:00Z", 3)
        repo.save(pointer)
        assertEquals(pointer.sessionId, repo.load()?.sessionId)
    }

    @Test
    fun clear_removesPointer() {
        val repo = InMemoryResumePointerRepository()
        repo.save(ResumePointer("sess", "exam", "student", "2026-06-01T00:00:00Z", 3))
        repo.clear()
        assertNull(repo.load())
    }
}
