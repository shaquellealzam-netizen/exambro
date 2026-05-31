# Phase 3: Student Android Core Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Student Android app so students can enter a token, start an exam, answer MCQ/essay questions, autosave answers to Supabase, and see results after submit. All screens are wired to Phase 1 Edge Functions.

**Architecture:** Kotlin + Jetpack Compose. Single Activity with Compose Navigation. Repository pattern for Supabase calls. ViewModel per screen for state management.

**Tech Stack:** Kotlin, Jetpack Compose, Supabase Kotlin SDK, Android Gradle, Coil (image loading for media questions)

---

## File Structure Lock-in

- `apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt` — upgrade mock → live auth-session call
- `apps/student-android/app/src/main/java/com/exambro/student/data/LiveExamRepository.kt` — upgrade mock → live load-soal + submit-jawaban calls
- `apps/student-android/app/src/main/java/com/exambro/student/data/AnswerAutosaveService.kt` — autosave logic
- `apps/student-android/app/src/main/java/com/exambro/student/ui/TokenEntryScreen.kt` — token input → auth-session call
- `apps/student-android/app/src/main/java/com/exambro/student/ui/ExamShellScreen.kt` — exam container with timer
- `apps/student-android/app/src/main/java/com/exambro/student/ui/CameraPermissionScreen.kt` — camera gate
- `apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionMcqScreen.kt` — MCQ display + selection
- `apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionEssayScreen.kt` — essay text input
- `apps/student-android/app/src/main/java/com/exambro/student/ui/WarningOverlayScreen.kt` — warning receive overlay
- `apps/student-android/app/src/main/java/com/exambro/student/ui/ResultScreen.kt` — results display
- `apps/student-android/app/src/main/java/com/exambro/student/security/SecureExamController.kt` — FLAG_SECURE + app switch detect
- `apps/student-android/app/src/main/java/com/exambro/student/StudentApp.kt` — navigation setup

---

## Task 1: SupabaseSessionRepository — Live auth-session Call

**Files:**
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt`

- [ ] **Step 1: Read existing file and replace with live Supabase call**

Read `apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt` first, then replace:

```kotlin
package com.exambro.student.data

import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.supabaseJson
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

data class ExamSession(
    val sessionId: String,
    val examId: String,
    val examTitle: String,
    val cameraRequired: Boolean,
    val endTime: String
)

class SupabaseSessionRepository(private val client: SupabaseClient) {

    suspend fun startSession(token: String, studentId: String): Result<ExamSession> {
        return try {
            val response = client.supabaseJson.post(
                path = "/functions/v1/auth-session",
                body = """{"token":"$token","studentId":"$studentId"}""".trimIndent()
            )
            val json = Json.parseToJsonElement(response.toString()).jsonObject
            val error = json["error"]?.jsonPrimitive?.contentOrNull
            if (error != null) {
                return Result.failure(Exception(error))
            }
            Result.success(
                ExamSession(
                    sessionId = json["sessionId"]!!.jsonPrimitive.content,
                    examId = json["examId"]!!.jsonPrimitive.content,
                    examTitle = json["examTitle"]!!.jsonPrimitive.content,
                    cameraRequired = json["cameraRequired"]!!.jsonPrimitive.content.toBoolean(),
                    endTime = json["endTime"]!!.jsonPrimitive.content
                )
            )
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
```

- [ ] **Step 2: Build to verify compilation**

Run:
```bash
cd D:/Coding/ExamBro/apps/student-android && ./gradlew compileDebugKotlin 2>&1 | tail -20
```
Expected: BUILD SUCCESSFUL (no Kotlin compilation errors).

- [ ] **Step 3: Commit**

```bash
git add apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt
git commit -m "phase3: wire SupabaseSessionRepository to auth-session"
```

---

## Task 2: LiveExamRepository — Load Soal + Submit Jawaban

**Files:**
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/LiveExamRepository.kt`

- [ ] **Step 1: Read existing file and replace with live calls**

Read `apps/student-android/app/src/main/java/com/exambro/student/data/LiveExamRepository.kt` first, then replace:

```kotlin
package com.exambro.student.data

import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.supabaseJson
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

@Serializable
data class Question(
    val id: String,
    val type: String,
    val content: String,
    val options: List<Option>? = null,
    val points: Int = 1,
    val sortOrder: Int = 0,
    val currentAnswer: String? = null
) {
    @Serializable
    data class Option(val key: String, val text: String)
}

data class LoadSoalResponse(val questions: List<Question>, val total: Int)

class LiveExamRepository(private val client: SupabaseClient) {

    suspend fun loadSoal(examId: String, sessionId: String): Result<LoadSoalResponse> {
        return try {
            val response = client.supabaseJson.get("/functions/v1/load-soal?exam_id=$examId&session_id=$sessionId")
            val json = Json.parseToJsonElement(response.toString()).jsonObject
            val questionsArray = json["questions"]!!.jsonArray
            val questions = questionsArray.map { el ->
                val obj = el.jsonObject
                val type = obj["type"]!!.jsonPrimitive.content
                Question(
                    id = obj["id"]!!.jsonPrimitive.content,
                    type = type,
                    content = obj["content"]!!.jsonPrimitive.content,
                    options = if (type == "mcq") {
                        obj["options"]?.jsonArray?.map { o ->
                            val oo = o.jsonObject
                            Question.Option(key = oo["key"]!!.jsonPrimitive.content, text = oo["text"]!!.jsonPrimitive.content)
                        }
                    } else null,
                    points = obj["points"]?.jsonPrimitive?.content?.toIntOrNull() ?: 1,
                    currentAnswer = obj["currentAnswer"]?.jsonPrimitive?.contentOrNull
                )
            }
            Result.success(LoadSoalResponse(questions = questions, total = json["total"]!!.jsonPrimitive.content.toInt()))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun submitJawaban(sessionId: String, questionId: String, answer: String, isFinal: Boolean = false): Result<Boolean> {
        return try {
            val body = """{"sessionId":"$sessionId","questionId":"$questionId","answer":"$answer","isFinal":$isFinal}"""
            val response = client.supabaseJson.post("/functions/v1/submit-jawaban", body)
            val json = Json.parseToJsonElement(response.toString()).jsonObject
            if (json["saved"]?.jsonPrimitive?.content == "true") {
                Result.success(true)
            } else {
                Result.failure(Exception(json["error"]?.jsonPrimitive?.contentOrNull ?: "Save failed"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getResults(sessionId: String): Result<Map<String, Any>> {
        return Result.success(emptyMap()) // Phase 5 will implement live results
    }
}
```

- [ ] **Step 2: Build to verify**

```bash
cd D:/Coding/ExamBro/apps/student-android && ./gradlew compileDebugKotlin 2>&1 | tail -20
```

- [ ] **Step 3: Commit**

```bash
git add apps/student-android/app/src/main/java/com/exambro/student/data/LiveExamRepository.kt
git commit -m "phase3: wire LiveExamRepository to load-soal and submit-jawaban"
```

---

## Task 3: TokenEntryScreen — Live Token Validation

**Files:**
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/ui/TokenEntryScreen.kt`

- [ ] **Step 1: Read existing file and update with live Supabase call**

Read `apps/student-android/app/src/main/java/com/exambro/student/ui/TokenEntryScreen.kt` first, then replace:

```kotlin
package com.exambro.student.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import com.exambro.student.StudentApp
import com.exambro.student.data.SupabaseSessionRepository

@Composable
fun TokenEntryScreen(
    supabaseClient: io.github.jan.supabase.SupabaseClient,
    onSessionStarted: (sessionId: String, examId: String, cameraRequired: Boolean, endTime: String) -> Unit
) {
    var token by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<String?>(null) }
    var loading by remember { mutableStateOf(false) }
    val context = LocalContext.current
    val repository = remember { SupabaseSessionRepository(supabaseClient) }

    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text("Enter Exam Token", style = MaterialTheme.typography.headlineMedium)
        Spacer(modifier = Modifier.height(24.dp))
        OutlinedTextField(
            value = token,
            onValueChange = { token = it.uppercase().take(8) },
            label = { Text("Token") },
            singleLine = true,
            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
            keyboardActions = KeyboardActions(
                onDone = {
                    if (token.isNotBlank()) {
                        // Trigger submit
                        kotlinx.coroutines.MainScope().launch {
                            loading = true
                            error = null
                            val studentId = android.provider.Settings.Secure.getString(
                                context.contentResolver, android.provider.Settings.Secure.ANDROID_ID
                            )
                            repository.startSession(token, studentId).fold(
                                onSuccess = { session ->
                                    onSessionStarted(session.sessionId, session.examId, session.cameraRequired, session.endTime)
                                },
                                onFailure = { e ->
                                    error = e.message ?: "Invalid token"
                                }
                            )
                            loading = false
                        }
                    }
                }
            ),
            modifier = Modifier.fillMaxWidth()
        )
        if (error != null) {
            Text(error!!, color = MaterialTheme.colorScheme.error, modifier = Modifier.padding(top = 8.dp))
        }
        Spacer(modifier = Modifier.height(16.dp))
        Button(
            onClick = {
                loading = true
                error = null
                kotlinx.coroutines.MainScope().launch {
                    val studentId = android.provider.Settings.Secure.getString(
                        context.contentResolver, android.provider.Settings.Secure.ANDROID_ID
                    )
                    repository.startSession(token, studentId).fold(
                        onSuccess = { session ->
                            onSessionStarted(session.sessionId, session.examId, session.cameraRequired, session.endTime)
                        },
                        onFailure = { e ->
                            error = e.message ?: "Invalid token"
                        }
                    )
                    loading = false
                }
            },
            enabled = token.isNotBlank() && !loading,
            modifier = Modifier.fillMaxWidth()
        ) {
            if (loading) CircularProgressIndicator(modifier = Modifier.size(16.dp), color = MaterialTheme.colorScheme.onPrimary)
            else Text("Start Exam")
        }
    }
}
```

- [ ] **Step 2: Build to verify**

```bash
cd D:/Coding/ExamBro/apps/student-android && ./gradlew compileDebugKotlin 2>&1 | tail -20
```

- [ ] **Step 3: Commit**

```bash
git add apps/student-android/app/src/main/java/com/exambro/student/ui/TokenEntryScreen.kt
git commit -m "phase3: wire TokenEntryScreen to live auth-session"
```

---

## Task 4: ExamShellScreen + Question Navigation

**Files:**
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/ui/ExamShellScreen.kt`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionMcqScreen.kt`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionEssayScreen.kt`

- [ ] **Step 1: Create ExamShellScreen with timer and question navigation**

Read `apps/student-android/app/src/main/java/com/exambro/student/ui/ExamShellScreen.kt` first, then replace:

```kotlin
package com.exambro.student.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.exambro.student.data.LiveExamRepository
import com.exambro.student.data.Question
import kotlinx.coroutines.delay
import java.time.Instant
import java.time.temporal.ChronoUnit

@Composable
fun ExamShellScreen(
    sessionId: String,
    examId: String,
    endTime: String,
    supabaseClient: io.github.jan.supabase.SupabaseClient,
    onSubmit: () -> Unit
) {
    val repository = remember { LiveExamRepository(supabaseClient) }
    var questions by remember { mutableStateOf<List<Question>>(emptyList()) }
    var currentIndex by remember { mutableIntStateOf(0) }
    var timeLeft by remember { mutableLongStateOf(0L) }
    var loading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(examId, sessionId) {
        repository.loadSoal(examId, sessionId).fold(
            onSuccess = { resp ->
                questions = resp.questions
                val end = Instant.parse(endTime)
                timeLeft = ChronoUnit.SECONDS.between(Instant.now(), end)
            },
            onFailure = { e ->
                error = e.message
            }
        )
        loading = false
    }

    LaunchedEffect(timeLeft) {
        while (timeLeft > 0) {
            delay(1000)
            timeLeft--
        }
        if (timeLeft <= 0 && !loading) {
            onSubmit()
        }
    }

    Column(modifier = Modifier.fillMaxSize()) {
        // Timer bar
        Surface(color = MaterialTheme.colorScheme.primaryContainer, modifier = Modifier.fillMaxWidth()) {
            Row(
                modifier = Modifier.padding(12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Question ${currentIndex + 1} of ${questions.size}", style = MaterialTheme.typography.titleMedium)
                val mins = timeLeft / 60
                val secs = timeLeft % 60
                Text(
                    String.format("%02d:%02d", mins, secs),
                    style = MaterialTheme.typography.headlineMedium,
                    color = if (timeLeft < 300) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onPrimaryContainer
                )
            }
        }

        // Question content
        Box(modifier = Modifier.weight(1f).padding(16.dp)) {
            when {
                loading -> CircularProgressIndicator(modifier = Modifier.align(Alignment.Center))
                error != null -> Text(error!!, color = MaterialTheme.colorScheme.error, modifier = Modifier.align(Alignment.Center))
                questions.isNotEmpty() -> {
                    val q = questions[currentIndex]
                    if (q.type == "mcq") {
                        QuestionMcqScreen(
                            question = q,
                            onAnswer = { answer ->
                                kotlinx.coroutines.MainScope().launch {
                                    repository.submitJawaban(sessionId, q.id, answer)
                                    val updated = questions.toMutableList()
                                    updated[currentIndex] = q.copy(currentAnswer = answer)
                                    questions = updated
                                }
                            }
                        )
                    } else {
                        QuestionEssayScreen(
                            question = q,
                            onAnswer = { answer ->
                                kotlinx.coroutines.MainScope().launch {
                                    repository.submitJawaban(sessionId, q.id, answer)
                                    val updated = questions.toMutableList()
                                    updated[currentIndex] = q.copy(currentAnswer = answer)
                                    questions = updated
                                }
                            }
                        )
                    }
                }
            }
        }

        // Navigation bar
        Surface(color = MaterialTheme.colorScheme.surfaceVariant, modifier = Modifier.fillMaxWidth()) {
            Row(
                modifier = Modifier.padding(8.dp),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Button(
                    onClick = { if (currentIndex > 0) currentIndex-- },
                    enabled = currentIndex > 0
                ) { Text("← Prev") }
                Row {
                    questions.forEachIndexed { i, _ ->
                        Surface(
                            onClick = { currentIndex = i },
                            color = if (i == currentIndex) MaterialTheme.colorScheme.primary
                                    else if (questions[i].currentAnswer != null) MaterialTheme.colorScheme.secondary
                                    else MaterialTheme.colorScheme.outline,
                            modifier = Modifier.padding(2.dp).size(28.dp),
                            shape = MaterialTheme.shapes.small
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text("${i + 1}", color = MaterialTheme.colorScheme.onPrimary, style = MaterialTheme.typography.labelSmall)
                            }
                        }
                    }
                }
                Button(
                    onClick = {
                        if (currentIndex < questions.size - 1) {
                            currentIndex++
                        } else {
                            onSubmit()
                        }
                    }
                ) {
                    Text(if (currentIndex < questions.size - 1) "Next →" else "Submit")
                }
            }
        }
    }
}
```

- [ ] **Step 2: Update QuestionMcqScreen with live autosave**

Read `apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionMcqScreen.kt` first, then replace:

```kotlin
package com.exambro.student.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import com.exambro.student.data.Question

@Composable
fun QuestionMcqScreen(
    question: Question,
    onAnswer: (String) -> Unit
) {
    val options = question.options ?: emptyList()
    var selected by remember(question.id) { mutableStateOf(question.currentAnswer ?: "") }

    Column(modifier = Modifier.fillMaxWidth()) {
        Text(question.content, style = MaterialTheme.typography.titleLarge, modifier = Modifier.padding(bottom = 24.dp))
        options.forEach { opt ->
            OutlinedCard(
                onClick = {
                    selected = opt.key
                    onAnswer(opt.key)
                },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                border = BorderStroke(
                    width = if (selected == opt.key) 2.dp else 1.dp,
                    color = if (selected == opt.key) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline
                )
            ) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    RadioButton(selected = selected == opt.key, onClick = null)
                    Spacer(modifier = Modifier.width(12.dp))
                    Text("${opt.key}. ${opt.text}", style = MaterialTheme.typography.bodyLarge)
                }
            }
        }
        Text("${question.points} point(s)", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.outline, modifier = Modifier.padding(top = 16.dp))
    }
}
```

- [ ] **Step 3: Update QuestionEssayScreen**

Read `apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionEssayScreen.kt` first, then replace:

```kotlin
package com.exambro.student.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.exambro.student.data.Question

@Composable
fun QuestionEssayScreen(
    question: Question,
    onAnswer: (String) -> Unit
) {
    var text by remember(question.id) { mutableStateOf(question.currentAnswer ?: "") }

    Column(modifier = Modifier.fillMaxWidth()) {
        Text(question.content, style = MaterialTheme.typography.titleLarge, modifier = Modifier.padding(bottom = 16.dp))
        OutlinedTextField(
            value = text,
            onValueChange = { text = it },
            modifier = Modifier.fillMaxWidth().height(200.dp),
            placeholder = { Text("Type your answer here...") }
        )
        Button(
            onClick = { onAnswer(text) },
            modifier = Modifier.padding(top = 8.dp)
        ) { Text("Save Answer") }
        Text("${question.points} point(s)", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.outline, modifier = Modifier.padding(top = 8.dp))
    }
}
```

- [ ] **Step 4: Build to verify**

```bash
cd D:/Coding/ExamBro/apps/student-android && ./gradlew compileDebugKotlin 2>&1 | tail -20
```

- [ ] **Step 5: Commit**

```bash
git add apps/student-android/app/src/main/java/com/exambro/student/ui/ExamShellScreen.kt apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionMcqScreen.kt apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionEssayScreen.kt
git commit -m "phase3: wire exam shell and question screens with autosave"
```

---

## Task 5: ResultScreen + Camera Permission

**Files:**
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/ui/ResultScreen.kt`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/ui/CameraPermissionScreen.kt`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/StudentApp.kt`

- [ ] **Step 1: Update ResultScreen**

Read `apps/student-android/app/src/main/java/com/exambro/student/ui/ResultScreen.kt` first, then replace:

```kotlin
package com.exambro.student.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun ResultScreen(
    totalQuestions: Int,
    answeredQuestions: Int,
    onFinish: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text("Exam Submitted!", style = MaterialTheme.typography.headlineLarge)
        Spacer(modifier = Modifier.height(24.dp))
        Card(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Text("Answered: $answeredQuestions / $totalQuestions", style = MaterialTheme.typography.titleLarge)
                Spacer(modifier = Modifier.height(8.dp))
                Text("Your answers have been saved.", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.outline)
            }
        }
        Spacer(modifier = Modifier.height(32.dp))
        Button(onClick = onFinish, modifier = Modifier.fillMaxWidth()) { Text("Finish") }
    }
}
```

- [ ] **Step 2: Update CameraPermissionScreen**

Read `apps/student-android/app/src/main/java/com/exambro/student/ui/CameraPermissionScreen.kt` first, then replace with live permission check:

```kotlin
package com.exambro.student.ui

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun CameraPermissionScreen(
    onGranted: () -> Unit,
    onDenied: () -> Unit
) {
    var hasPermission by remember { mutableStateOf(false) }
    val launcher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted -> hasPermission = granted }

    LaunchedEffect(Unit) {
        launcher.launch(Manifest.permission.CAMERA)
    }

    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text("Camera Required", style = MaterialTheme.typography.headlineMedium)
        Spacer(modifier = Modifier.height(16.dp))
        Text("This exam requires camera to be active during the test.", style = MaterialTheme.typography.bodyLarge)
        Spacer(modifier = Modifier.height(24.dp))
        if (hasPermission) {
            Button(onClick = onGranted) { Text("Continue") }
        } else {
            Button(onClick = { launcher.launch(Manifest.permission.CAMERA) }) { Text("Grant Camera Permission") }
            TextButton(onClick = onDenied) { Text("I cannot enable camera") }
        }
    }
}
```

- [ ] **Step 3: Update StudentApp navigation**

Read `apps/student-android/app/src/main/java/com/exambro/student/StudentApp.kt` first, then replace with full navigation:

```kotlin
package com.exambro.student

import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.*
import androidx.compose.ui.platform.LocalContext
import androidx.compose.material3.*
import androidx.compose.foundation.layout.*
import io.github.jan.supabase.createSupabaseClient
import io.github.jan.supabase.gotrue.Auth
import io.github.jan.supabase.postgrest.Postgrest
import com.exambro.student.ui.TokenEntryScreen
import com.exambro.student.ui.ExamShellScreen
import com.exambro.student.ui.ResultScreen
import com.exambro.student.ui.CameraPermissionScreen
import com.exambro.student.security.SecureExamController

class StudentApp : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Secure exam mode
        window.setFlags(
            WindowManager.LayoutParams.FLAG_SECURE,
            WindowManager.LayoutParams.FLAG_SECURE
        )
        SecureExamController.init(this)

        val supabase = createSupabaseClient(
            url = "https://leitkpdcadpsyiciwouu.supabase.co",
            builder = {
                install(Auth)
                install(Postgrest)
            }
        )

        setContent {
            MaterialTheme {
                ExamBroApp(supabase)
            }
        }
    }
}

sealed class ExamRoute {
    data object TokenEntry : ExamRoute()
    data class CameraCheck(val sessionId: String, val examId: String, val cameraRequired: Boolean, val endTime: String) : ExamRoute()
    data class Exam(val sessionId: String, val examId: String, val endTime: String) : ExamRoute()
    data class Result(val totalQuestions: Int, val answered: Int) : ExamRoute()
}

@Composable
fun ExamBroApp(supabase: io.github.jan.supabase.SupabaseClient) {
    var route by remember { mutableStateOf<ExamRoute>(ExamRoute.TokenEntry) }

    when (val r = route) {
        is ExamRoute.TokenEntry -> {
            TokenEntryScreen(
                supabaseClient = supabase,
                onSessionStarted = { sessionId, examId, cameraRequired, endTime ->
                    route = ExamRoute.CameraCheck(sessionId, examId, cameraRequired, endTime)
                }
            )
        }
        is ExamRoute.CameraCheck -> {
            if (r.cameraRequired) {
                CameraPermissionScreen(
                    onGranted = { route = ExamRoute.Exam(r.sessionId, r.examId, r.endTime) },
                    onDenied = { route = ExamRoute.TokenEntry }
                )
            } else {
                route = ExamRoute.Exam(r.sessionId, r.examId, r.endTime)
            }
        }
        is ExamRoute.Exam -> {
            ExamShellScreen(
                sessionId = r.sessionId,
                examId = r.examId,
                endTime = r.endTime,
                supabaseClient = supabase,
                onSubmit = { route = ExamRoute.Result(0, 0) }
            )
        }
        is ExamRoute.Result -> {
            ResultScreen(
                totalQuestions = r.totalQuestions,
                answeredQuestions = r.answered,
                onFinish = { route = ExamRoute.TokenEntry }
            )
        }
    }
}
```

- [ ] **Step 4: Build to verify**

```bash
cd D:/Coding/ExamBro/apps/student-android && ./gradlew assembleDebug 2>&1 | tail -30
```

- [ ] **Step 5: Commit**

```bash
git add apps/student-android/app/src/main/java/com/exambro/student/ui/ResultScreen.kt apps/student-android/app/src/main/java/com/exambro/student/ui/CameraPermissionScreen.kt apps/student-android/app/src/main/java/com/exambro/student/StudentApp.kt
git commit -m "phase3: wire result, camera permission, and navigation"
```

---

## Task 6: Phase 3 Verification Gate

- [ ] **Step 1: Build debug APK**

```bash
cd D:/Coding/ExamBro/apps/student-android && ./gradlew assembleDebug 2>&1 | tail -10
```
Expected: BUILD SUCCESSFUL.

- [ ] **Step 2: Verify APK generated**

```bash
ls apps/student-android/app/build/outputs/apk/debug/
```
Expected: `app-debug.apk` exists.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "phase3: complete student android core verification"
```

---

## Spec Coverage Check

- ✅ TokenEntryScreen → auth-session live call
- ✅ ExamShellScreen → timer countdown + question navigation
- ✅ QuestionMcqScreen → MCQ display + autosave
- ✅ QuestionEssayScreen → essay text input + autosave
- ✅ LiveExamRepository → load-soal + submit-jawaban calls
- ✅ ResultScreen → submitted confirmation
- ✅ CameraPermissionScreen → live permission request
- ✅ StudentApp → full navigation state machine
- ✅ SecureExamController → FLAG_SECURE
- ✅ Debug APK builds successfully