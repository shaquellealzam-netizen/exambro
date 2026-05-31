# Phase 6 Closure A/B/C — Design Spec

## Context
Repo sudah punya live runtime evidence untuk:
- submit + load latency (100-student simulation)
- warning latency
- concurrency 1000+ (controlled harness)

Masih ada PRD closure blockers utama:
- crash rate evidence + crash/restart recovery behavior
- camera stream delay evidence (real media-path)
- edge-case drills (internet drop, device restart, app crash) butuh evidence operator yang konsisten

This spec defines Phase 6 closure work for:
- **A**: Android crash/restart resume path
- **B**: Camera/media delay evidence using self-host LiveKit via Docker Compose
- **C**: Manual drill evidence pack (JSON + Markdown artifacts)

## Goals
- Close PRD audit gaps with concrete evidence artifacts.
- Keep implementation incremental and aligned with current code patterns.

## Non-Goals
- Production-grade secure-browser enforcement beyond current simulation.
- Full proctor camera grid UI production design.
- Multi-region scaling.

## Alternatives considered (not selected)

### Approach 2 — Client-heavy resume state + LiveKit
**Ringkas:** Persist state lokal lebih lengkap (questions + answers + richer route state) supaya resume bisa instan dan minim backend roundtrip.

**Kelebihan:**
- UX resume cepat saat jaringan buruk.
- Lebih sedikit blocking call saat relaunch.

**Alasan tidak dipilih untuk Phase 6:**
- Risiko inkonsistensi tinggi terhadap source-of-truth backend (session status, submission state).
- Validasi/migrasi state lokal lebih kompleks.
- Menambah scope testing signifikan untuk edge-cases (stale cache, partial writes, schema drift).

### Approach 3 — Camera measurement via control-plane proxy only
**Ringkas:** Ukur hanya signalling/token/join timing tanpa real video publish/subscribe media-path.

**Kelebihan:**
- Paling cepat dibuat.
- Stabil dan ringan untuk CI.

**Alasan tidak dipilih untuk Phase 6:**
- Tidak cukup untuk menutup klaim PRD "camera stream delay < 3 detik" karena bukan real media-path.
- Bisa dipakai indikator teknis awal, tapi bukan evidence final untuk closure KPI camera delay.

---

## Selected approach
Spec ini mengeksekusi **Approach 1** sebagai jalur utama karena paling seimbang antara:
- fidelity evidence terhadap KPI PRD,
- kecepatan implementasi dalam repo saat ini,
- dan kontrol scope agar tetap dapat ditutup secara auditable.

---

---

## A) Android crash/restart resume (Recovery Screen + backend validate)

### User-approved intent
- After app crash/restart during an active exam:
  - show **Recovery Screen**
  - on user action, validate session with backend first
  - if active, resume exam with **full answer hydration**

### Persisted local data
Persist in Android `SharedPreferences`:
- `sessionId`
- `examId`
- `studentId`
- `endTime` (UX hint; backend is source of truth)
- `lastQuestionIndex`

Key prefix suggestion: `resume.*`.

### Resume flow
1. App launch
   - if no persisted resume → normal flow (Login → TokenEntry)
   - else → **Recovery Screen** (shows session info + actions)

2. Recovery Screen actions
   - **Lanjut ujian** → call backend `session-policy`
   - **Mulai ulang** → clear persisted resume pointer then route to TokenEntry

3. Backend validate (source of truth)
   - `active` and `now < end_time` → allow resume
   - `submitted` → go to Result
   - `ended/invalid` → go to TokenEntry with error message

4. Hydration after validation
   - call `load-soal?exam_id=...&session_id=...`
   - hydrate:
     - `questions` list
     - `answers` map from the returned question payload (backend already joins `answers` table)
   - set `currentQuestionIndex = lastQuestionIndex`
   - route to Exam

### Evidence requirements
- Unit test for persistence read/write + validator mapping.
- Manual drill step: kill app → relaunch → Recovery Screen → resume → answers visible.

---

## B) Camera/media delay evidence (LiveKit self-host + Docker Compose)

### User-approved intent
- Self-host media path using **LiveKit**.
- Environment: **Local Docker Compose**, designed to be run on VPS later.
- Metrics: **both**
  1) **TTFF** (time-to-first-frame)
  2) **steady-state delay**

### Components
- `docker-compose.yml` in repo (location proposed: `infra/livekit/docker-compose.yml`)
  - `livekit`
  - `redis`
  - optional `caddy` for TLS on VPS

### Token/signalling
- Supabase Edge Function `stream-session-token` is token issuer for LiveKit.

### TTFF measurement
- Android publisher sends `publish_started` timestamp via DataChannel.
- Admin subscriber records first frame render/play event and computes `ttff_ms`.
- Artifact output: JSON + Markdown with avg/p95 + pass/fail threshold `< 3000ms`.

### Steady-state delay measurement
Two-tier plan (explicit about fidelity):
- **Baseline (Phase 6 closure):** Android publisher sends periodic `frame_ts` ticks via DataChannel.
  - Admin computes `now_ms - frame_ts_ms` as **steady delay proxy**.
  - This is not per-video-frame timestamping, but it is a real end-to-end signalling+delivery timing proxy that can be repeated and graphed.
- **Optional upgrade (later):** true steady-state video delay requires embedding timestamps into video frames (overlay/render pipeline) and reading them back on admin, which is out of scope for quick closure unless explicitly required.

Artifact output: JSON + Markdown with avg/p95 + pass/fail threshold `< 3000ms`, clearly labelled as `proxy` unless optional upgrade implemented.

### Evidence artifacts
- `artifacts/camera-ttff-evidence.json` + `.md`
- `artifacts/camera-steady-delay-evidence.json` + `.md`

### Notes
- TURN/NAT traversal hardening is not required for Phase 6 closure in local environment.

---

## C) Manual drill closure pack (JSON + Markdown)

### User-approved intent
- For each drill, produce auditable artifacts:
  - JSON (structured)
  - Markdown (human summary)

### Drill types
- internet drop
- device restart
- app crash

### Artifacts
- `artifacts/manual-drill-internet-drop.json` + `.md`
- `artifacts/manual-drill-device-restart.json` + `.md`
- `artifacts/manual-drill-app-crash.json` + `.md`

### JSON schema (minimum fields)
- `generatedAt`
- `operator`
- `device`: model, androidVersion, buildType
- `examSession`: sessionId, examId, studentId
- `steps[]`: t0, t1, action, observed, pass
- `verdict`: pass/fail
- `notes`

### Operator workflow
1. Follow instructions in `docs/qa/manual-drill-closure-pack.md`.
2. Fill JSON template.
3. Run generator script to validate + write Markdown summary.

### Promotion rule
If artifact exists and verdict is pass:
- promote corresponding PRD matrix rows to `verified`.

---

## Acceptance criteria (Phase 6 closure)
- A implemented and validated via at least one crash/restart drill run.
- B produces TTFF + steady delay artifacts from real media-path (LiveKit) and updates PRD metrics.
- C produces JSON+MD artifacts for all three drills.
- `docs/qa/prd-audit-matrix.md` updated to reflect promoted evidence.

---

## Implementation handoff
After this spec is approved, next step is to generate an implementation plan via the writing-plans workflow.
