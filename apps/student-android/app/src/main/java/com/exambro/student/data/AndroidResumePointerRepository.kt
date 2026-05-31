package com.exambro.student.data

import android.content.Context

class AndroidResumePointerRepository(context: Context) : ResumePointerRepository {
    private val prefs = context.getSharedPreferences("resume-pointer", Context.MODE_PRIVATE)

    override fun load(): ResumePointer? {
        val encoded = prefs.getString("pointer", null) ?: return null
        return ResumePointer.decode(encoded)
    }

    override fun save(pointer: ResumePointer) {
        prefs.edit().putString("pointer", pointer.encode()).apply()
    }

    override fun clear() {
        prefs.edit().remove("pointer").apply()
    }
}
