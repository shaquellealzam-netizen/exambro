# PRD-Complete Full-Stack Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menyelesaikan seluruh scope in-scope `PRD.md` end-to-end, termasuk frontend web/android, backend Supabase, auth/session policy, realtime WebSocket, streaming media server, Redis, security controls, analytics eventing, edge-case handling, NFR validation, dan rollout readiness.

**Architecture:** Sistem dibangun sebagai tiga lapisan: (1) app layer (Admin Web + Student Android), (2) Supabase core (Auth, DB, Edge Functions, Realtime), (3) realtime media layer (WebRTC + LiveKit default). Redis dipakai untuk state/cache jalur monitoring-warning agar latensi stabil.

**Tech Stack:** Next.js 16, TypeScript, Kotlin, Supabase Auth/DB/Edge Functions/Realtime, Redis, WebRTC, LiveKit, Vitest, JUnit, Gradle

---

## PRD Coverage Matrix (Explicit)

- FR-1..FR-4 Authentication + session policy: Task 1–2, 10
- FR-5..FR-12 Exam runtime (MCQ/essay/timer/autosave/submit/random/token): Task 3–4
- FR-13..FR-17 Secure browser/runtime enforcement: Task 5
- FR-18..FR-21 Camera monitoring and camera-disabled detection: Task 6–8, 13
- FR-22..FR-25 Warning delivery + fullscreen warning + history: Task 7, 11
- FR-26..FR-30 Grading, KKM, manual essay grading, formula adjustment, result: Task 9, 12
- Admin panel in-scope modules (CRUD/import/jadwal/monitoring/export/RBAC): Task 9, 12
- RBAC role set (`Super Admin`, `School Admin`, `Guru`, `Proctor/Pengawas`, `Operator`): Task 9, 10
- Realtime/WebSocket + Redis + media server: Task 7, 8, 11, 13
- Analytics/logging events: Task 14
- Edge cases: Task 15
- NFR + rollout phases + pilot/public readiness + KPI instrumentation: Task 16–19

## Additional PRD-to-Plan Notes

- Business goals and success metrics need implementation-facing instrumentation rather than direct feature work.
- Out-of-scope items in PRD remain intentionally unplanned: offline sync, AI proctoring, iOS.
- Open-question decisions from PRD are treated as constraints: no offline sync, no teacher submit override, results shown after submit, audio/video questions enabled.
- Default media server implementation target is **LiveKit**; `Janus` and `mediasoup` stay documented alternatives, not parallel implementation targets.
- Database layer remains PostgreSQL via Supabase and is covered through migrations, live repositories, and rollout validation tasks.

---

## PRD Audit Checklist

This plan must explicitly satisfy these non-FR PRD sections:
- Business goals tracked through KPI/rollout instrumentation
- User goals validated through end-to-end UAT flows
- Success metrics measured and written to evidence artifacts
- RBAC role matrix validated against actual live permissions
- Technical architecture layers (Auth, Edge Functions, Database, Realtime, WebRTC SFU/media server, Redis) all implemented or validated
- Security requirements (HTTPS, stream security, token expiration, anti multi-login, activity logging) all implemented or evidenced
- Rollout phases (internal test, 100-student simulation, pilot school, multi-school beta, public release gate) all represented in rollout tasks
- Timeline is not implemented as code, but sequencing and task decomposition must support the order implied by the PRD

---

### Task 0: Lock PRD audit baseline

**Files:**
- Modify: `docs/superpowers/plans/2026-05-25-prd-complete-full-stack-plan.md`
- Create: `docs/qa/prd-audit-matrix.md`

- [ ] Create `docs/qa/prd-audit-matrix.md` with sections for:
  - Business goals
  - User goals
  - Success metrics
  - FR-1..FR-30
  - Security requirements
  - Analytics events
  - Edge cases
  - Rollout phases
- [ ] For each section, list the corresponding implementation tasks from this plan.
- [ ] Commit: `phase-6: lock prd audit baseline`

---

### Task 1: Complete Live Auth for Admin Web

**Files:**
- Modify: `apps/admin-web/src/app/login/page.tsx`
- Modify: `apps/admin-web/src/lib/supabase.ts`
- Create: `apps/admin-web/src/lib/auth/live-auth.ts`
- Create: `apps/admin-web/tests/smoke/admin-live-auth.test.ts`

---

### Task 1: Complete Live Auth for Admin Web

**Files:**
- Modify: `apps/admin-web/src/app/login/page.tsx`
- Modify: `apps/admin-web/src/lib/supabase.ts`
- Create: `apps/admin-web/src/lib/auth/live-auth.ts`
- Create: `apps/admin-web/tests/smoke/admin-live-auth.test.ts`

- [ ] Implement real sign-in/out flow with Supabase Auth client.
- [ ] Add route-level guard for admin pages based on live session.
- [ ] Add smoke tests for configured/unconfigured/live-session states.
- [ ] Verify: `npm --prefix apps/admin-web run lint && npm --prefix apps/admin-web exec vitest run tests/smoke/admin-live-auth.test.ts`
- [ ] Commit: `phase-6: complete admin web live auth flow`

---

### Task 2: Complete Live Auth for Student Android

**Files:**
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/SupabaseSessionRepository.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/data/StudentAuthService.kt`
- Create: `apps/student-android/app/src/test/java/com/exambro/student/StudentLiveAuthTest.kt`

- [ ] Implement email/password login via Supabase auth endpoint/client boundary.
- [ ] Implement session validation + logout after exam.
- [ ] Add test for login state transitions and auth mode behavior.
- [ ] Verify: `./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test`
- [ ] Commit: `phase-6: complete student android live auth flow`

---

### Task 3: Complete Live Exam Runtime Core (Token → Questions → Autosave → Submit)

**Files:**
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/ExamTokenService.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/data/LiveExamRepository.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/data/AnswerAutosaveService.kt`
- Create: `apps/student-android/app/src/test/java/com/exambro/student/LiveExamRuntimeFlowTest.kt`

- [ ] Wire exam token validation to deployed Supabase function response.
- [ ] Load exam/questions from live data source.
- [ ] Implement autosave and submit boundaries with explicit retry policy.
- [ ] Add tests for valid/invalid token and autosave/submit transitions.
- [ ] Verify Android unit tests pass.
- [ ] Commit: `phase-6: complete student live exam runtime flow`

---

### Task 4: Add Timer, Randomization, and Audio/Video Question Support

**Files:**
- Create: `apps/student-android/app/src/main/java/com/exambro/student/exam/ExamTimer.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/exam/QuestionRandomizer.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/exam/MediaQuestionRenderer.kt`
- Create: `apps/student-android/app/src/test/java/com/exambro/student/ExamTimerRandomMediaTest.kt`

- [ ] Implement realtime countdown timer behavior.
- [ ] Implement random question and random option ordering.
- [ ] Implement media question rendering boundary for audio/video question.
- [ ] Add tests for timer decrement, randomization determinism boundary, media fallback states.
- [ ] Verify Android tests pass.
- [ ] Commit: `phase-6: add timer randomization and media question support`

---

### Task 5: Enforce Secure Exam Runtime on Android (Fullscreen/Screenshot/Split/CopyPaste/AppSwitch)

**Files:**
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/MainActivity.kt`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/security/SecureExamController.kt`
- Create: `apps/student-android/app/src/test/java/com/exambro/student/SecureExamEnforcementTest.kt`

- [ ] Implement runtime hooks: app background detection, fullscreen enforcement boundary, screenshot/splitscreen restriction checks.
- [ ] Implement copy/paste restriction hook for exam views.
- [ ] Emit suspicious activity events to monitoring pipeline boundary.
- [ ] Add tests for controller policy decisions.
- [ ] Verify Android tests pass.
- [ ] Commit: `phase-6: enforce android secure exam runtime`

---

### Task 6: Enforce Camera Required + Camera Disabled Detection

**Files:**
- Create: `apps/student-android/app/src/main/java/com/exambro/student/monitoring/CameraRequirementGuard.kt`
- Create: `apps/student-android/app/src/test/java/com/exambro/student/CameraRequirementGuardTest.kt`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/WarningStreamRepository.kt`

- [ ] Implement guard for camera required state before and during exam.
- [ ] Implement camera-disabled detection event mapping.
- [ ] Add tests for permission denied/camera off transitions.
- [ ] Verify Android tests pass.
- [ ] Commit: `phase-6: enforce camera required and disabled detection`

---

### Task 7: Build Warning Delivery End-to-End (Admin → Student) + History

**Files:**
- Modify: `apps/admin-web/src/app/monitoring/page.tsx`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/WarningStreamRepository.kt`
- Create: `supabase/functions/warning-send/index.ts`
- Create: `supabase/migrations/20260526_warning_history.sql`
- Create: `apps/admin-web/tests/smoke/warning-send-flow.test.ts`

- [ ] Add admin action to send warning payload.
- [ ] Add warning persistence and delivery boundary.
- [ ] Add student warning consume/ack boundary.
- [ ] Validate warning history write/read behavior.
- [ ] Verify with function deploy + smoke test.
- [ ] Commit: `phase-6: complete warning delivery and history`

---

### Task 8: Complete Camera Streaming Runtime + Admin Stream View

**Files:**
- Create: `apps/student-android/app/src/main/java/com/exambro/student/streaming/CameraStreamPublisher.kt`
- Create: `apps/admin-web/src/lib/live/streaming-view.ts`
- Create: `apps/admin-web/src/app/monitoring/stream/page.tsx`
- Create: `apps/student-android/app/src/test/java/com/exambro/student/CameraStreamPublisherTest.kt`

- [ ] Implement Android camera publish boundary for WebRTC session.
- [ ] Implement admin stream-view subscribe boundary.
- [ ] Add tests for publisher lifecycle state.
- [ ] Verify Android tests + web lint/tests.
- [ ] Commit: `phase-6: complete camera streaming runtime hooks`

---

### Task 9: Complete Admin Core Modules Live (CRUD Soal, Import Excel, Jadwal, KKM, Export, RBAC)

**Files:**
- Modify: `apps/admin-web/src/app/questions/page.tsx`
- Modify: `apps/admin-web/src/app/questions/new/page.tsx`
- Modify: `apps/admin-web/src/app/exams/page.tsx`
- Modify: `apps/admin-web/src/app/exams/new/page.tsx`
- Modify: `apps/admin-web/src/app/rbac/page.tsx`
- Create: `apps/admin-web/src/lib/live/admin-core-services.ts`
- Create: `apps/admin-web/tests/smoke/admin-core-live.test.ts`

- [ ] Wire question CRUD to live DB boundaries.
- [ ] Wire import soal excel boundary and parse validation.
- [ ] Wire exam scheduling and KKM management live persistence.
- [ ] Wire RBAC management page to live role data boundaries.
- [ ] Wire export result boundary to live dataset retrieval.
- [ ] Verify lint + smoke test.
- [ ] Commit: `phase-6: complete admin core modules live`

---

### Task 10: Enforce Session Invalidation + Multi-Device Login Policy

**Files:**
- Modify: `supabase/functions/auth-session/index.ts`
- Create: `supabase/functions/session-policy/index.ts`
- Create: `supabase/migrations/20260526_session_policy.sql`
- Create: `apps/admin-web/tests/smoke/session-policy.test.ts`

- [ ] Implement session invalidation policy boundary after exam completion.
- [ ] Implement multi-device conflict resolution policy boundary.
- [ ] Add test for policy response semantics.
- [ ] Deploy auth/session functions.
- [ ] Commit: `phase-6: enforce session invalidation and multi-device policy`

---

### Task 11: Complete Supabase Realtime/WebSocket Event Pipeline

**Files:**
- Create: `supabase/migrations/20260526_realtime_events.sql`
- Create: `apps/admin-web/src/lib/live/realtime-client.ts`
- Create: `apps/student-android/app/src/main/java/com/exambro/student/data/RealtimeEventClient.kt`
- Create: `apps/admin-web/tests/smoke/realtime-pipeline.test.ts`

- [ ] Define live event table/channel contract for exam events.
- [ ] Wire web realtime subscribe to monitoring updates.
- [ ] Wire android event publish/subscribe boundaries.
- [ ] Validate pipeline with integration smoke test.
- [ ] Commit: `phase-6: complete realtime websocket event pipeline`

---

### Task 12: Complete Grading Live Path (Auto + Manual Essay + Formula Adjustment + Result)

**Files:**
- Modify: `supabase/functions/score-adjustment/index.ts`
- Modify: `apps/admin-web/src/app/grading/page.tsx`
- Create: `apps/admin-web/src/app/grading/essay/page.tsx`
- Create: `apps/admin-web/tests/smoke/grading-live-complete.test.ts`

- [ ] Wire objective auto grading live.
- [ ] Wire manual essay grading live.
- [ ] Wire formula adjustment with cap<=100 and auditability.
- [ ] Ensure result display path for students reflects final score.
- [ ] Verify lint + tests.
- [ ] Commit: `phase-6: complete grading live path including manual essay`

---

### Task 13: Integrate Media Server (LiveKit default) + Stream Session Mapping

**Files:**
- Create: `docs/infra/media-server-livekit.md`
- Create: `supabase/functions/stream-session-token/index.ts`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/streaming/CameraStreamPublisher.kt`
- Modify: `apps/admin-web/src/lib/live/streaming-view.ts`

- [ ] Add media session token function for publisher/subscriber.
- [ ] Map exam session IDs to media room IDs.
- [ ] Document LiveKit runtime setup and env requirements.
- [ ] Validate join/publish/subscribe handshake with manual checklist.
- [ ] Commit: `phase-6: integrate livekit media session mapping`

---

### Task 14: Implement Analytics & Activity Logging Events from PRD

**Files:**
- Modify: `docs/contracts/realtime-events.contract.md`
- Create: `supabase/migrations/20260526_event_logs.sql`
- Create: `supabase/functions/event-log/index.ts`
- Create: `apps/admin-web/tests/smoke/event-log-schema.test.ts`

- [ ] Implement logging boundaries for events:
  - `exam_started`
  - `question_answered`
  - `app_backgrounded`
  - `suspicious_activity`
  - `warning_sent`
  - `exam_submitted`
- [ ] Validate event payload schema and persistence.
- [ ] Deploy event-log function.
- [ ] Commit: `phase-6: implement analytics and activity logging events`

---

### Task 15: Edge Case Reliability Matrix Execution

**Files:**
- Create: `docs/qa/edge-case-matrix.md`
- Modify: `docs/qa/uplift-checklist.md`

- [ ] Add and execute explicit scenarios from PRD edge cases:
  - internet terputus
  - kamera mati
  - permission kamera ditolak
  - device restart
  - app crash
  - peringatan gagal terkirim
  - video soal gagal load
  - server overload
- [ ] Record expected vs observed behavior and mitigation.
- [ ] Commit: `phase-6: execute edge-case reliability matrix`

---

### Task 16: NFR Validation (Performance, Latency, Android Support, HTTPS, Scaling)

**Files:**
- Create: `docs/qa/nfr-validation-report.md`
- Create: `docs/qa/load-test-summary.md`

- [ ] Measure and record:
  - submit success rate
  - load soal latency
  - warning latency
  - camera delay
  - crash behavior evidence
- [ ] Validate Android 8+ compatibility matrix sample.
- [ ] Validate HTTPS usage and stream security assumptions.
- [ ] Document horizontal scaling assumptions/limits.
- [ ] Commit: `phase-6: validate nfr targets and scaling assumptions`

---

### Task 17: Rollout Phase Validation (Internal → Pilot → Multi-school Beta → Public)

**Files:**
- Create: `docs/qa/rollout-readiness.md`
- Modify: `docs/qa/pilot-checklist.md`

- [ ] Add rollout gates aligned to PRD phase plan.
- [ ] Record evidence for internal simulation (including 100-student simulation target).
- [ ] Define pass/fail criteria per rollout phase.
- [ ] Commit: `phase-6: lock rollout phase readiness gates`

---

### Task 18: KPI and Success Metrics Instrumentation Closure

**Files:**
- Create: `docs/qa/kpi-metrics-evidence.md`
- Modify: `docs/qa/nfr-validation-report.md`

- [ ] Add evidence table for PRD success metrics:
  - crash rate < 1%
  - submit success > 99%
  - load soal < 2 detik
  - warning latency < 2 detik
  - camera delay < 3 detik
  - concurrent users 1000+
- [ ] Record measurement method per metric.
- [ ] Mark each metric as pass/fail with evidence link.
- [ ] Commit: `phase-6: close prd success metrics instrumentation`

---

### Task 19: Final PRD Closure and Roadmap Sync

**Files:**
- Modify: `roadmap.md`
- Modify: `docs/superpowers/plans/2026-05-25-frontend-first-master-plan.md`
- Modify: `docs/superpowers/specs/2026-05-25-prd-complete-live-finalization-design.md`
- Modify: `docs/qa/prd-audit-matrix.md`

- [ ] Mark completion only for requirements with verified evidence.
- [ ] Ensure every PRD section has mapping row in `docs/qa/prd-audit-matrix.md`.
- [ ] Add explicit note for any remaining out-of-scope/future items (if any).
- [ ] Run full verification bundle:
```bash
npm --prefix apps/admin-web run lint
npm --prefix apps/admin-web exec vitest run
./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```
- [ ] Commit: `phase-6: finalize prd-complete closure tracking`

---

## Immediate Execution Order

1. Task 0
2. Task 1
3. Task 2
4. Task 3
5. Task 4
6. Task 5
7. Task 6
8. Task 7
9. Task 8
10. Task 9
11. Task 10
12. Task 11
13. Task 12
14. Task 13
15. Task 14
16. Task 15
17. Task 16
18. Task 17
19. Task 18
20. Task 19
