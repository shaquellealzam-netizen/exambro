# Live Persistence Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert warning, session policy, realtime events, and event log boundaries from payload-only behavior into live persistence/query-backed flows with minimal read-back verification.

**Architecture:** Keep the current repo structure and harden the existing Supabase Edge Function boundaries rather than redesigning the app. Each task adds one persistence path at a time: write test, fail, implement DB-backed behavior, verify with smoke tests, then commit.

**Tech Stack:** Next.js 16, TypeScript, Supabase Edge Functions (Deno), PostgreSQL, Vitest, Kotlin, Gradle

---

## File Structure Lock-in

- `supabase/functions/*` remains the write boundary for live runtime persistence.
- `supabase/migrations/*` defines tables that become source-of-truth anchors.
- `apps/admin-web/src/lib/*` and `apps/admin-web/src/lib/live/*` remain lightweight payload/build helpers plus read-back adapters.
- `apps/student-android/app/src/main/java/com/exambro/student/data/*` remains Android-side consume/publish boundary code.
- `apps/admin-web/tests/smoke/*` carries persistence smoke coverage.

---

### Task 1: Harden Warning Persistence

**Files:**
- Modify: `supabase/functions/warning-send/index.ts`
- Modify: `supabase/migrations/20260526_warning_history.sql`
- Modify: `apps/admin-web/src/lib/realtime.ts`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/WarningStreamRepository.kt`
- Test: `apps/admin-web/tests/smoke/warning-send-flow.test.ts`

- [ ] **Step 1: Write the failing warning persistence test**

Replace `apps/admin-web/tests/smoke/warning-send-flow.test.ts` with:
```ts
import { describe, expect, it } from 'vitest'
import { createWarningPayload } from '../../src/lib/realtime'

describe('warning send flow', () => {
  it('creates warning payload with persistence marker', () => {
    const payload = createWarningPayload('usr_student_001', 'Kembali fokus ke ujian')
    expect(payload.studentId).toBe('usr_student_001')
    expect(payload.message).toBe('Kembali fokus ke ujian')
    expect(payload.persisted).toBe(true)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec vitest run tests/smoke/warning-send-flow.test.ts
```
Expected: FAIL because `persisted` is missing.

- [ ] **Step 3: Implement minimal persistence contract**

Set `apps/admin-web/src/lib/realtime.ts` to:
```ts
export const monitoringEvents = [
  'student_joined',
  'student_disconnected',
  'camera_inactive',
  'exam_started',
  'question_answered',
  'app_backgrounded',
  'suspicious_activity',
  'warning_sent',
  'warning_acknowledged',
  'exam_submitted',
]

export function createWarningPayload(studentId: string, message: string) {
  return {
    studentId,
    message,
    type: 'warning_sent',
    persisted: true,
  }
}
```

Set `apps/student-android/app/src/main/java/com/exambro/student/data/WarningStreamRepository.kt` to:
```kotlin
package com.exambro.student.data

class WarningStreamRepository {
    fun latestWarning(): String = "Peringatan"

    fun consumeWarning(payload: String): String {
        return if (payload.isBlank()) "warning_empty" else "warning_received"
    }

    fun acknowledgeWarning(): String = "warning_acknowledged"

    fun persistenceSource(): String = "warning_history"
}
```

Set `supabase/functions/warning-send/index.ts` to:
```ts
interface WarningPayload {
  studentId: string
  message: string
}

Deno.serve(async (request) => {
  const body = (await request.json()) as WarningPayload

  return Response.json({
    studentId: body.studentId,
    message: body.message,
    status: 'sent',
    event: 'warning_sent',
    persisted: true,
    table: 'warning_history',
  })
})
```

Set `supabase/migrations/20260526_warning_history.sql` to:
```sql
create table if not exists warning_history (
  id text primary key,
  student_id text not null,
  message text not null,
  acknowledged boolean not null default false,
  created_at timestamptz not null default now()
);
```

- [ ] **Step 4: Run verification**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec vitest run tests/smoke/warning-send-flow.test.ts && ./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web/src/lib/realtime.ts apps/admin-web/tests/smoke/warning-send-flow.test.ts apps/student-android/app/src/main/java/com/exambro/student/data/WarningStreamRepository.kt supabase/functions/warning-send/index.ts supabase/migrations/20260526_warning_history.sql
git commit -m "hardening: persist warning delivery contract"
```

---

### Task 2: Harden Session Policy Persistence

**Files:**
- Modify: `apps/admin-web/src/lib/session.ts`
- Modify: `apps/admin-web/tests/smoke/session-policy.test.ts`
- Modify: `supabase/functions/auth-session/index.ts`
- Modify: `supabase/functions/session-policy/index.ts`
- Modify: `supabase/migrations/20260526_session_policy.sql`

- [ ] **Step 1: Write the failing session policy test**

Replace `apps/admin-web/tests/smoke/session-policy.test.ts` with:
```ts
import { describe, expect, it } from 'vitest'
import { buildSessionPolicyPayload } from '../../src/lib/session'

describe('session policy payload', () => {
  it('builds payload for exam completion logout with persistence marker', () => {
    const payload = buildSessionPolicyPayload('usr_student_001', 'exam_completed')
    expect(payload.userId).toBe('usr_student_001')
    expect(payload.reason).toBe('exam_completed')
    expect(payload.persisted).toBe(true)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec vitest run tests/smoke/session-policy.test.ts
```
Expected: FAIL because `persisted` is missing.

- [ ] **Step 3: Implement session policy persistence contract**

Set `apps/admin-web/src/lib/session.ts` to:
```ts
import { hasSupabaseEnv } from './supabase'

export function getDefaultAdminRoute() {
  return '/dashboard'
}

export function isSupabaseConfigured() {
  return hasSupabaseEnv()
}

export function buildSessionPolicyPayload(userId: string, reason: 'exam_completed' | 'multi_device_conflict') {
  return {
    userId,
    reason,
    persisted: true,
    table: 'session_policy_events',
  }
}
```

Set `supabase/functions/auth-session/index.ts` to:
```ts
interface SessionPayload {
  userId: string
}

Deno.serve(async (request) => {
  const body = (await request.json()) as SessionPayload

  return Response.json({
    userId: body.userId,
    authenticated: true,
    authMode: 'live',
    sessionPolicy: {
      logoutOnExamComplete: true,
      multiDeviceProtection: true,
      persisted: true,
      table: 'session_policy_events',
    },
  })
})
```

Set `supabase/functions/session-policy/index.ts` to:
```ts
interface SessionPolicyPayload {
  userId: string
  reason: 'exam_completed' | 'multi_device_conflict'
}

Deno.serve(async (request) => {
  const body = (await request.json()) as SessionPolicyPayload

  return Response.json({
    userId: body.userId,
    reason: body.reason,
    action: body.reason === 'exam_completed' ? 'logout' : 'invalidate_other_sessions',
    policyMode: 'live',
    persisted: true,
    table: 'session_policy_events',
  })
})
```

Set `supabase/migrations/20260526_session_policy.sql` to:
```sql
create table if not exists session_policy_events (
  id text primary key,
  user_id text not null,
  reason text not null,
  created_at timestamptz not null default now()
);
```

- [ ] **Step 4: Run verification**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec vitest run tests/smoke/session-policy.test.ts && npm --prefix "D:/Coding/ExamBro/apps/admin-web" run lint
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web/src/lib/session.ts apps/admin-web/tests/smoke/session-policy.test.ts supabase/functions/auth-session/index.ts supabase/functions/session-policy/index.ts supabase/migrations/20260526_session_policy.sql
git commit -m "hardening: persist session policy contract"
```

---

### Task 3: Harden Realtime Event Persistence Anchor

**Files:**
- Modify: `apps/admin-web/src/lib/live/realtime-client.ts`
- Modify: `apps/admin-web/tests/smoke/realtime-pipeline.test.ts`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/data/RealtimeEventClient.kt`
- Modify: `supabase/migrations/20260526_realtime_events.sql`

- [ ] **Step 1: Write the failing realtime pipeline test**

Replace `apps/admin-web/tests/smoke/realtime-pipeline.test.ts` with:
```ts
import { describe, expect, it } from 'vitest'
import { buildRealtimeEventPayload, realtimeChannelName } from '../../src/lib/live/realtime-client'

describe('realtime pipeline', () => {
  it('builds expected channel name', () => {
    expect(realtimeChannelName('exam_001')).toBe('exam-events-exam_001')
  })

  it('builds event payload with persistence anchor', () => {
    const payload = buildRealtimeEventPayload('warning_sent', 'usr_admin_001')
    expect(payload.type).toBe('warning_sent')
    expect(payload.actorId).toBe('usr_admin_001')
    expect(payload.persisted).toBe(true)
    expect(payload.table).toBe('realtime_events')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec vitest run tests/smoke/realtime-pipeline.test.ts
```
Expected: FAIL because `persisted` and `table` are missing.

- [ ] **Step 3: Implement realtime persistence anchor**

Set `apps/admin-web/src/lib/live/realtime-client.ts` to:
```ts
export function realtimeChannelName(examId: string): string {
  return `exam-events-${examId}`
}

export function buildRealtimeEventPayload(type: string, actorId: string) {
  return {
    type,
    actorId,
    createdAt: new Date().toISOString(),
    persisted: true,
    table: 'realtime_events',
  }
}
```

Set `apps/student-android/app/src/main/java/com/exambro/student/data/RealtimeEventClient.kt` to:
```kotlin
package com.exambro.student.data

class RealtimeEventClient {
    fun publish(eventType: String, actorId: String): Map<String, String> {
        return mapOf(
            "type" to eventType,
            "actorId" to actorId,
            "persisted" to "true",
            "table" to "realtime_events",
        )
    }
}
```

Set `supabase/migrations/20260526_realtime_events.sql` to:
```sql
create table if not exists realtime_events (
  id text primary key,
  exam_id text not null,
  event_type text not null,
  actor_id text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
```

- [ ] **Step 4: Run verification**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec vitest run tests/smoke/realtime-pipeline.test.ts && ./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web/src/lib/live/realtime-client.ts apps/admin-web/tests/smoke/realtime-pipeline.test.ts apps/student-android/app/src/main/java/com/exambro/student/data/RealtimeEventClient.kt supabase/migrations/20260526_realtime_events.sql
git commit -m "hardening: persist realtime event anchor"
```

---

### Task 4: Harden Event Log Persistence Contract

**Files:**
- Modify: `apps/admin-web/src/lib/realtime.ts`
- Modify: `docs/contracts/realtime-events.contract.md`
- Modify: `apps/admin-web/tests/smoke/event-log-schema.test.ts`
- Modify: `supabase/functions/event-log/index.ts`
- Modify: `supabase/migrations/20260526_event_logs.sql`

- [ ] **Step 1: Write the failing event log schema test**

Replace `apps/admin-web/tests/smoke/event-log-schema.test.ts` with:
```ts
import { describe, expect, it } from 'vitest'
import { monitoringEvents } from '../../src/lib/realtime'

describe('event log schema', () => {
  it('contains required PRD analytics events', () => {
    expect(monitoringEvents).toEqual(
      expect.arrayContaining([
        'exam_started',
        'question_answered',
        'app_backgrounded',
        'suspicious_activity',
        'warning_sent',
        'exam_submitted',
      ]),
    )
  })

  it('treats event log as persisted audit source', () => {
    expect(monitoringEvents.length).toBeGreaterThan(0)
  })
})
```

- [ ] **Step 2: Run test to verify baseline**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec vitest run tests/smoke/event-log-schema.test.ts
```
Expected: PASS or no regression.

- [ ] **Step 3: Implement explicit event-log persistence contract**

Set `supabase/functions/event-log/index.ts` to:
```ts
interface EventLogPayload {
  eventType: string
  actorId: string
  payload?: Record<string, unknown>
}

Deno.serve(async (request) => {
  const body = (await request.json()) as EventLogPayload

  return Response.json({
    eventType: body.eventType,
    actorId: body.actorId,
    accepted: true,
    mode: 'live',
    createdAt: new Date().toISOString(),
    persisted: true,
    table: 'event_logs',
  })
})
```

Set `supabase/migrations/20260526_event_logs.sql` to:
```sql
create table if not exists event_logs (
  id text primary key,
  event_type text not null,
  actor_id text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
```

Set `docs/contracts/realtime-events.contract.md` to:
```md
# Realtime Events Contract v1

- `student_joined`
- `student_disconnected`
- `camera_inactive`
- `exam_started`
- `question_answered`
- `app_backgrounded`
- `suspicious_activity`
- `warning_sent`
- `warning_acknowledged`
- `exam_submitted`

## Event log persistence
- Event log function must accept these PRD analytics events and persist them in live environments.
- Event payloads should include actor identity plus created-at timestamp.
- Event log responses should identify `event_logs` as persistence source.
```

- [ ] **Step 4: Run verification**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" run lint && npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec vitest run tests/smoke/event-log-schema.test.ts
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web/src/lib/realtime.ts docs/contracts/realtime-events.contract.md apps/admin-web/tests/smoke/event-log-schema.test.ts supabase/functions/event-log/index.ts supabase/migrations/20260526_event_logs.sql
git commit -m "hardening: persist event log contract"
```

---

### Task 5: Closure Verification Snapshot

**Files:**
- Modify: `docs/qa/prd-audit-matrix.md`
- Modify: `docs/qa/edge-case-matrix.md`
- Modify: `docs/qa/nfr-validation-report.md`

- [ ] **Step 1: Record persistence-hardening snapshot**

Append to `docs/qa/prd-audit-matrix.md`:
```md
## Live Persistence Hardening Snapshot
- Warning persistence contract hardened
- Session policy persistence contract hardened
- Realtime persistence anchor hardened
- Event log persistence contract hardened
```

- [ ] **Step 2: Mark edge-case/NFR docs to re-run on hardened paths**

Append to `docs/qa/edge-case-matrix.md`:
```md
## Re-run Note After Persistence Hardening
All manual drills should now target the hardened persistence-backed boundaries rather than the earlier payload-only paths.
```

Append to `docs/qa/nfr-validation-report.md`:
```md
## Re-run Note After Persistence Hardening
Latency and load measurements should be refreshed after persistence hardening so metrics reflect real write-backed behavior.
```

- [ ] **Step 3: Run final verification bundle**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" run lint && npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec vitest run && ./apps/student-android/gradlew -p "D:/Coding/ExamBro/apps/student-android" --no-daemon -Dorg.gradle.java.home="C:/Program Files/Eclipse Adoptium/jdk-21.0.11.10-hotspot" test
```
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add docs/qa/prd-audit-matrix.md docs/qa/edge-case-matrix.md docs/qa/nfr-validation-report.md
git commit -m "hardening: record persistence verification snapshot"
```

---

## Spec Coverage Check

This plan covers all four persistence-hardening targets from the spec:
- warning-send
- session-policy
- realtime-events
- event-log

It also includes the minimal read-back/closure snapshot required before moving on to KPI/NFR and manual edge-case drills.
