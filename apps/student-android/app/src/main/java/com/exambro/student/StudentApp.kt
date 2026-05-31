package com.exambro.student

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import com.exambro.student.data.AnswerAutosaveService
import com.exambro.student.data.ExamSession
import com.exambro.student.data.LiveExamRepository
import com.exambro.student.data.InMemoryResumePointerRepository
import com.exambro.student.data.LiveQuestion
import com.exambro.student.data.RealtimeEventClient
import com.exambro.student.data.ResumePointer
import com.exambro.student.data.ResumePointerRepository
import com.exambro.student.data.SupabaseSessionRepository
import com.exambro.student.data.WarningStreamRepository
import com.exambro.student.security.SecureExamController
import com.exambro.student.ui.AppBackgroundWarningScreen
import com.exambro.student.ui.CameraPermissionScreen
import com.exambro.student.ui.ExamShellScreen
import com.exambro.student.ui.LoginScreen
import com.exambro.student.ui.QuestionEssayScreen
import com.exambro.student.ui.QuestionMcqScreen
import com.exambro.student.ui.ResultScreen
import com.exambro.student.ui.TokenEntryScreen
import com.exambro.student.ui.RecoveryScreen
import com.exambro.student.ui.WarningOverlayScreen

sealed class AppRoute {
    data object Login : AppRoute()
    data object TokenEntry : AppRoute()
    data class CameraPermission(val session: ExamSession) : AppRoute()
    data class Exam(val session: ExamSession) : AppRoute()
    data class Warning(val session: ExamSession, val message: String) : AppRoute()
    data class AppBackgrounded(val session: ExamSession) : AppRoute()
    data class Recovery(val pointer: ResumePointer) : AppRoute()
    data class Result(val session: ExamSession) : AppRoute()
}

fun initialRouteFromPointer(pointer: ResumePointer?): AppRoute {
    return pointer?.let { AppRoute.Recovery(it) } ?: AppRoute.Login
}

@Composable
fun ExamBroApp(resumeRepository: ResumePointerRepository = InMemoryResumePointerRepository()) {
    val sessionRepository = remember { SupabaseSessionRepository() }
    val liveExamRepository = remember { LiveExamRepository(isLiveConfigured = sessionRepository.isConfigured()) }
    val warningRepository = remember { WarningStreamRepository() }
    val eventClient = remember { RealtimeEventClient() }
    val secureExamController = remember { SecureExamController() }
    val autosaveService = remember { AnswerAutosaveService() }

    var pendingResumePointer by remember { mutableStateOf(resumeRepository.load()) }
    var route by remember { mutableStateOf(initialRouteFromPointer(pendingResumePointer)) }
    var authError by remember { mutableStateOf<String?>(null) }
    var autosaveStatus by remember { mutableStateOf("idle") }
    var currentQuestionIndex by remember { mutableStateOf(0) }
    val questions = remember { mutableStateListOf<LiveQuestion>() }
    val answers = remember { mutableStateMapOf<String, String>() }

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
                        resumeRepository.save(
                            ResumePointer(
                                sessionId = session.sessionId,
                                examId = session.examId,
                                studentId = studentId,
                                endTimeIso = session.endTime,
                                lastQuestionIndex = 0,
                            ),
                        )
                        route = AppRoute.CameraPermission(session)
                    }.onFailure {
                        val message = it.message ?: "Gagal memulai session"
                        authError = message

                        if (message.contains("supabase_not_configured")) {
                            val pointer = ResumePointer(
                                sessionId = "not-configured",
                                examId = "not-configured",
                                studentId = studentId,
                                endTimeIso = "not-configured",
                                lastQuestionIndex = 0,
                            )
                            pendingResumePointer = pointer
                            resumeRepository.save(pointer)
                            route = AppRoute.Recovery(pointer)
                        }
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
            LaunchedEffect(current.session.sessionId) {
                if (questions.isEmpty()) {
                    val loaded = liveExamRepository.loadQuestions(
                        examId = current.session.examId,
                        sessionId = current.session.sessionId,
                    )
                    loaded.onSuccess {
                        questions.clear()
                        questions.addAll(it.questions)

                        answers.clear()
                        for (q in it.questions) {
                            val hydrated = q.currentAnswer
                            if (!hydrated.isNullOrBlank()) {
                                answers[q.id] = hydrated
                            }
                        }

                        val pointer = pendingResumePointer
                        val isMatchingPointer = pointer != null &&
                            pointer.sessionId == current.session.sessionId &&
                            pointer.examId == current.session.examId

                        if (isMatchingPointer && questions.isNotEmpty()) {
                            val safePointer = pointer ?: return@onSuccess
                            currentQuestionIndex = safePointer.lastQuestionIndex.coerceIn(0, questions.lastIndex)
                            pendingResumePointer = null
                            resumeRepository.clear()
                        } else {
                            currentQuestionIndex = 0
                            if (pointer != null) {
                                pendingResumePointer = null
                                resumeRepository.clear()
                            }
                        }
                    }
                }
            }

            LaunchedEffect(current.session.sessionId, currentQuestionIndex, questions.size) {
                val warning = warningRepository.pollLatestWarning(current.session.sessionId)
                if (warning != null && warning.text.isNotBlank()) {
                    route = AppRoute.Warning(current.session, warning.text)
                }
            }

            val currentQuestion = questions.getOrNull(currentQuestionIndex)

            ExamShellScreen(
                examTitle = current.session.examTitle,
                sourceMode = liveExamRepository.source(),
                autosaveStatus = autosaveStatus,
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
                    currentQuestion?.let { question ->
                        val finalAnswer = answers[question.id].orEmpty()
                        if (finalAnswer.isNotBlank()) {
                            liveExamRepository.submitAnswer(
                                sessionId = current.session.sessionId,
                                questionId = question.id,
                                answer = finalAnswer,
                                isFinal = true,
                            )
                        }
                    }
                    secureExamController.disableSecureMode()
                    resumeRepository.clear()
                    pendingResumePointer = null
                    route = AppRoute.Result(current.session)
                },
                questionContent = {
                    when {
                        currentQuestion == null -> {
                            androidx.compose.material3.Text("Belum ada soal live yang dimuat")
                        }

                        currentQuestion.type == "essay" -> {
                            QuestionEssayScreen(
                                question = currentQuestion,
                                onSaveDraft = { draft ->
                                    answers[currentQuestion.id] = draft
                                    autosaveStatus = if (
                                        autosaveService.autosave(
                                            repository = liveExamRepository,
                                            sessionId = current.session.sessionId,
                                            questionId = currentQuestion.id,
                                            answer = draft,
                                        ).getOrDefault(false)
                                    ) {
                                        "saved"
                                    } else {
                                        "failed"
                                    }

                                    val nextIndex = if (currentQuestionIndex < questions.lastIndex) {
                                        currentQuestionIndex + 1
                                    } else {
                                        currentQuestionIndex
                                    }
                                    currentQuestionIndex = nextIndex
                                    resumeRepository.save(
                                        ResumePointer(
                                            sessionId = current.session.sessionId,
                                            examId = current.session.examId,
                                            studentId = "unknown",
                                            endTimeIso = current.session.endTime,
                                            lastQuestionIndex = nextIndex,
                                        ),
                                    )
                                },
                            )
                        }

                        else -> {
                            QuestionMcqScreen(
                                question = currentQuestion,
                                onSelectAnswer = { selected ->
                                    answers[currentQuestion.id] = selected
                                    autosaveStatus = if (
                                        autosaveService.autosave(
                                            repository = liveExamRepository,
                                            sessionId = current.session.sessionId,
                                            questionId = currentQuestion.id,
                                            answer = selected,
                                        ).getOrDefault(false)
                                    ) {
                                        "saved"
                                    } else {
                                        "failed"
                                    }

                                    val nextIndex = if (currentQuestionIndex < questions.lastIndex) {
                                        currentQuestionIndex + 1
                                    } else {
                                        currentQuestionIndex
                                    }
                                    currentQuestionIndex = nextIndex
                                    resumeRepository.save(
                                        ResumePointer(
                                            sessionId = current.session.sessionId,
                                            examId = current.session.examId,
                                            studentId = "unknown",
                                            endTimeIso = current.session.endTime,
                                            lastQuestionIndex = nextIndex,
                                        ),
                                    )
                                },
                            )
                        }
                    }
                },
            )
        }

        is AppRoute.Recovery -> {
            RecoveryScreen(
                headline = "Pemulihan Ujian",
                detail = "Konfigurasi live belum siap. Anda bisa melanjutkan lewat token entry atau mulai ulang dari login.",
                primaryLabel = "Lanjut ke token",
                onPrimary = {
                    authError = null
                    route = AppRoute.TokenEntry
                },
                secondaryLabel = "Mulai ulang",
                onSecondary = {
                    authError = null
                    resumeRepository.clear()
                    pendingResumePointer = null
                    questions.clear()
                    answers.clear()
                    autosaveStatus = "idle"
                    currentQuestionIndex = 0
                    route = AppRoute.Login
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
                onBackToLogin = {
                    resumeRepository.clear()
                    pendingResumePointer = null
                    questions.clear()
                    answers.clear()
                    autosaveStatus = "idle"
                    currentQuestionIndex = 0
                    route = AppRoute.Login
                },
            )
        }
    }
}

class StudentApp
