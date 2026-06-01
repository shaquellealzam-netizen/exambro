# Live Persistence Hardening Design

## Context

Setelah Phase 5 Task 0–19 selesai, risiko terbesar yang tersisa bukan lagi kekurangan surface area fitur, tetapi fakta bahwa beberapa boundary penting masih berada di level stub payload. Ini berbahaya karena:
- flow terlihat hidup dari test/smoke layer,
- tetapi data belum benar-benar persisted/query live,
- sehingga KPI/NFR dan edge-case drill berisiko mengukur sistem yang belum nyata.

Sub-slice ini fokus memperbaiki hal itu lebih dulu sebelum lanjut ke metrik dan manual drills.

## Scope

Sub-slice ini mencakup empat jalur yang paling kritis untuk integritas sistem live:
1. `warning-send`
2. `session-policy`
3. `realtime-events`
4. `event-log`

Out of scope untuk sub-slice ini:
- media streaming optimization
- load/concurrency measurement final
- manual edge-case drill execution
- auth UX redesign

## Goal

Mengubah boundary-level behavior menjadi persistence/query live end-to-end sehingga event penting benar-benar ditulis ke database dan bisa dibaca kembali oleh jalur monitoring/admin.

## Problems to Eliminate

### 1. Warning flow masih payload-only
Function `warning-send` saat ini mengembalikan respons sukses, tetapi belum ada jaminan write-read loop ke tabel history yang dipakai sebagai source of truth.

### 2. Session policy belum punya persistence trail nyata
`session-policy` sudah punya boundary response, tetapi belum menulis audit trail yang bisa dipakai untuk investigasi logout paksa atau multi-device conflict.

### 3. Realtime pipeline belum punya persistence anchor
Realtime payload sudah bisa dibentuk, tetapi belum ada jalur yang jelas dari publish event ke data yang bisa diaudit/diquery.

### 4. Event log belum menjadi pusat audit nyata
Event log function menerima payload, tetapi belum menjadi persistence endpoint yang menutup requirement activity logging secara nyata.

## Recommended Approach

### Approach A — Minimal persistence hardening (recommended)
Tambahkan write-path live ke tabel yang sudah/mudah disiapkan, lalu tambahkan read-back/admin visibility minimal untuk membuktikan persistence bekerja.

**Why recommended:**
- cukup kecil untuk dieksekusi cepat,
- langsung menutup risiko “fake live behavior”,
- memberi pondasi benar untuk KPI/NFR dan drills berikutnya.

### Approach B — Full repository/data access layer first
Bangun abstraction layer lengkap untuk semua function dan admin pages sebelum menulis persistence.

**Tradeoff:** lebih rapi, tapi terlalu lambat untuk risiko paling mendesak.

### Approach C — Measure first, fix later
Langsung ukur KPI/NFR meskipun persistence belum lengkap.

**Tradeoff:** paling cepat terlihat, tapi hasilnya berpotensi misleading. Tidak direkomendasikan.

## Design

### A. Warning persistence
- `warning-send` harus menulis row ke `warning_history`.
- response tetap mengembalikan payload ringkas (`status`, `event`, `studentId`, `message`), tetapi berasal dari write sukses.
- admin side perlu read-back minimal untuk memastikan warning yang baru dikirim benar-benar muncul dari data source live.

### B. Session policy persistence
- `session-policy` harus menulis row ke `session_policy_events`.
- alasan `exam_completed` dan `multi_device_conflict` harus persisted.
- response tetap boleh sederhana, tapi harus mencerminkan row yang benar-benar tercatat.

### C. Realtime event persistence anchor
- `realtime_events` dipakai sebagai persistence anchor untuk event penting terkait exam lifecycle.
- web helper dan Android client tetap bisa membentuk payload ringan, tapi harus ada jalur backend/source-of-truth yang bisa menyimpan event-type, actor, exam, dan payload.

### D. Event log persistence
- `event-log` menjadi titik audit umum untuk event PRD:
  - `exam_started`
  - `question_answered`
  - `app_backgrounded`
  - `suspicious_activity`
  - `warning_sent`
  - `exam_submitted`
- setiap event harus ditulis ke `event_logs` dengan actor, payload, dan timestamp.

## Data Flow

### Warning
Admin UI → `warning-send` → insert `warning_history` → success response → admin read-back / student consume path

### Session policy
Auth/session trigger → `session-policy` → insert `session_policy_events` → response with applied action

### Realtime/event log
Web/Android event builder → persistence endpoint/write path → row inserted in `realtime_events` or `event_logs` → audit/query visibility

## Files Likely to Change

### Supabase
- `supabase/functions/warning-send/index.ts`
- `supabase/functions/session-policy/index.ts`
- `supabase/functions/event-log/index.ts`
- `supabase/functions/auth-session/index.ts` if session metadata needs alignment
- `supabase/migrations/20260526_warning_history.sql`
- `supabase/migrations/20260526_session_policy.sql`
- `supabase/migrations/20260526_realtime_events.sql`
- `supabase/migrations/20260526_event_logs.sql`

### Admin web
- `apps/admin-web/src/lib/realtime.ts`
- `apps/admin-web/src/lib/session.ts`
- `apps/admin-web/src/lib/live/realtime-client.ts`
- `apps/admin-web/src/app/monitoring/page.tsx` or nearby read-back surface
- smoke tests for warning/session/realtime/event-log

### Android
- `apps/student-android/app/src/main/java/com/exambro/student/data/WarningStreamRepository.kt`
- `apps/student-android/app/src/main/java/com/exambro/student/data/RealtimeEventClient.kt`

## Acceptance Criteria

Sub-slice dianggap selesai jika:
1. warning send menulis ke `warning_history` dan bisa dibaca kembali,
2. session policy menulis ke `session_policy_events`,
3. realtime/event log punya persistence source-of-truth nyata,
4. smoke tests diperbarui untuk membuktikan write-path, bukan hanya payload shape,
5. final verification bundle tetap pass setelah hardening.

## Testing Strategy

- tambah smoke/integration-level checks yang memverifikasi persistence contract,
- rerun `admin-web` lint + vitest suite,
- rerun Android unit tests,
- jika memungkinkan pada sub-slice ini, tambahkan satu read-back verification pada web helper/admin monitoring surface.

## Follow-up After This Sub-slice

Setelah persistence hardening selesai, urutan berikutnya tetap:
1. ukur KPI/NFR dengan data path yang sudah nyata,
2. lakukan manual edge-case drills pada sistem yang benar-benar persisted.
