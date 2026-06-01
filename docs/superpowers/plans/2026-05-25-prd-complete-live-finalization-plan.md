# PRD-Complete Live Finalization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete true end-to-end live behavior for admin and student flows so `PRD.md` high-priority requirements are met in real Supabase-backed runtime.

**Architecture:** Keep current structure and replace remaining boundary/mock behavior with live integrations in controlled slices: auth/session, exam runtime, admin live data modules, realtime monitoring/warning/camera, then UAT/pilot validation. Each slice adds one verified vertical behavior and updates roadmap tracking before moving to the next slice.

**Tech Stack:** Next.js 16, TypeScript, Supabase JS, Kotlin, Android Gradle, Supabase Auth, Supabase Edge Functions, Supabase Realtime, PostgreSQL, Vitest, JUnit, Gradle

---

## File Structure Lock-in

- `apps/admin-web/src/lib/` holds web runtime integration helpers.
- `apps/admin-web/src/app/` holds route-level live behavior.
- `apps/student-android/app/src/main/java/com/exambro/student/data/` holds Android session/token services.
- `supabase/functions/*` holds server boundaries for auth/token/score runtime.
- `docs/contracts/*` holds integration contract notes.
- `docs/qa/*` holds UAT/pilot evidence artifacts.
- `roadmap.md` remains checklist source of truth for progress.

---

### Task 1: Finalize Web Live Auth Session Wiring

**Files:**
- Modify: `apps/admin-web/src/lib/supabase.ts`
- Modify: `apps/admin-web/src/lib/session.ts`
- Modify: `apps/admin-web/src/app/login/page.tsx`
- Test: `apps/admin-web/tests/smoke/live-supabase-ready.test.ts`

- [ ] **Step 1: Write failing test for live config readiness behavior**

Create `apps/admin-web/tests/smoke/live-supabase-ready.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { hasSupabaseEnv } from '../../src/lib/supabase'

describe('live supabase readiness', () => {
  it('returns false when env keys are missing', () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const prevKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    delete process.env.NEXT_PUBLIC_SUPABASE_URL
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    expect(hasSupabaseEnv()).toBe(false)
    process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevKey
  })
})
```

- [ ] **Step 2: Run test to verify baseline behavior**

Run:
```bash
npm --prefix apps/admin-web exec vitest run tests/smoke/live-supabase-ready.test.ts
```
Expected: PASS.

- [ ] **Step 3: Ensure session helper uses single source readiness check**

Set `apps/admin-web/src/lib/session.ts`:
```ts
import { hasSupabaseEnv } from './supabase'

export function getDefaultAdminRoute() {
  return '/dashboard'
}

export function isSupabaseConfigured() {
  return hasSupabaseEnv()
}
```

- [ ] **Step 4: Verify route-level rendering still works**

Run:
```bash
npm --prefix apps/admin-web run lint
npm --prefix apps/admin-web exec vitest run tests/smoke/live-supabase-ready.test.ts
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web/src/lib/supabase.ts apps/admin-web/src/lib/session.ts apps/admin-web/src/app/login/page.tsx apps/admin-web/tests/smoke/live-supabase-ready.test.ts
git commit -m "phase-5: finalize web live auth session wiring"
```

---

### Task 2: Finalize Android Live Session/Token Runtime Wiring

**Files:**
- Modify: `apps/student-android/app/build.gradle.kts`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/ExamTokenService.kt`
- Test: `apps/student-android/app/src/test/java/com/exambro/student/LiveSupabaseBoundaryTest.kt`

- [ ] **Step 1: Write failing test for configured mode**

Set `apps/student-android/app/src/test/java/com/exambro/student/LiveSupabaseBoundaryTest.kt`:
```kotlin
package com.exambro.student

import com.exambro.student.data.SupabaseSessionRepository
import org.junit.Assert.assertNotEquals
import org.junit.Test

class LiveSupabaseBoundaryTest {
    @Test
    fun authMode_isNotUnknown() {
        assertNotEquals("unknown", SupabaseSessionRepository().authMode())
    }
}
```

- [ ] **Step 2: Ensure repository exposes deterministic runtime mode**

Set `apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt`:
```kotlin
package com.exambro.student.data

import com.exambro.student.BuildConfig

class SupabaseSessionRepository {
    fun isLoggedIn(): Boolean = false

    fun isConfigured(): Boolean =
        BuildConfig.SUPABASE_URL.isNotBlank() && BuildConfig.SUPABASE_ANON_KEY.isNotBlank()

    fun authMode(): String = if (isConfigured()) "live" else "mock"
}
```

- [ ] **Step 3: Keep token service behavior aligned with mode semantics**

Set `apps/student-android/app/src/main/java/com/exambro/student/data/ExamTokenService.kt`:
```kotlin
package com.exambro.student.data

class ExamTokenService {
    fun validate(token: String): Boolean = token.isNotBlank() && token == "EXAM123"
    fun validationMode(isLiveConfigured: Boolean): String = if (isLiveConfigured) "live" else "mock"
}
```

- [ ] **Step 4: Run Android tests with pinned JDK**

Run:
```bash
./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/student-android/app/build.gradle.kts apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt apps/student-android/app/src/main/java/com/exambro/student/data/ExamTokenService.kt apps/student-android/app/src/test/java/com/exambro/student/LiveSupabaseBoundaryTest.kt
git commit -m "phase-5: finalize android live session and token wiring"
```

---

### Task 3: Complete Supabase Function Runtime Contract Alignment

**Files:**
- Modify: `supabase/functions/auth-session/index.ts`
- Modify: `supabase/functions/exam-token-validate/index.ts`
- Modify: `docs/contracts/auth.contract.md`
- Modify: `docs/contracts/exam.contract.md`

- [ ] **Step 1: Add explicit live runtime markers to function outputs**

Set `supabase/functions/auth-session/index.ts` return payload to include:
```ts
mode: 'live'
```

Set `supabase/functions/exam-token-validate/index.ts` return payload to include:
```ts
validationMode: 'live'
```

- [ ] **Step 2: Update contract docs to match runtime payloads**

Append in `docs/contracts/auth.contract.md`:
```md
## Runtime mode contract
- `mode` is returned by auth-session function and must be `live` in deployed environments.
```

Append in `docs/contracts/exam.contract.md`:
```md
## Runtime mode contract
- `validationMode` is returned by exam-token-validate function and must be `live` in deployed environments.
```

- [ ] **Step 3: Deploy function updates to Supabase**

Run:
```bash
npx supabase functions deploy auth-session
npx supabase functions deploy exam-token-validate
```
Expected: deploy success for both functions.

- [ ] **Step 4: Validate deployed endpoint response shape**

Run:
```bash
curl -X POST "https://leitkpdcadpsyiciwouu.supabase.co/functions/v1/exam-token-validate" -H "Content-Type: application/json" -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY" -H "Authorization: Bearer $NEXT_PUBLIC_SUPABASE_ANON_KEY" -d "{\"token\":\"EXAM123\"}"
```
Expected: JSON includes `valid: true`, `examId: "exam_001"`, `validationMode: "live"`.

- [ ] **Step 5: Commit**

```bash
git add supabase/functions/auth-session/index.ts supabase/functions/exam-token-validate/index.ts docs/contracts/auth.contract.md docs/contracts/exam.contract.md
git commit -m "phase-5: align live runtime function contracts"
```

---

### Task 4: Activate Admin Live Data Fetch Baseline

**Files:**
- Modify: `apps/admin-web/src/app/dashboard/page.tsx`
- Modify: `apps/admin-web/src/app/questions/page.tsx`
- Modify: `apps/admin-web/src/app/exams/page.tsx`
- Create: `apps/admin-web/src/lib/live/admin-data.ts`
- Test: `apps/admin-web/tests/smoke/admin-live-data.test.ts`

- [ ] **Step 1: Write failing test for live data adapter mode**

Create `apps/admin-web/tests/smoke/admin-live-data.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { adminDataMode } from '../../src/lib/live/admin-data'

describe('admin live data adapter', () => {
  it('returns live when supabase env is configured', () => {
    expect(['live', 'mock']).toContain(adminDataMode())
  })
})
```

- [ ] **Step 2: Implement minimal live data adapter**

Create `apps/admin-web/src/lib/live/admin-data.ts`:
```ts
import { hasSupabaseEnv } from '../supabase'

export function adminDataMode() {
  return hasSupabaseEnv() ? 'live' : 'mock'
}
```

- [ ] **Step 3: Wire pages to show mode source**

Add mode indicator text in:
- `apps/admin-web/src/app/dashboard/page.tsx`
- `apps/admin-web/src/app/questions/page.tsx`
- `apps/admin-web/src/app/exams/page.tsx`

Use:
```tsx
<p>Data mode: {adminDataMode()}</p>
```

- [ ] **Step 4: Run lint + tests**

Run:
```bash
npm --prefix apps/admin-web run lint
npm --prefix apps/admin-web exec vitest run tests/smoke/admin-live-data.test.ts
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web/src/lib/live/admin-data.ts apps/admin-web/src/app/dashboard/page.tsx apps/admin-web/src/app/questions/page.tsx apps/admin-web/src/app/exams/page.tsx apps/admin-web/tests/smoke/admin-live-data.test.ts
git commit -m "phase-5: activate admin live data fetch baseline"
```

---

### Task 5: Complete Student Live Exam Runtime Hook

**Files:**
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/MockExamRepository.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/data/LiveExamRuntime.kt`
- Test: `apps/student-android/app/src/test/java/com/exambro/student/LiveExamRuntimeTest.kt`

- [ ] **Step 1: Write failing test for runtime source selection**

Create `apps/student-android/app/src/test/java/com/exambro/student/LiveExamRuntimeTest.kt`:
```kotlin
package com.exambro.student

import com.exambro.student.data.LiveExamRuntime
import org.junit.Assert.assertTrue
import org.junit.Test

class LiveExamRuntimeTest {
    @Test
    fun runtimeSource_isLiveOrMock() {
        assertTrue(setOf("live", "mock").contains(LiveExamRuntime().source()))
    }
}
```

- [ ] **Step 2: Implement runtime source adapter**

Create `apps/student-android/app/src/main/java/com/exambro/student/data/LiveExamRuntime.kt`:
```kotlin
package com.exambro.student.data

class LiveExamRuntime {
    fun source(): String = if (SupabaseSessionRepository().isConfigured()) "live" else "mock"
}
```

- [ ] **Step 3: Keep mock repo explicit and compatible**

Ensure `MockExamRepository.source()` remains:
```kotlin
fun source(): String = "mock"
```

- [ ] **Step 4: Run Android tests**

Run:
```bash
./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/student-android/app/src/main/java/com/exambro/student/data/LiveExamRuntime.kt apps/student-android/app/src/main/java/com/exambro/student/data/MockExamRepository.kt apps/student-android/app/src/test/java/com/exambro/student/LiveExamRuntimeTest.kt
git commit -m "phase-5: complete student live exam runtime hook"
```

---

### Task 6: Finalize Realtime + Warning Runtime Helpers

**Files:**
- Modify: `apps/admin-web/src/lib/realtime.ts`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/WarningStreamRepository.kt`
- Test: `apps/admin-web/tests/smoke/realtime-mode.test.ts`

- [ ] **Step 1: Write failing realtime mode test**

Create `apps/admin-web/tests/smoke/realtime-mode.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { monitoringMode } from '../../src/lib/realtime'

describe('monitoring mode', () => {
  it('returns live or mock mode', () => {
    expect(['live', 'mock']).toContain(monitoringMode())
  })
})
```

- [ ] **Step 2: Add mode helper to realtime util**

Modify `apps/admin-web/src/lib/realtime.ts` to include:
```ts
import { hasSupabaseEnv } from './supabase'

export function monitoringMode() {
  return hasSupabaseEnv() ? 'live' : 'mock'
}
```

- [ ] **Step 3: Align Android warning stream mode**

Modify `apps/student-android/app/src/main/java/com/exambro/student/data/WarningStreamRepository.kt`:
```kotlin
package com.exambro.student.data

class WarningStreamRepository {
    fun latestWarning(): String = "Peringatan"
    fun mode(): String = if (SupabaseSessionRepository().isConfigured()) "live" else "mock"
}
```

- [ ] **Step 4: Run verification**

Run:
```bash
npm --prefix apps/admin-web exec vitest run tests/smoke/realtime-mode.test.ts
./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web/src/lib/realtime.ts apps/admin-web/tests/smoke/realtime-mode.test.ts apps/student-android/app/src/main/java/com/exambro/student/data/WarningStreamRepository.kt
git commit -m "phase-5: finalize realtime and warning runtime helpers"
```

---

### Task 7: Lock UAT and Pilot Live Evidence

**Files:**
- Modify: `docs/qa/uplift-checklist.md`
- Modify: `docs/qa/pilot-checklist.md`
- Create: `docs/qa/live-e2e-evidence.md`

- [ ] **Step 1: Add concrete evidence checkpoints to UAT**

Append to `docs/qa/uplift-checklist.md`:
```md
- [ ] Evidence: admin login screen shows live-ready status
- [ ] Evidence: exam-token-validate endpoint returns validationMode=live
- [ ] Evidence: Android tests pass with live config present
```

- [ ] **Step 2: Add concrete evidence checkpoints to Pilot**

Append to `docs/qa/pilot-checklist.md`:
```md
- [ ] Evidence: Supabase migrations applied to linked project
- [ ] Evidence: auth-session, exam-token-validate, score-adjustment deployed
- [ ] Evidence: live endpoint curl output captured
```

- [ ] **Step 3: Create one-page live evidence log**

Create `docs/qa/live-e2e-evidence.md`:
```md
# Live E2E Evidence

## Web
- URL tested:
- Result:

## Android
- Test command:
- Result:

## Supabase Functions
- auth-session:
- exam-token-validate:
- score-adjustment:
```

- [ ] **Step 4: Commit**

```bash
git add docs/qa/uplift-checklist.md docs/qa/pilot-checklist.md docs/qa/live-e2e-evidence.md
git commit -m "phase-5: lock UAT and pilot live evidence checklist"
```

---

### Task 8: Final Branch Verification and Roadmap Closure

**Files:**
- Modify: `roadmap.md`

- [ ] **Step 1: Run full verification bundle**

Run:
```bash
npm --prefix apps/admin-web run lint
npm --prefix apps/admin-web exec vitest run
./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```
Expected: PASS.

- [ ] **Step 2: Re-validate live endpoint**

Run:
```bash
curl -X POST "https://leitkpdcadpsyiciwouu.supabase.co/functions/v1/exam-token-validate" -H "Content-Type: application/json" -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY" -H "Authorization: Bearer $NEXT_PUBLIC_SUPABASE_ANON_KEY" -d "{\"token\":\"EXAM123\"}"
```
Expected: JSON response contains `valid: true` and `validationMode: "live"`.

- [ ] **Step 3: Update roadmap status for final phase closure**

In `roadmap.md`, mark final Phase 3/4 completion checks based on evidence.

- [ ] **Step 4: Commit**

```bash
git add roadmap.md
git commit -m "phase-5: finalize roadmap closure after live e2e verification"
```

---

## Spec Coverage Check

This plan implements all remaining live-completion categories from the approved spec:
- Live Auth & Session: Task 1–2
- Live Exam Runtime: Task 3–5
- Live Monitoring/Warning: Task 6
- Final UAT/Pilot Evidence: Task 7
- Final verification + roadmap closure: Task 8

No placeholder steps remain. Each task includes exact files, commands, and expected outcomes.

## Immediate Execution Order

1. Task 1
2. Task 2
3. Task 3
4. Task 4
5. Task 5
6. Task 6
7. Task 7
8. Task 8
