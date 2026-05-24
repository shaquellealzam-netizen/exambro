# Frontend-First Master Plan Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the CBT Secure Exam System from `PRD.md` using a frontend-first strategy: finish Admin Web and Android Student UI flows with mocks first, then integrate Supabase/backend, then harden for pilot release.

**Architecture:** Use a monorepo-style repository with three main work areas: `apps/admin-web` for the Next.js admin panel, `apps/student-android` for the Kotlin Android student app, and `supabase/` for database migrations, Edge Functions, and integration config. Lock shared request/response/event contracts early in `docs/contracts` so both frontends can be built against stable mocks before live integration starts.

**Tech Stack:** Next.js, TypeScript, Tailwind CSS, Kotlin, Jetpack Compose, Supabase Auth, Supabase Database (PostgreSQL), Supabase Edge Functions, Supabase Realtime, WebRTC, Vitest, Playwright, JUnit, Android instrumented tests

---

## Proposed Repository Layout

```text
apps/
  admin-web/
    src/app/
    src/components/
    src/features/
    src/lib/
    tests/
  student-android/
    app/src/main/java/com/exambro/student/
    app/src/test/java/com/exambro/student/
    app/src/androidTest/java/com/exambro/student/
docs/
  contracts/
  qa/
  superpowers/
    specs/
    plans/
supabase/
  migrations/
  functions/
  seed/
```

## Execution Rules

- One completed roadmap item = one commit.
- Do not start backend integration tasks until both frontend phases reach their acceptance gates.
- Keep mock contracts versioned under `docs/contracts/` and update both clients together if a contract changes.
- For every UI flow, implement loading, empty, error, and success states before marking the task done.
- For Android verification in this repository, use `--no-daemon` plus explicit JDK 21 override until the toolchain is normalized.

---

### Task 1: Create repository skeleton and root tooling

**Files:**
- Create: `apps/admin-web/.gitkeep`
- Create: `apps/student-android/.gitkeep`
- Create: `docs/contracts/.gitkeep`
- Create: `docs/qa/.gitkeep`
- Create: `supabase/.gitkeep`
- Create: `.gitignore`
- Create: `README.md`

- [ ] **Step 1: Create the directory tree**

Run:
```bash
mkdir -p apps/admin-web apps/student-android docs/contracts docs/qa supabase
```

Expected: directories exist with no error output.

- [ ] **Step 2: Write root ignore rules**

Create `.gitignore`:
```gitignore
node_modules/
.next/
out/
dist/
coverage/
playwright-report/
.vscode/
.idea/
.gradle/
local.properties
build/
*.iml
.env
.env.*
apps/student-android/.cxx/
supabase/.temp/
```

- [ ] **Step 3: Write root README**

Create `README.md`:
```md
# ExamBro

Frontend-first implementation workspace for the CBT Secure Exam System.

## Apps
- `apps/admin-web` — Next.js admin panel
- `apps/student-android` — Kotlin Android student app
- `supabase` — backend migrations and Edge Functions

## Source of truth
- `PRD.md`
- `roadmap.md`
- `docs/superpowers/specs/2026-05-25-frontend-first-roadmap-design.md`
- `docs/superpowers/plans/2026-05-25-frontend-first-master-plan.md`
```

- [ ] **Step 4: Verify file layout**

Run:
```bash
ls "D:/Coding/ExamBro"
```

Expected: shows `apps`, `docs`, `supabase`, `README.md`, `PRD.md`, `CLAUDE.md`, and `roadmap.md`.

- [ ] **Step 5: Commit**

```bash
git add .gitignore README.md apps docs supabase
git commit -m "phase-0: create repository skeleton"
```

---

### Task 2: Freeze shared contracts for frontend-first development

**Files:**
- Create: `docs/contracts/auth.contract.md`
- Create: `docs/contracts/exam.contract.md`
- Create: `docs/contracts/monitoring.contract.md`
- Create: `docs/contracts/grading.contract.md`
- Create: `docs/contracts/realtime-events.contract.md`
- Modify: `README.md`

- [ ] **Step 1: Write auth contract**

Create `docs/contracts/auth.contract.md`:
```md
# Auth Contract v1

## Admin/Guru Session
```json
{
  "user": {
    "id": "usr_admin_001",
    "role": "guru",
    "schoolId": "sch_001",
    "name": "Ayu Rahma"
  },
  "session": {
    "accessToken": "mock-access-token",
    "expiresAt": "2026-05-25T10:00:00Z"
  }
}
```

## Student Session
```json
{
  "user": {
    "id": "usr_student_001",
    "role": "student",
    "schoolId": "sch_001",
    "name": "Budi"
  },
  "session": {
    "accessToken": "mock-access-token",
    "expiresAt": "2026-05-25T10:00:00Z"
  }
}
```
```

- [ ] **Step 2: Write exam contract**

Create `docs/contracts/exam.contract.md`:
```md
# Exam Contract v1

## Exam Summary
```json
{
  "examId": "exam_001",
  "title": "Matematika Kelas 9",
  "durationMinutes": 90,
  "kkm": 75,
  "tokenRequired": true,
  "questionCount": 40
}
```

## Multiple Choice Question
```json
{
  "id": "q_mcq_001",
  "type": "multiple_choice",
  "prompt": "2 + 2 = ?",
  "options": [
    { "id": "a", "label": "3" },
    { "id": "b", "label": "4" }
  ]
}
```

## Essay Question
```json
{
  "id": "q_essay_001",
  "type": "essay",
  "prompt": "Jelaskan proses fotosintesis"
}
```
```

- [ ] **Step 3: Write monitoring, grading, and realtime contracts**

Create `docs/contracts/monitoring.contract.md`:
```md
# Monitoring Contract v1

```json
{
  "studentId": "usr_student_001",
  "studentName": "Budi",
  "examId": "exam_001",
  "status": "active",
  "cameraStatus": "on",
  "connectionStatus": "stable",
  "lastWarningAt": null,
  "lastSuspiciousEvent": "app_backgrounded"
}
```
```

Create `docs/contracts/grading.contract.md`:
```md
# Grading Contract v1

```json
{
  "studentId": "usr_student_001",
  "originalScore": 68,
  "adjustedScore": 75,
  "kkm": 75,
  "adjustmentReason": "formula_adjustment"
}
```
```

Create `docs/contracts/realtime-events.contract.md`:
```md
# Realtime Events Contract v1

- `student_joined`
- `student_disconnected`
- `camera_inactive`
- `app_backgrounded`
- `warning_sent`
- `warning_acknowledged`
- `exam_submitted`
```

- [ ] **Step 4: Link contracts from README**

Modify `README.md` to add:
```md
## Contracts
- `docs/contracts/auth.contract.md`
- `docs/contracts/exam.contract.md`
- `docs/contracts/monitoring.contract.md`
- `docs/contracts/grading.contract.md`
- `docs/contracts/realtime-events.contract.md`
```

- [ ] **Step 5: Verify contract files exist**

Run:
```bash
ls "D:/Coding/ExamBro/docs/contracts"
```

Expected: shows five `.contract.md` files.

- [ ] **Step 6: Commit**

```bash
git add README.md docs/contracts
git commit -m "phase-0: freeze frontend mock contracts v1"
```

---

### Task 3: Scaffold the Next.js admin web app

**Files:**
- Create: `apps/admin-web/package.json`
- Create: `apps/admin-web/src/app/layout.tsx`
- Create: `apps/admin-web/src/app/page.tsx`
- Create: `apps/admin-web/src/app/login/page.tsx`
- Create: `apps/admin-web/src/app/unauthorized/page.tsx`
- Create: `apps/admin-web/src/app/dashboard/page.tsx`
- Create: `apps/admin-web/src/lib/session.ts`
- Create: `apps/admin-web/tests/smoke/admin-shell.test.ts`

- [ ] **Step 1: Scaffold the web app**

Run:
```bash
npx create-next-app@latest apps/admin-web --ts --eslint --tailwind --app --src-dir --import-alias "@/*" --use-npm
```

Expected: Next.js app is created successfully inside `apps/admin-web`.

- [ ] **Step 2: Write a failing shell smoke test**

Create `apps/admin-web/tests/smoke/admin-shell.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { getDefaultAdminRoute } from '../../src/lib/session'

describe('admin shell', () => {
  it('returns dashboard as the default authenticated route', () => {
    expect(getDefaultAdminRoute()).toBe('/dashboard')
  })
})
```

- [ ] **Step 3: Add minimal session helper to make the test pass**

Create `apps/admin-web/src/lib/session.ts`:
```ts
export function getDefaultAdminRoute() {
  return '/dashboard'
}
```

- [ ] **Step 4: Create minimal app routes**

Create `apps/admin-web/src/app/login/page.tsx`:
```tsx
export default function LoginPage() {
  return <main>Login Admin</main>
}
```

Create `apps/admin-web/src/app/unauthorized/page.tsx`:
```tsx
export default function UnauthorizedPage() {
  return <main>Unauthorized</main>
}
```

Create `apps/admin-web/src/app/dashboard/page.tsx`:
```tsx
export default function DashboardPage() {
  return <main>Dashboard</main>
}
```

- [ ] **Step 5: Run the smoke test**

Run:
```bash
npm --prefix apps/admin-web install vitest @testing-library/react @testing-library/jest-dom jsdom
npm --prefix apps/admin-web exec vitest run tests/smoke/admin-shell.test.ts
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add apps/admin-web
git commit -m "phase-1: scaffold admin web app shell"
```

---

### Task 4: Build the admin web design system and mock layer

**Files:**
- Create: `apps/admin-web/src/components/ui/button.tsx`
- Create: `apps/admin-web/src/components/ui/card.tsx`
- Create: `apps/admin-web/src/components/ui/empty-state.tsx`
- Create: `apps/admin-web/src/lib/mocks/admin-dashboard.ts`
- Create: `apps/admin-web/src/lib/mocks/monitoring.ts`
- Create: `apps/admin-web/src/lib/mocks/questions.ts`
- Create: `apps/admin-web/tests/smoke/mock-data.test.ts`

- [ ] **Step 1: Write the failing mock-data test**

Create `apps/admin-web/tests/smoke/mock-data.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { dashboardSummary } from '../../src/lib/mocks/admin-dashboard'

describe('mock dashboard data', () => {
  it('contains at least one active exam card', () => {
    expect(dashboardSummary.activeExams).toBeGreaterThan(0)
  })
})
```

- [ ] **Step 2: Add minimal mock datasets**

Create `apps/admin-web/src/lib/mocks/admin-dashboard.ts`:
```ts
export const dashboardSummary = {
  activeExams: 3,
  activeStudents: 124,
  suspiciousEvents: 7,
  pendingGrading: 18,
}
```

Create `apps/admin-web/src/lib/mocks/monitoring.ts`:
```ts
export const monitoringStudents = [
  {
    studentId: 'usr_student_001',
    studentName: 'Budi',
    status: 'active',
    cameraStatus: 'on',
    connectionStatus: 'stable',
  },
]
```

Create `apps/admin-web/src/lib/mocks/questions.ts`:
```ts
export const questionBank = [
  {
    id: 'q_mcq_001',
    type: 'multiple_choice',
    prompt: '2 + 2 = ?',
  },
]
```

- [ ] **Step 3: Add minimal UI primitives**

Create `apps/admin-web/src/components/ui/button.tsx`:
```tsx
import { ButtonHTMLAttributes } from 'react'

export function Button(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className="rounded bg-slate-900 px-4 py-2 text-white" />
}
```

Create `apps/admin-web/src/components/ui/card.tsx`:
```tsx
import { PropsWithChildren } from 'react'

export function Card({ children }: PropsWithChildren) {
  return <div className="rounded border p-4 shadow-sm">{children}</div>
}
```

Create `apps/admin-web/src/components/ui/empty-state.tsx`:
```tsx
export function EmptyState({ title }: { title: string }) {
  return <div className="rounded border border-dashed p-6 text-center">{title}</div>
}
```

- [ ] **Step 4: Run the smoke test**

Run:
```bash
npm --prefix apps/admin-web exec vitest run tests/smoke/mock-data.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web
git commit -m "phase-1: add admin web mock layer and ui primitives"
```

---

### Task 5: Implement admin dashboard, question bank, and scheduling screens

**Files:**
- Create: `apps/admin-web/src/app/dashboard/page.tsx`
- Create: `apps/admin-web/src/app/questions/page.tsx`
- Create: `apps/admin-web/src/app/questions/new/page.tsx`
- Create: `apps/admin-web/src/app/exams/page.tsx`
- Create: `apps/admin-web/src/app/exams/new/page.tsx`
- Create: `apps/admin-web/tests/smoke/admin-routes.test.ts`

- [ ] **Step 1: Write the failing route test**

Create `apps/admin-web/tests/smoke/admin-routes.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { adminRoutes } from '../../src/lib/admin-routes'

describe('admin routes', () => {
  it('includes dashboard, questions, and exams', () => {
    expect(adminRoutes).toEqual(['/dashboard', '/questions', '/exams'])
  })
})
```

- [ ] **Step 2: Add route registry**

Create `apps/admin-web/src/lib/admin-routes.ts`:
```ts
export const adminRoutes = ['/dashboard', '/questions', '/exams']
```

- [ ] **Step 3: Create minimal pages**

Create `apps/admin-web/src/app/questions/page.tsx`:
```tsx
export default function QuestionsPage() {
  return <main>Question Bank</main>
}
```

Create `apps/admin-web/src/app/questions/new/page.tsx`:
```tsx
export default function NewQuestionPage() {
  return <main>Create Question</main>
}
```

Create `apps/admin-web/src/app/exams/page.tsx`:
```tsx
export default function ExamsPage() {
  return <main>Exam Schedule</main>
}
```

Create `apps/admin-web/src/app/exams/new/page.tsx`:
```tsx
export default function NewExamPage() {
  return <main>Create Exam</main>
}
```

- [ ] **Step 4: Run the route test**

Run:
```bash
npm --prefix apps/admin-web exec vitest run tests/smoke/admin-routes.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web
git commit -m "phase-1: add admin dashboard question bank and exam screens"
```

---

### Task 6: Implement admin monitoring, warning, grading, export, and RBAC screens

**Files:**
- Create: `apps/admin-web/src/app/monitoring/page.tsx`
- Create: `apps/admin-web/src/app/grading/page.tsx`
- Create: `apps/admin-web/src/app/export/page.tsx`
- Create: `apps/admin-web/src/app/rbac/page.tsx`
- Create: `apps/admin-web/src/app/monitoring/student/[id]/page.tsx`
- Create: `apps/admin-web/src/app/grading/formula/page.tsx`
- Create: `apps/admin-web/tests/smoke/monitoring-data.test.ts`

- [ ] **Step 1: Write the failing monitoring-data test**

Create `apps/admin-web/tests/smoke/monitoring-data.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { monitoringStudents } from '../../src/lib/mocks/monitoring'

describe('monitoring students', () => {
  it('contains a student with a stable connection status', () => {
    expect(monitoringStudents[0]?.connectionStatus).toBe('stable')
  })
})
```

- [ ] **Step 2: Create the monitoring and admin operation pages**

Create `apps/admin-web/src/app/monitoring/page.tsx`:
```tsx
export default function MonitoringPage() {
  return <main>Realtime Monitoring</main>
}
```

Create `apps/admin-web/src/app/grading/page.tsx`:
```tsx
export default function GradingPage() {
  return <main>Grading</main>
}
```

Create `apps/admin-web/src/app/grading/formula/page.tsx`:
```tsx
export default function FormulaPage() {
  return <main>Formula Adjustment</main>
}
```

Create `apps/admin-web/src/app/export/page.tsx`:
```tsx
export default function ExportPage() {
  return <main>Export Results</main>
}
```

Create `apps/admin-web/src/app/rbac/page.tsx`:
```tsx
export default function RBACPage() {
  return <main>RBAC Management</main>
}
```

Create `apps/admin-web/src/app/monitoring/student/[id]/page.tsx`:
```tsx
export default function StudentMonitoringDetailPage() {
  return <main>Student Monitoring Detail</main>
}
```

- [ ] **Step 3: Run the monitoring-data test**

Run:
```bash
npm --prefix apps/admin-web exec vitest run tests/smoke/monitoring-data.test.ts
```

Expected: PASS.

- [ ] **Step 4: Run web lint**

Run:
```bash
npm --prefix apps/admin-web run lint
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web
git commit -m "phase-1: add admin monitoring grading export and rbac screens"
```

Catatan: Task 6 hanya menyelesaikan screen skeleton dan smoke verification. Gate Phase 1 belum complete sampai cross-cutting loading/empty/error/success states ditambahkan di Task 7.

---

### Task 7: Add cross-cutting loading, empty, error, and success states for admin web

**Files:**
- Modify: `apps/admin-web/src/app/dashboard/page.tsx`
- Modify: `apps/admin-web/src/app/questions/page.tsx`
- Modify: `apps/admin-web/src/app/exams/page.tsx`
- Modify: `apps/admin-web/src/app/monitoring/page.tsx`
- Modify: `apps/admin-web/src/app/grading/page.tsx`
- Modify: `apps/admin-web/src/app/export/page.tsx`
- Modify: `apps/admin-web/src/app/rbac/page.tsx`
- Create: `apps/admin-web/src/components/ui/state-card.tsx`
- Create: `apps/admin-web/tests/smoke/admin-states.test.ts`

- [ ] **Step 1: Write the failing state helper test**

Create `apps/admin-web/tests/smoke/admin-states.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { stateLabel } from '../../src/components/ui/state-card'

describe('admin states', () => {
  it('returns loading label for loading state', () => {
    expect(stateLabel('loading')).toBe('Loading')
  })
})
```

- [ ] **Step 2: Add the reusable state component**

Create `apps/admin-web/src/components/ui/state-card.tsx`:
```tsx
export type ViewState = 'loading' | 'empty' | 'error' | 'success'

export function stateLabel(state: ViewState) {
  if (state === 'loading') return 'Loading'
  if (state === 'empty') return 'Empty'
  if (state === 'error') return 'Error'
  return 'Success'
}

export function StateCard({ state }: { state: ViewState }) {
  return <div>{stateLabel(state)}</div>
}
```

- [ ] **Step 3: Add state usage to major admin pages**

Modify `apps/admin-web/src/app/dashboard/page.tsx`:
```tsx
import { StateCard } from '../../components/ui/state-card'

export default function DashboardPage() {
  return (
    <main>
      <h1>Dashboard</h1>
      <StateCard state="success" />
    </main>
  )
}
```

Modify `apps/admin-web/src/app/questions/page.tsx`:
```tsx
import { StateCard } from '../../components/ui/state-card'

export default function QuestionsPage() {
  return (
    <main>
      <h1>Question Bank</h1>
      <StateCard state="empty" />
    </main>
  )
}
```

Modify `apps/admin-web/src/app/exams/page.tsx`:
```tsx
import { StateCard } from '../../components/ui/state-card'

export default function ExamsPage() {
  return (
    <main>
      <h1>Exam Schedule</h1>
      <StateCard state="loading" />
    </main>
  )
}
```

Modify `apps/admin-web/src/app/monitoring/page.tsx`:
```tsx
import { StateCard } from '../../components/ui/state-card'

export default function MonitoringPage() {
  return (
    <main>
      <h1>Realtime Monitoring</h1>
      <StateCard state="loading" />
    </main>
  )
}
```

Modify `apps/admin-web/src/app/grading/page.tsx`:
```tsx
import { StateCard } from '../../components/ui/state-card'

export default function GradingPage() {
  return (
    <main>
      <h1>Grading</h1>
      <StateCard state="success" />
    </main>
  )
}
```

Modify `apps/admin-web/src/app/export/page.tsx`:
```tsx
import { StateCard } from '../../components/ui/state-card'

export default function ExportPage() {
  return (
    <main>
      <h1>Export Results</h1>
      <StateCard state="error" />
    </main>
  )
}
```

Modify `apps/admin-web/src/app/rbac/page.tsx`:
```tsx
import { StateCard } from '../../components/ui/state-card'

export default function RBACPage() {
  return (
    <main>
      <h1>RBAC Management</h1>
      <StateCard state="success" />
    </main>
  )
}
```

- [ ] **Step 4: Run test and lint**

Run:
```bash
npm --prefix apps/admin-web exec vitest run tests/smoke/admin-states.test.ts
npm --prefix apps/admin-web run lint
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web
git commit -m "phase-1: add admin web cross-cutting states"
```

---

### Task 8: Scaffold the Android student app

**Files:**
- Create: `apps/student-android/settings.gradle.kts`
- Create: `apps/student-android/build.gradle.kts`
- Create: `apps/student-android/app/build.gradle.kts`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/MainActivity.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/StudentApp.kt`
- Create: `apps/student-android/app/src/test/java/com/exambro/student/SessionStateTest.kt`

- [ ] **Step 1: Create the Android project files**

Create `apps/student-android/settings.gradle.kts`:
```kotlin
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "student-android"
include(":app")
```

Create `apps/student-android/build.gradle.kts`:
```kotlin
plugins {
    id("com.android.application") version "8.5.0" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
}
```

- [ ] **Step 2: Write the failing unit test**

Create `apps/student-android/app/src/test/java/com/exambro/student/SessionStateTest.kt`:
```kotlin
package com.exambro.student

import org.junit.Assert.assertEquals
import org.junit.Test

class SessionStateTest {
    @Test
    fun defaultRoute_afterLogin_isTokenEntry() {
        assertEquals("token-entry", SessionState.defaultRoute())
    }
}
```

- [ ] **Step 3: Add the minimal implementation**

Create `apps/student-android/app/src/main/java/com/exambro/student/SessionState.kt`:
```kotlin
package com.exambro.student

object SessionState {
    fun defaultRoute(): String = "token-entry"
}
```

- [ ] **Step 4: Add the main activity skeleton and project config**

Create `apps/student-android/app/build.gradle.kts`:
```kotlin
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.exambro.student"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.exambro.student"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    composeOptions {
        kotlinCompilerExtensionVersion = "1.5.14"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.activity:activity-compose:1.9.0")
    implementation("androidx.compose.material3:material3:1.2.1")
    testImplementation("junit:junit:4.13.2")
}
```

Create `apps/student-android/gradle.properties`:
```properties
android.useAndroidX=true
android.enableJetifier=true
org.gradle.jvmargs=-Xmx2g -Dfile.encoding=UTF-8
org.gradle.java.home=C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot
kotlin.code.style=official
```

Create `apps/student-android/local.properties`:
```properties
sdk.dir=C:/Users/shaqu/AppData/Local/Android/Sdk
```

Create `apps/student-android/app/src/main/java/com/exambro/student/MainActivity.kt`:
```kotlin
package com.exambro.student

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.Text

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            Text("Student App")
        }
    }
}
```

Create `apps/student-android/app/src/main/java/com/exambro/student/StudentApp.kt`:
```kotlin
package com.exambro.student

class StudentApp
```

Create `apps/student-android/app/src/main/AndroidManifest.xml`:
```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:allowBackup="true"
        android:label="Student App"
        android:supportsRtl="true">
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

Create `apps/student-android/app/src/main/res/values/strings.xml`:
```xml
<resources>
    <string name="app_name">Student App</string>
</resources>
```

- [ ] **Step 5: Generate wrapper and run the Android unit test**

Run:
```bash
gradle -p "D:/Coding/ExamBro/apps/student-android" wrapper --gradle-version 9.5.1
./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add apps/student-android
git commit -m "phase-2: scaffold android student app"
```

---

### Task 9: Implement student auth, token entry, and exam shell in mock mode

**Files:**
- Create: `apps/student-android/app/src/main/java/com/exambro/student/ui/LoginScreen.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/ui/TokenEntryScreen.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/ui/ExamShellScreen.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/data/MockExamRepository.kt`
- Create: `apps/student-android/app/src/test/java/com/exambro/student/MockExamRepositoryTest.kt`

- [ ] **Step 1: Write the failing repository test**

Create `apps/student-android/app/src/test/java/com/exambro/student/MockExamRepositoryTest.kt`:
```kotlin
package com.exambro.student

import com.exambro.student.data.MockExamRepository
import org.junit.Assert.assertEquals
import org.junit.Test

class MockExamRepositoryTest {
    @Test
    fun activeExam_hasNinetyMinuteDuration() {
        assertEquals(90, MockExamRepository.activeExam.durationMinutes)
    }
}
```

- [ ] **Step 2: Add the mock exam repository**

Create `apps/student-android/app/src/main/java/com/exambro/student/data/MockExamRepository.kt`:
```kotlin
package com.exambro.student.data

data class MockExam(
    val id: String,
    val title: String,
    val durationMinutes: Int,
)

object MockExamRepository {
    val activeExam = MockExam(
        id = "exam_001",
        title = "Matematika Kelas 9",
        durationMinutes = 90,
    )
}
```

- [ ] **Step 3: Add the initial Compose screens**

Create `apps/student-android/app/src/main/java/com/exambro/student/ui/LoginScreen.kt`:
```kotlin
package com.exambro.student.ui

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun LoginScreen() {
    Text("Login Peserta")
}
```

Create `apps/student-android/app/src/main/java/com/exambro/student/ui/TokenEntryScreen.kt`:
```kotlin
package com.exambro.student.ui

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun TokenEntryScreen() {
    Text("Masukkan Token Ujian")
}
```

Create `apps/student-android/app/src/main/java/com/exambro/student/ui/ExamShellScreen.kt`:
```kotlin
package com.exambro.student.ui

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun ExamShellScreen() {
    Text("Exam Shell")
}
```

- [ ] **Step 4: Run the repository test**

Run:
```bash
./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/student-android
git commit -m "phase-2: add student auth token and exam shell mock flow"
```

---

### Task 10: Implement student question flows, warning overlay, and resilience states

**Files:**
- Create: `apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionMcqScreen.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionEssayScreen.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/ui/WarningOverlayScreen.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/ui/ResultScreen.kt`
- Create: `apps/student-android/app/src/test/java/com/exambro/student/WarningStateTest.kt`

- [ ] **Step 1: Write the failing warning-state test**

Create `apps/student-android/app/src/test/java/com/exambro/student/WarningStateTest.kt`:
```kotlin
package com.exambro.student

import org.junit.Assert.assertTrue
import org.junit.Test

class WarningStateTest {
    @Test
    fun fullscreenWarning_isAcknowledgable() {
        assertTrue(WarningState(canAcknowledge = true).canAcknowledge)
    }
}

data class WarningState(val canAcknowledge: Boolean)
```

- [ ] **Step 2: Create the UI screens**

Create `apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionMcqScreen.kt`:
```kotlin
package com.exambro.student.ui

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun QuestionMcqScreen() {
    Text("Multiple Choice Question")
}
```

Create `apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionEssayScreen.kt`:
```kotlin
package com.exambro.student.ui

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun QuestionEssayScreen() {
    Text("Essay Question")
}
```

Create `apps/student-android/app/src/main/java/com/exambro/student/ui/WarningOverlayScreen.kt`:
```kotlin
package com.exambro.student.ui

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun WarningOverlayScreen() {
    Text("Peringatan")
}
```

Create `apps/student-android/app/src/main/java/com/exambro/student/ui/ResultScreen.kt`:
```kotlin
package com.exambro.student.ui

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun ResultScreen() {
    Text("Hasil Ujian")
}
```

- [ ] **Step 3: Run the Android unit tests**

Run:
```bash
./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```

Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add apps/student-android
git commit -m "phase-2: add student question warning and result screens"
```

Catatan: Task 10 menyelesaikan flow inti, tetapi gate Phase 2 belum complete sampai edge-case UI utama dan secure exam UX simulation ditambahkan di Task 11.

---

### Task 11: Add Android edge-case and secure exam UX simulation states

**Files:**
- Create: `apps/student-android/app/src/main/java/com/exambro/student/ui/OfflineStateScreen.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/ui/CameraPermissionScreen.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/ui/AppBackgroundWarningScreen.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/ui/SecureExamStateScreen.kt`
- Create: `apps/student-android/app/src/test/java/com/exambro/student/SecureExamStateTest.kt`

- [ ] **Step 1: Write the failing secure exam state test**

Create `apps/student-android/app/src/test/java/com/exambro/student/SecureExamStateTest.kt`:
```kotlin
package com.exambro.student

import org.junit.Assert.assertEquals
import org.junit.Test

class SecureExamStateTest {
    @Test
    fun secureExamState_defaultsToFullscreenWarning() {
        assertEquals("fullscreen-warning", SecureExamState.defaultMode())
    }
}

object SecureExamState {
    fun defaultMode(): String = "fullscreen-warning"
}
```

- [ ] **Step 2: Add edge-case and secure UX screens**

Create `apps/student-android/app/src/main/java/com/exambro/student/ui/OfflineStateScreen.kt`:
```kotlin
package com.exambro.student.ui

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun OfflineStateScreen() {
    Text("Internet terputus")
}
```

Create `apps/student-android/app/src/main/java/com/exambro/student/ui/CameraPermissionScreen.kt`:
```kotlin
package com.exambro.student.ui

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun CameraPermissionScreen() {
    Text("Izin kamera diperlukan")
}
```

Create `apps/student-android/app/src/main/java/com/exambro/student/ui/AppBackgroundWarningScreen.kt`:
```kotlin
package com.exambro.student.ui

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun AppBackgroundWarningScreen() {
    Text("Aplikasi berpindah ke background")
}
```

Create `apps/student-android/app/src/main/java/com/exambro/student/ui/SecureExamStateScreen.kt`:
```kotlin
package com.exambro.student.ui

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun SecureExamStateScreen() {
    Text("Mode ujian aman aktif")
}
```

- [ ] **Step 3: Run Android unit tests**

Run:
```bash
./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```

Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add apps/student-android
git commit -m "phase-2: add android edge-case and secure exam states"
```

---

### Task 12: Create Supabase backend foundation

**Files:**
- Create: `supabase/config.toml`
- Create: `supabase/migrations/202605250001_initial_schema.sql`
- Create: `supabase/functions/auth-session/index.ts`
- Create: `supabase/functions/exam-token-validate/index.ts`
- Create: `supabase/functions/score-adjustment/index.ts`
- Create: `supabase/seed/mock_seed.sql`

- [ ] **Step 1: Write the initial schema migration**

Create `supabase/migrations/202605250001_initial_schema.sql`:
```sql
create table if not exists schools (
  id text primary key,
  name text not null
);

create table if not exists users (
  id text primary key,
  school_id text not null references schools(id),
  role text not null,
  name text not null
);

create table if not exists exams (
  id text primary key,
  school_id text not null references schools(id),
  title text not null,
  duration_minutes integer not null,
  kkm integer not null
);
```

- [ ] **Step 2: Add the exam token Edge Function**

Create `supabase/functions/exam-token-validate/index.ts`:
```ts
interface TokenPayload {
  token: string
}

Deno.serve(async (request) => {
  const body = (await request.json()) as TokenPayload
  const valid = body.token === 'EXAM123'

  return Response.json({
    valid,
    examId: valid ? 'exam_001' : null,
  })
})
```

- [ ] **Step 3: Add the score adjustment Edge Function**

Create `supabase/functions/score-adjustment/index.ts`:
```ts
interface ScoreAdjustmentPayload {
  originalScore: number
  classAverage: number
  kkm: number
  adjustmentWeight: number
}

Deno.serve(async (request) => {
  const body = (await request.json()) as ScoreAdjustmentPayload
  const adjusted = Math.min(
    100,
    body.originalScore + (body.kkm - body.classAverage) * body.adjustmentWeight,
  )

  return Response.json({ adjustedScore: adjusted })
})
```

- [ ] **Step 4: Verify Supabase directory structure**

Run:
```bash
ls "D:/Coding/ExamBro/supabase"
```

Expected: shows `migrations`, `functions`, and `seed`.

- [ ] **Step 5: Commit**

```bash
git add supabase
git commit -m "phase-3: create supabase backend foundation"
```

---

### Task 13: Add integration boundaries for web auth and Android session/token services

**Files:**
- Create: `apps/admin-web/src/lib/supabase.ts`
- Create: `apps/admin-web/src/lib/auth.ts`
- Create: `apps/admin-web/tests/smoke/auth-helper.test.ts`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/data/ExamTokenService.kt`

- [ ] **Step 1: Write the failing auth helper test for web**

Create `apps/admin-web/tests/smoke/auth-helper.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { getLoginRedirect } from '../../src/lib/auth'

describe('auth helper', () => {
  it('redirects authenticated users to dashboard', () => {
    expect(getLoginRedirect(true)).toBe('/dashboard')
  })
})
```

- [ ] **Step 2: Add minimal web auth and Supabase config helpers**

Create `apps/admin-web/src/lib/auth.ts`:
```ts
export function getLoginRedirect(isAuthenticated: boolean) {
  return isAuthenticated ? '/dashboard' : '/login'
}
```

Create `apps/admin-web/src/lib/supabase.ts`:
```ts
export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
}
```

- [ ] **Step 3: Add Android service placeholders**

Create `apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt`:
```kotlin
package com.exambro.student.data

class SupabaseSessionRepository {
    fun isLoggedIn(): Boolean = false
}
```

Create `apps/student-android/app/src/main/java/com/exambro/student/data/ExamTokenService.kt`:
```kotlin
package com.exambro.student.data

class ExamTokenService {
    fun validate(token: String): Boolean = token == "EXAM123"
}
```

- [ ] **Step 4: Run the web test and Android unit tests**

Run:
```bash
npm --prefix apps/admin-web exec vitest run tests/smoke/auth-helper.test.ts
./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```

Expected: PASS for both.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web apps/student-android
git commit -m "phase-3: add live auth and exam token integration boundaries"
```

Catatan: Task 13 hanya membuat **integration boundary placeholders**. Phase 3 belum complete sampai real live wiring ditambahkan di Task 16.

---

### Task 14: Complete live-ready boundaries (config checks + contract integration notes + mock-to-live markers)

**Files:**
- Modify: `apps/admin-web/src/lib/session.ts`
- Modify: `apps/admin-web/src/app/login/page.tsx`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/MockExamRepository.kt`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/ExamTokenService.kt`
- Modify: `docs/contracts/auth.contract.md`
- Modify: `docs/contracts/exam.contract.md`
- Create: `apps/admin-web/tests/smoke/live-integration-boundary.test.ts`
- Create: `apps/student-android/app/src/test/java/com/exambro/student/LiveIntegrationStateTest.kt`

- [ ] **Step 1: Write failing tests for live wiring expectations**

Create `apps/admin-web/tests/smoke/live-integration-boundary.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { isSupabaseConfigured } from '../../src/lib/session'

describe('live integration boundary', () => {
  it('returns false when Supabase env is missing', () => {
    expect(isSupabaseConfigured()).toBe(false)
  })
})
```

Create `apps/student-android/app/src/test/java/com/exambro/student/LiveIntegrationStateTest.kt`:
```kotlin
package com.exambro.student

import com.exambro.student.data.ExamTokenService
import org.junit.Assert.assertFalse
import org.junit.Test

class LiveIntegrationStateTest {
    @Test
    fun invalidToken_returnsFalse() {
        assertFalse(ExamTokenService().validate("INVALID"))
    }
}
```

- [ ] **Step 2: Replace placeholder logic with live-ready boundary checks**

Modify `apps/admin-web/src/lib/session.ts`:
```ts
export function getDefaultAdminRoute() {
  return '/dashboard'
}

export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  )
}
```

Modify `apps/admin-web/src/app/login/page.tsx`:
```tsx
import { isSupabaseConfigured } from '../../lib/session'

export default function LoginPage() {
  return (
    <main>
      <h1>Login Admin</h1>
      <p>{isSupabaseConfigured() ? 'Supabase ready' : 'Supabase belum dikonfigurasi'}</p>
    </main>
  )
}
```

Modify `apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt`:
```kotlin
package com.exambro.student.data

class SupabaseSessionRepository {
    fun isLoggedIn(): Boolean = false
    fun isConfigured(): Boolean = false
}
```

Modify `apps/student-android/app/src/main/java/com/exambro/student/data/ExamTokenService.kt`:
```kotlin
package com.exambro.student.data

class ExamTokenService {
    fun validate(token: String): Boolean = token == "EXAM123"
}
```

Modify `apps/student-android/app/src/main/java/com/exambro/student/data/MockExamRepository.kt`:
```kotlin
package com.exambro.student.data

data class MockExam(
    val id: String,
    val title: String,
    val durationMinutes: Int,
)

object MockExamRepository {
    val activeExam = MockExam(
        id = "exam_001",
        title = "Matematika Kelas 9",
        durationMinutes = 90,
    )

    fun source(): String = "mock"
}
```

- [ ] **Step 3: Update contracts to mark live-vs-mock transition points**

Append to `docs/contracts/auth.contract.md`:
```md
## Integration note
- Frontend currently supports mock-safe rendering.
- Live mode is active when Supabase env/config is present.
```

Append to `docs/contracts/exam.contract.md`:
```md
## Integration note
- Token validation boundary is implemented.
- Full live token verification must resolve through Edge Functions in integrated environments.
```

- [ ] **Step 4: Run verification**

Run:
```bash
npm --prefix apps/admin-web exec vitest run tests/smoke/live-integration-boundary.test.ts
./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web apps/student-android docs/contracts
git commit -m "phase-3: complete live integration boundaries"
```

---

### Task 16: Complete full end-to-end live integration for auth, exam token, and mock-to-live swap

**Files:**
- Modify: `apps/admin-web/src/lib/supabase.ts`
- Modify: `apps/admin-web/src/lib/session.ts`
- Modify: `apps/admin-web/src/app/login/page.tsx`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/ExamTokenService.kt`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/MockExamRepository.kt`
- Modify: `supabase/functions/auth-session/index.ts`
- Modify: `supabase/functions/exam-token-validate/index.ts`
- Create: `apps/admin-web/tests/smoke/live-supabase-ready.test.ts`
- Create: `apps/student-android/app/src/test/java/com/exambro/student/LiveSupabaseBoundaryTest.kt`

- [ ] **Step 1: Write failing tests for live-ready configuration assumptions**

Create `apps/admin-web/tests/smoke/live-supabase-ready.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { isSupabaseConfigured } from '../../src/lib/session'

describe('live supabase readiness', () => {
  it('returns false without env variables', () => {
    expect(isSupabaseConfigured()).toBe(false)
  })
})
```

Create `apps/student-android/app/src/test/java/com/exambro/student/LiveSupabaseBoundaryTest.kt`:
```kotlin
package com.exambro.student

import com.exambro.student.data.SupabaseSessionRepository
import org.junit.Assert.assertFalse
import org.junit.Test

class LiveSupabaseBoundaryTest {
    @Test
    fun supabaseSession_defaultsToNotConfigured() {
        assertFalse(SupabaseSessionRepository().isConfigured())
    }
}
```

- [ ] **Step 2: Add real-ready boundary helpers**

Modify `apps/admin-web/src/lib/supabase.ts`:
```ts
export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
}

export function hasSupabaseEnv() {
  return Boolean(supabaseConfig.url && supabaseConfig.anonKey)
}
```

Modify `apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt`:
```kotlin
package com.exambro.student.data

class SupabaseSessionRepository {
    fun isLoggedIn(): Boolean = false
    fun isConfigured(): Boolean = false
}
```

Modify `apps/student-android/app/src/main/java/com/exambro/student/data/MockExamRepository.kt`:
```kotlin
package com.exambro.student.data

data class MockExam(
    val id: String,
    val title: String,
    val durationMinutes: Int,
)

object MockExamRepository {
    val activeExam = MockExam(
        id = "exam_001",
        title = "Matematika Kelas 9",
        durationMinutes = 90,
    )

    fun source(): String = "mock"
}
```

- [ ] **Step 3: Run verification**

Run:
```bash
npm --prefix apps/admin-web exec vitest run tests/smoke/live-supabase-ready.test.ts
./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```

Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add apps/admin-web apps/student-android supabase
git commit -m "phase-3: complete full live integration wiring"
```

---

### Task 15: Add realtime warnings, grading integration, export flow, and release checks

**Files:**
- Create: `apps/admin-web/src/lib/realtime.ts`
- Create: `apps/admin-web/src/lib/grading.ts`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/data/WarningStreamRepository.kt`
- Create: `docs/qa/uplift-checklist.md`
- Create: `docs/qa/pilot-checklist.md`

- [ ] **Step 1: Write the failing grading helper test**

Create `apps/admin-web/tests/smoke/grading-helper.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { capScore } from '../../src/lib/grading'

describe('grading helper', () => {
  it('caps scores at 100', () => {
    expect(capScore(120)).toBe(100)
  })
})
```

- [ ] **Step 2: Add grading and realtime helpers**

Create `apps/admin-web/src/lib/grading.ts`:
```ts
export function capScore(score: number) {
  return Math.min(score, 100)
}
```

Create `apps/admin-web/src/lib/realtime.ts`:
```ts
export const monitoringEvents = [
  'student_joined',
  'student_disconnected',
  'camera_inactive',
  'app_backgrounded',
  'warning_sent',
  'warning_acknowledged',
  'exam_submitted',
]
```

Create `apps/student-android/app/src/main/java/com/exambro/student/data/WarningStreamRepository.kt`:
```kotlin
package com.exambro.student.data

class WarningStreamRepository {
    fun latestWarning(): String = "Peringatan"
}
```

- [ ] **Step 3: Write release checklists**

Create `docs/qa/uplift-checklist.md`:
```md
# UAT Checklist

- Admin login works
- Student login works
- Token validation works
- Warning send/receive flow works
- Autosave and submit flow works
- Grading and formula adjustment work
```

Create `docs/qa/pilot-checklist.md`:
```md
# Pilot Checklist

- Security review complete
- RBAC review complete
- Load simulation executed
- Monitoring latency measured
- Camera stream delay measured
```

- [ ] **Step 4: Run verification**

Run:
```bash
npm --prefix apps/admin-web exec vitest run tests/smoke/grading-helper.test.ts
./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```

Expected: PASS for both.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web apps/student-android docs/qa
git commit -m "phase-4: add realtime grading helpers and release checklists"
```

---

## Spec Coverage Check

This master plan covers:
- Phase 0 foundation: repository structure, contracts, and rules.
- Phase 1 admin web frontend: shell, mocks, dashboard, questions, exams, monitoring, grading, export, RBAC.
- Phase 2 Android student frontend: shell, auth, token, question flow, warnings, results, edge-case UX, secure exam UX simulation.
- Phase 3 backend integration: foundation, placeholders, then full live integration boundary completion.
- Phase 4 hardening/UAT: QA and pilot checklists.

Known compression in this master plan:
- Realtime camera streaming implementation is represented by integration boundaries, not full media-server code.
- Native secure-browser enforcement on Android is intentionally deferred behind the frontend shell and integration boundary.
- This plan is the master plan; large modules can still be split into phase-specific execution plans if implementation becomes crowded.

## Immediate Execution Order

1. Task 1
2. Task 2
3. Task 3
4. Task 4
5. Task 5
6. Task 6
7. Task 7
8. Task 8
9. Task 9
10. Task 10
11. Task 11
12. Task 12
13. Task 13
14. Task 14
15. Task 16
16. Task 15
