package com.exambro.student

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import com.exambro.student.data.ExamSession
import com.exambro.student.data.LiveExamRepository
import com.exambro.student.data.RealtimeEventClient
import com.exambro.student.data.SupabaseSessionRepository
import com.exambro.student.data.WarningStreamRepository
import com.exambro.student.security.SecureExamController
import com.exambro.student.ui.AppBackgroundWarningScreen
import com.exambro.student.ui.CameraPermissionScreen
import com.exambro.student.ui.ExamShellScreen
import com.exambro.student.ui.LoginScreen
import com.exambro.student.ui.ResultScreen
import com.exambro.student.ui.TokenEntryScreen
import com.exambro.student.ui.WarningOverlayScreen

sealed class AppRoute {
    data object Login : AppRoute()
    data object TokenEntry : AppRoute()
    data class CameraPermission(val session: ExamSession) : AppRoute()
    data class Exam(val session: ExamSession) : AppRoute()
    data class Warning(val session: ExamSession, val message: String) : AppRoute()
    data class AppBackgrounded(val session: ExamSession) : AppRoute()
    data class Result(val session: ExamSession) : AppRoute()
}

@Composable
fun ExamBroApp() {
    val sessionRepository = remember { SupabaseSessionRepository() }
    val liveExamRepository = remember { LiveExamRepository(isLiveConfigured = sessionRepository.isConfigured()) }
    val warningRepository = remember { WarningStreamRepository() }
    val eventClient = remember { RealtimeEventClient() }
    val secureExamController = remember { SecureExamController() }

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
                onContinue = {
                    secureExamController.enableSecureMode()
                    route = AppRoute.Exam(current.session)
                },
            )
        }

        is AppRoute.Exam -> {
            ExamShellScreen(
                examTitle = current.session.examTitle,
                sourceMode = liveExamRepository.source(),
                onSimulateWarning = {
                    val warning = warningRepository.injectAdminWarning("Kembali fokus ke ujian")
                    route = AppRoute.Warning(current.session, warning.text)
                },
                onSimulateBackground = {
                    val eventType = secureExamController.onAppBackgrounded()
                    eventClient.publishSuspiciousActivity(actorId = current.session.sessionId)
                    if (eventType == "app_backgrounded") {
                        route = AppRoute.AppBackgrounded(current.session)
                    }
                },
                onSubmit = {
                    secureExamController.disableSecureMode()
                    route = AppRoute.Result(current.session)
                },
            )
        }

        is AppRoute.Warning -> {
            WarningOverlayScreen(
                warningMessage = current.message,
                onAcknowledge = {
                    warningRepository.acknowledgeWarning()
                    route = AppRoute.Exam(current.session)
                },
            )
        }

        is AppRoute.AppBackgrounded -> {
            AppBackgroundWarningScreen(
                onReturnToExam = {
                    route = AppRoute.Exam(current.session)
                },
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
