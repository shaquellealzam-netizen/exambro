# PRD Audit Matrix

Tujuan dokumen ini adalah memastikan **setiap bagian di `PRD.md`** punya:
1. task implementasi yang jelas,
2. evidence verifikasi,
3. status akhir yang bisa diaudit.

Gunakan dokumen ini saat menjalankan `phase-6` tasks dan saat final closure.

---

## Legend Status
- `planned` = sudah ada task di plan
- `in_progress` = sedang dikerjakan
- `verified` = implementasi + evidence sudah ada
- `partial` = ada evidence awal, tapi belum cukup untuk klaim production-grade/final
- `gap` = belum punya coverage yang memadai
- `out_of_scope` = memang di luar scope PRD aktif

---

## Remaining Live-Only Blockers

- Internet drop drill pack tersedia (template + sample artifact)
- Device restart drill pack tersedia (template)
- App crash drill pack tersedia (template)
- Full PRD closure masih bergantung pada evidence operator untuk device-restart + app-crash, plus pengukuran media-stream delay real

## Concurrency Evidence Snapshot

- Lightweight concurrency runner tersedia
- JSON + Markdown concurrency evidence artifacts tersedia
- QA docs terhubung ke concurrency evidence artifacts
- Gap tersisa: multi-user production-grade evidence masih diperlukan untuk closure penuh

## Production-Like Drill Snapshot

- Drill template tersedia
- Production-like timing runner tersedia
- Drill artifacts sudah dihasilkan dan dirujuk oleh dokumen QA
- Closure penuh masih butuh evidence load/concurrency yang lebih luas

## KPI/NFR Harness Snapshot

- Local baseline harness tersedia via `npm run measure:phase5:kpi`.
- Artifact output tersedia di `artifacts/kpi-phase5-baseline.json` dan `artifacts/kpi-phase5-summary.md`.
- Status metric sekarang bisa dinaikkan ke `partial` saat baseline tersedia, meskipun belum `verified` production-grade.

## Live Persistence Hardening Snapshot

- Warning persistence contract hardened (`warning-send` + warning payload marker)
- Session policy persistence contract hardened (`auth-session`/`session-policy` markers)
- Realtime event persistence anchor hardened (`realtime_events` marker)
- Event log persistence contract hardened (`event_logs` marker)

## Phase 5 Closure Snapshot

- Verification bundle status: **pass** (`admin-web` lint + vitest suite, Android unit tests)
- Phase 5 task execution status: Task 0–19 implemented in checklist tracking
- PRD closure status: **not closed yet** (remaining blockers below)

### Remaining Closure Blockers
- KPI metrics with numeric thresholds still pending final measured evidence:
  - crash rate
  - camera stream delay
- Edge-case matrix still has `manual-drill-pending` rows
- Crash/device-restart evidence masih bergantung pada operator drill karena Android belum punya persisted session-recovery telemetry yang cukup untuk promosi otomatis
- Rollout readiness gates masih butuh sign-off pilot / beta / public meskipun evidence simulasi 100 siswa sudah tersedia

## Section Audit

| PRD Section | Scope Item | Plan Task(s) | Evidence Target | Status |
|---|---|---|---|---|
| 1. Overview | Student App Android | Task 2, 3, 4, 5, 6, 8 | Android build/test + runtime validation | verified |
| 1. Overview | Admin Panel Web | Task 1, 9, 12 | Web lint/test + manual live flow | verified |
| 1. Overview | Product vision: secure + realtime + stable + measurable | Task 5, 7, 8, 14, 16, 18, 19 | UAT + NFR evidence | gap |
| 2. Background | Anti-cheating | Task 5, 6, 14, 15 | secure runtime + event logs + edge-case evidence | gap |
| 2. Background | Realtime monitoring | Task 7, 8, 11, 13 | warning + realtime + stream evidence | gap |
| 2. Background | Auto grading | Task 12 | grading live evidence | verified |
| 2. Background | Lightweight student usage | Task 4, 16 | load/perf evidence | gap |
| 2. Background | Large scale operation | Task 10, 16, 17, 18 | concurrency/scaling evidence | gap |
| 3. Problem Statement | Block app switching / supervision integrity | Task 5, 6, 7, 14, 15 | suspicious activity + warning evidence | gap |
| 4. Business Goals | 50 schools/year readiness | Task 17, 18, 19 | rollout readiness docs | gap |
| 4. Business Goals | Reduce paper exam usage | Task 3, 9, 12, 19 | live end-to-end flow evidence | gap |
| 4. Business Goals | Main CBT platform | Task 16, 17, 18, 19 | NFR + rollout evidence | gap |
| 4. User Goals Admin | Monitor kamera realtime | Task 8, 11, 13 | stream/grid monitoring evidence | gap |
| 4. User Goals Admin | Kirim warning langsung | Task 7 | warning delivery evidence | verified |
| 4. User Goals Admin | KKM management | Task 9, 12 | KKM live persistence + grading evidence | verified |
| 4. User Goals Admin | Formula adjustment adil | Task 12 | formula + audit evidence | verified |
| 4. User Goals Student | Ujian lancar | Task 3, 4, 15, 16 | runtime + edge-case + NFR evidence | gap |
| 4. User Goals Student | Pengalaman sederhana dan stabil | Task 4, 15, 16 | UX + crash/load evidence | gap |
| 4. User Goals Student | Hasil langsung tampil | Task 3, 12 | result flow evidence | verified |
| 5. Success Metrics | Crash rate <1% | Task 16, 18 | KPI evidence | gap |
| 5. Success Metrics | Submit >99% | Task 3, 16, 18 | KPI evidence | verified |
| 5. Success Metrics | Load soal <2 detik | Task 4, 16, 18 | KPI evidence | verified |
| 5. Success Metrics | Warning latency <2 detik | Task 7, 10, 16, 18 | KPI evidence | verified |
| 5. Success Metrics | Camera delay <3 detik | Task 8, 13, 16, 18 | KPI evidence | gap |
| 5. Success Metrics | 1000+ concurrent users | Task 10, 16, 17, 18 | load/scaling evidence | verified |

---

## In-Scope Feature Audit

### Student Android App

| PRD Item | Plan Task(s) | Evidence Target | Status |
|---|---|---|---|
| Login peserta via Supabase Auth | Task 2 | live auth evidence | verified |
| Token ujian | Task 3 | token validation live evidence | verified |
| Secure exam mode | Task 5 | secure runtime evidence | gap |
| Multiple choice | Task 3 | live exam runtime evidence | verified |
| Essay | Task 3, 12 | essay flow + manual grading evidence | verified |
| Timer countdown | Task 4 | timer test/evidence | verified |
| Autosave jawaban | Task 3 | autosave evidence | verified |
| Submit otomatis | Task 3 | auto-submit evidence | gap |
| Fullscreen lock | Task 5 | enforcement evidence | gap |
| Disable screenshot | Task 5 | enforcement evidence | gap |
| Disable split screen | Task 5 | enforcement evidence | gap |
| Deteksi perpindahan aplikasi | Task 5, 14 | event log evidence | gap |
| Kamera wajib aktif | Task 6 | camera-required evidence | gap |
| Realtime camera streaming | Task 8, 13 | stream evidence | gap |
| Audio/video question support | Task 4 | media question evidence | verified |
| Menerima notifikasi peringatan | Task 7 | warning receive evidence | verified |

### Admin Web Panel

| PRD Item | Plan Task(s) | Evidence Target | Status |
|---|---|---|---|
| Login admin/guru via Supabase Auth | Task 1 | live auth evidence | verified |
| Dashboard monitoring | Task 9, 11 | live admin module evidence | verified |
| CRUD soal | Task 9 | CRUD evidence | verified |
| Import soal excel | Task 9 | import evidence | verified |
| Jadwal ujian | Task 9 | scheduling evidence | verified |
| Monitoring realtime | Task 7, 11 | realtime monitoring evidence | verified |
| Live camera monitoring | Task 8, 11, 13 | stream/grid evidence | gap |
| Sistem notifikasi peringatan | Task 7 | warning evidence | verified |
| KKM management | Task 9, 12 | KKM evidence | verified |
| Auto grading | Task 12 | grading evidence | verified |
| Formula adjustment nilai | Task 12 | formula audit evidence | verified |
| Export hasil ujian | Task 9, 12 | export evidence | verified |
| RBAC management | Task 9, 10 | RBAC evidence | gap |

---

## RBAC Audit

| Role | Expected Capability | Plan Task(s) | Evidence Target | Status |
|---|---|---|---|---|
| Super Admin | Full access | Task 9, 10 | role/policy verification | gap |
| School Admin | Manage school & users | Task 9, 10 | role/policy verification | gap |
| Guru | Manage exam & monitoring | Task 1, 9, 10, 11, 12 | role/policy verification | gap |
| Proctor/Pengawas | Monitoring only | Task 7, 10, 11 | role/policy verification | gap |
| Operator | Input data & schedule | Task 9, 10 | role/policy verification | gap |

---

## Functional Requirements Audit

| FR ID | Requirement | Plan Task(s) | Evidence Target | Status |
|---|---|---|---|---|
| FR-1 | Login email/password via Supabase Auth | Task 1, 2 | live auth evidence | verified |
| FR-2 | Logout otomatis setelah ujian | Task 2, 10 | session invalidation evidence | verified |
| FR-3 | Pencegahan login multi-perangkat | Task 10 | session policy evidence | verified |
| FR-4 | RBAC via Supabase Auth + application policy | Task 9, 10 | RBAC evidence | gap |
| FR-5 | Multiple choice support | Task 3 | live exam evidence | verified |
| FR-6 | Essay support | Task 3, 12 | exam + grading evidence | verified |
| FR-7 | Timer countdown realtime | Task 4 | timer evidence | verified |
| FR-8 | Autosave jawaban | Task 3 | autosave evidence | verified |
| FR-9 | Submit otomatis | Task 3 | auto-submit evidence | gap |
| FR-10 | Random soal | Task 4 | randomization evidence | verified |
| FR-11 | Random pilihan jawaban | Task 4 | randomization evidence | verified |
| FR-12 | Token ujian wajib valid | Task 3 | token validation evidence | verified |
| FR-13 | Fullscreen lock | Task 5 | enforcement evidence | gap |
| FR-14 | Disable screenshot | Task 5 | enforcement evidence | gap |
| FR-15 | Disable split screen | Task 5 | enforcement evidence | gap |
| FR-16 | Deteksi perpindahan aplikasi | Task 5, 14 | activity event evidence | gap |
| FR-17 | Block copy paste | Task 5 | enforcement evidence | gap |
| FR-18 | Kamera wajib aktif | Task 6 | camera-required evidence | gap |
| FR-19 | Realtime camera stream | Task 8, 13 | stream evidence | gap |
| FR-20 | Multiple camera grid view | Task 11, 13 | grid evidence | gap |
| FR-21 | Detect camera disabled | Task 6 | camera-disabled evidence | gap |
| FR-22 | Alert saat siswa keluar app | Task 5, 14 | suspicious event evidence | verified |
| FR-23 | Admin dapat mengirim peringatan | Task 7 | warning evidence | verified |
| FR-24 | Peringatan tampil fullscreen | Task 7 | fullscreen warning evidence | verified |
| FR-25 | Histori peringatan tersimpan | Task 7 | warning history evidence | verified |
| FR-26 | KKM configuration | Task 9, 12 | KKM evidence | verified |
| FR-27 | Auto grading objective question | Task 12 | grading evidence | verified |
| FR-28 | Manual grading essay | Task 12 | essay grading evidence | verified |
| FR-29 | Nilai langsung tampil | Task 3, 12 | result evidence | verified |
| FR-30 | Formula adjustment nilai otomatis | Task 12 | formula evidence | verified |

---

## Formula Adjustment Audit

| Item | Plan Task(s) | Evidence Target | Status |
|---|---|---|---|
| Formula implementation | Task 12 | score adjustment response | verified |
| Score capped at 100 | Task 12 | tests | verified |
| High score less impacted | Task 12 | algorithm review + test | verified |
| Low score proportional adjustment | Task 12 | algorithm review + test | verified |
| Audit log recorded | Task 12, 14 | audit/event evidence | verified |

---

## Technical Architecture Audit

| Architecture Layer | Plan Task(s) | Evidence Target | Status |
|---|---|---|---|
| Student Android App | Task 2–8 | runtime/test evidence | verified |
| Supabase Auth | Task 1, 2, 10 | auth evidence | verified |
| Supabase Edge Functions | Task 3, 7, 10, 12, 13, 14 | deploy/live response evidence | verified |
| Supabase Database | Task 3, 7, 9, 10, 12 | persistence evidence | verified |
| Admin Web Dashboard | Task 1, 9, 11, 12 | live module evidence | verified |
| Supabase Realtime | Task 11 | websocket evidence | verified |
| WebRTC SFU Cluster | Task 8, 13 | media handshake evidence | gap |
| Redis cache/runtime support | Task 10 | latency/cache evidence | gap |

---

## Security Requirements Audit

| Requirement | Plan Task(s) | Evidence Target | Status |
|---|---|---|---|
| HTTPS mandatory | Task 16 | NFR/security report | verified |
| Camera permission required | Task 6, 15 | permission evidence | gap |
| Stream encryption | Task 13, 16 | media server/security evidence | gap |
| Anti multi login | Task 10 | session policy evidence | verified |
| Activity logging | Task 14 | event log evidence | verified |
| Token expiration | Task 10 | session/token policy evidence | verified |

---

## Analytics & Logging Audit

| Event | Plan Task(s) | Evidence Target | Status |
|---|---|---|---|
| exam_started | Task 14 | event log evidence | gap |
| question_answered | Task 14 | event log evidence | gap |
| app_backgrounded | Task 14 | event log evidence | verified |
| suspicious_activity | Task 14 | event log evidence | verified |
| warning_sent | Task 14 | event log evidence | verified |
| exam_submitted | Task 14 | event log evidence | gap |

---

## Edge Case Audit

| Edge Case | Plan Task(s) | Evidence Target | Status |
|---|---|---|---|
| Internet terputus | Task 15 | edge-case evidence | partial |
| Kamera mati | Task 6, 15 | edge-case evidence | gap |
| Permission kamera ditolak | Task 6, 15 | edge-case evidence | gap |
| Device restart | Task 15 | edge-case evidence | gap |
| App crash | Task 15, 16 | edge-case evidence | gap |
| Peringatan gagal terkirim | Task 7, 15 | edge-case evidence | gap |
| Video soal gagal load | Task 4, 15 | edge-case evidence | gap |
| Server overload | Task 16, 17, 18 | load evidence | gap |

---

## Rollout Plan Audit

| Rollout Phase | Plan Task(s) | Evidence Target | Status |
|---|---|---|---|
| Internal testing | Task 17 | rollout readiness evidence | verified |
| Simulasi 100 siswa | Task 17, 18 | simulation evidence | verified |
| Pilot school | Task 17 | pilot evidence | gap |
| Multi-school beta | Task 17 | beta gate evidence | gap |
| Public release | Task 17, 19 | release gate evidence | gap |

---

## Out of Scope Confirmation

| Item | Status |
|---|---|
| Offline sync | out_of_scope |
| AI face detection | out_of_scope |
| AI proctoring | out_of_scope |
| iOS app | out_of_scope |
