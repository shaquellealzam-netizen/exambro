package com.exambro.student

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import com.exambro.student.data.ExamSession
import com.exambro.student.data.LiveExamRepository
import com.exambro.student.data.SupabaseSessionRepository
import com.exambro.student.ui.CameraPermissionScreen
import com.exambro.student.ui.ExamShellScreen
import com.exambro.student.ui.LoginScreen
import com.exambro.student.ui.ResultScreen
import com.exambro.student.ui.TokenEntryScreen

sealed class AppRoute {
    data object Login : AppRoute()
    data object TokenEntry : AppRoute()
    data class CameraPermission(val session: ExamSession) : AppRoute()
    data class Exam(val session: ExamSession) : AppRoute()
    data class Result(val session: ExamSession) : AppRoute()
}

@Composable
fun ExamBroApp() {
    val sessionRepository = remember { SupabaseSessionRepository() }
    val liveExamRepository = remember { LiveExamRepository(isLiveConfigured = sessionRepository.isConfigured()) }

    var route by remember { mutableStateOf<AppRoute>(AppRoute.Login) }
    var authError by remember { mutableStateOf<String?>(null) }

    when (val current = route) {
        AppRoute.Login -> {
            LoginScreen(
                authMode = sessionRepository.authMode(),
                onLogin = { _, _ -> route = AppRoute.TokenEntry },
            )
        }

        AppRoute.TokenEntry -> {
            TokenEntryScreen(
                authMode = sessionRepository.authMode(),
                errorMessage = authError,
                onTokenSubmit = { token, studentId ->
                    val result = sessionRepository.startSession(token, studentId)
                    result.onSuccess { session ->
                        authError = null
                        route = AppRoute.CameraPermission(session)
                    }.onFailure {
                        authError = it.message ?: "Gagal memulai session"
                    }
                },
            )
        }

        is AppRoute.CameraPermission -> {
            CameraPermissionScreen(
                onContinue = { route = AppRoute.Exam(current.session) },
            )
        }

        is AppRoute.Exam -> {
            ExamShellScreen(
                examTitle = current.session.examTitle,
                sourceMode = liveExamRepository.source(),
                onSubmit = { route = AppRoute.Result(current.session) },
            )
        }

        is AppRoute.Result -> {
            ResultScreen(
                examTitle = current.session.examTitle,
                onBackToLogin = { route = AppRoute.Login },
            )
        }
    }
}

class StudentApp
