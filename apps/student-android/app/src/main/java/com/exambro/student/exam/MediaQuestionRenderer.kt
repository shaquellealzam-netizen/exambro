package com.exambro.student.exam

class MediaQuestionRenderer {
    fun renderMode(mediaUrl: String): String = if (mediaUrl.isBlank()) "media-unavailable" else "media-ready"
}
