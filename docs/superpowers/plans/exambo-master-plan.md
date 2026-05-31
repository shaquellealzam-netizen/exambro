# ExamBro Full Implementation Master Plan

> **For agentic workers:** Each phase has its own plan file. Read the phase plan before starting that phase. Phases are ordered by dependency — complete earlier phases first.

**Goal:** Build the complete ExamBro CBT platform across 5 phases.

**Architecture:** Supabase (Database + Edge Functions + Realtime) as the central backend connecting Student Android App and Admin Web.

**Phase Dependency Graph:**
```
Phase 1 (Supabase Foundation)
    ├── Required by: Phase 2
    ├── Required by: Phase 3
    ├── Required by: Phase 4
    └── Required by: Phase 5

Phase 2 (Admin Web Core)
    ├── Independent after Phase 1
    └── Unblocks: Phase 4 (admin monitoring UI)

Phase 3 (Student Android Core)
    ├── Independent after Phase 1
    └── Unblocks: Phase 4 (student warning receive)

Phase 4 (Realtime Integration)
    ├── Requires: Phase 2 + Phase 3
    └── Unblocks: Phase 5

Phase 5 (Grading & Export)
    └── Requires: Phase 2 + Phase 3 + Phase 4
```

---

## Phase Plan Files

| Plan File | Phase | Gate |
|---|---|---|
| `exambo-phase1-supabase-foundation.md` | Phase 1: Database + Edge Functions | **Start here** |
| `exambo-phase2-admin-web-core.md` | Phase 2: Admin Web auth + CRUD + monitoring | Requires Phase 1 |
| `exambo-phase3-student-android-core.md` | Phase 3: Student Android exam flow | Requires Phase 1 |
| `exambo-phase4-realtime-integration.md` | Phase 4: Warning + camera streaming | Requires Phase 2 + Phase 3 |
| `exambo-phase5-grading-export.md` | Phase 5: Grading + export | Requires Phase 2 + Phase 3 + Phase 4 |

---

## Phase 1: Supabase Foundation

**Start with this phase.** All other phases depend on the database schema and Edge Functions.

**Files to create/modify:**
- `supabase/migrations/001_create_tables.sql`
- `supabase/functions/auth-session/index.ts`
- `supabase/functions/session-policy/index.ts`
- `supabase/functions/load-soal/index.ts`
- `supabase/functions/submit-jawaban/index.ts`
- `supabase/functions/warning-send/index.ts`
- `supabase/functions/event-log/index.ts`
- `supabase/functions/grading-auto/index.ts`
- `apps/admin-web/tests/smoke/supabase-tables.test.ts`
- `apps/admin-web/tests/smoke/edge-functions.test.ts`

**Smoke test commands:**
```bash
# After schema migration
psql $DATABASE_URL -f supabase/migrations/001_create_tables.sql

# After Edge Functions deployment
supabase functions serve auth-session --env-file .env.local
```

---

## Phase 2: Admin Web Core

**Start after Phase 1 completes.** Build the admin panel for teachers.

**Files to create/modify:**
- `apps/admin-web/src/app/login/page.tsx`
- `apps/admin-web/src/lib/auth.ts` (upgrade mock → live)
- `apps/admin-web/src/lib/admin-routes.ts`
- `apps/admin-web/src/app/dashboard/page.tsx`
- `apps/admin-web/src/app/monitoring/page.tsx`
- `apps/admin-web/src/app/monitoring/student/[id]/page.tsx`
- `apps/admin-web/src/app/exams/page.tsx`
- `apps/admin-web/src/app/exams/new/page.tsx`
- `apps/admin-web/src/app/questions/page.tsx`
- `apps/admin-web/src/app/questions/new/page.tsx`
- `apps/admin-web/src/components/ui/warning-send-button.tsx`
- `apps/admin-web/src/components/ui/camera-grid-view.tsx`

**Smoke test commands:**
```bash
npm --prefix apps/admin-web run lint
npm --prefix apps/admin-web exec -- vitest run
```

---

## Phase 3: Student Android Core

**Start after Phase 1 completes.** Build the Android app for students.

**Files to create/modify:**
- `apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt`
- `apps/student-android/app/src/main/java/com/exambro/student/data/LiveExamRepository.kt`
- `apps/student-android/app/src/main/java/com/exambro/student/data/AnswerAutosaveService.kt`
- `apps/student-android/app/src/main/java/com/exambro/student/ui/TokenEntryScreen.kt`
- `apps/student-android/app/src/main/java/com/exambro/student/ui/ExamShellScreen.kt`
- `apps/student-android/app/src/main/java/com/exambro/student/ui/CameraPermissionScreen.kt`
- `apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionMcqScreen.kt`
- `apps/student-android/app/src/main/java/com/exambro/student/ui/QuestionEssayScreen.kt`
- `apps/student-android/app/src/main/java/com/exambro/student/ui/WarningOverlayScreen.kt`
- `apps/student-android/app/src/main/java/com/exambro/student/ui/ResultScreen.kt`
- `apps/student-android/app/src/main/java/com/exambro/student/security/SecureExamController.kt`

**Smoke test commands:**
```bash
cd apps/student-android
./gradlew assembleDebug
./gradlew test
```

---

## Phase 4: Realtime Integration

**Start after Phase 2 + Phase 3 complete.** Connect admin and student with realtime events.

**Files to create/modify:**
- `apps/admin-web/src/lib/realtime.ts` (upgrade mock → live)
- `apps/admin-web/src/lib/live/realtime-client.ts` (upgrade mock → live)
- `apps/admin-web/src/lib/live/admin-core-services.ts` (upgrade mock → live)
- `apps/admin-web/src/lib/live/streaming-view.ts`
- `apps/admin-web/src/app/monitoring/stream/page.tsx`
- `apps/admin-web/src/app/rbac/page.tsx`
- `apps/student-android/app/src/main/java/com/exambro/student/security/SecureExamController.kt` (add realtime warning receive)
- `supabase/functions/stream-session-token/index.ts`

**Smoke test commands:**
```bash
npm --prefix apps/admin-web run lint
# Manual test: open monitoring page + send warning → verify student receives
```

---

## Phase 5: Grading & Export

**Start after Phase 2 + Phase 3 + Phase 4 complete.** Auto-grade MCQ, manual grade essay, export results.

**Files to create/modify:**
- `supabase/functions/grading-auto/index.ts`
- `apps/admin-web/src/lib/grading.ts` (upgrade mock → live)
- `apps/admin-web/src/app/grading/page.tsx`
- `apps/admin-web/src/app/grading/essay/page.tsx`
- `apps/admin-web/src/app/grading/formula/page.tsx`
- `apps/admin-web/src/app/export/page.tsx`
- `apps/student-android/app/src/main/java/com/exambro/student/ui/ResultScreen.kt` (upgrade mock → live data)

**Smoke test commands:**
```bash
npm --prefix apps/admin-web run lint
npm --prefix apps/admin-web exec -- vitest run
```

---

## Getting Started

1. Read `exambo-phase1-supabase-foundation.md`
2. Execute Phase 1 tasks in order
3. After Phase 1 passes verification, proceed to Phase 2 and Phase 3 in parallel (they are independent after Phase 1)
4. After Phase 2 + Phase 3 pass, proceed to Phase 4
5. After Phase 4 passes, proceed to Phase 5