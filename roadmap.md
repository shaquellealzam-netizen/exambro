# Roadmap Checklist — CBT Secure Exam System

Dokumen ini adalah **checklist eksekusi phase**.
Detail implementasi ada di:
- `docs/superpowers/plans/2026-05-25-frontend-first-master-plan.md`
- `docs/superpowers/plans/2026-05-25-prd-complete-full-stack-plan.md`
- `docs/qa/prd-audit-matrix.md`

---

## Aturan Tracking

- Satu item roadmap selesai = satu commit.
- Jangan lanjut ke phase berikutnya sebelum gate phase aktif terpenuhi.
- Centang checklist hanya jika output/verifikasi item sudah lengkap.
- Phase 0–4 di bawah adalah **foundation track** yang sudah selesai.
- Phase 5 di bawah adalah **PRD-complete full-stack finalization track** untuk menutup seluruh gap live end-to-end sesuai `PRD.md`.

---

## Phase 0 — Foundation & Alignment

### Checklist Phase
- [x] Task 1: Create repository skeleton and root tooling
- [x] Task 2: Freeze shared contracts for frontend-first development

### Gate (harus terpenuhi sebelum lanjut)
- [x] Struktur repo awal siap (`apps`, `docs`, `supabase`)
- [x] Kontrak mock v1 terkunci (`auth`, `exam`, `monitoring`, `grading`, `realtime-events`)
- [x] Aturan commit & tracking sudah dipakai konsisten

---

## Phase 1 — Admin Web Frontend Complete (Next.js)

### Checklist Phase
- [x] Task 3: Scaffold the Next.js admin web app
- [x] Task 4: Build the admin web design system and mock layer
- [x] Task 5: Implement admin dashboard, question bank, and scheduling screens
- [x] Task 6: Implement admin monitoring, warning, grading, export, and RBAC screens
- [x] Task 7: Add cross-cutting loading, empty, error, and success states for admin web

### Gate (harus terpenuhi sebelum lanjut)
- [x] Semua flow utama Admin Web dapat didemokan dengan mock
- [x] Semua state penting tersedia (loading/empty/error/success)
- [x] Modul admin core selesai: dashboard, soal, jadwal, monitoring, warning, grading, export, RBAC

Catatan:
- Phase 1 complete.

---

## Phase 2 — Android Student Frontend Complete (Kotlin)

### Checklist Phase
- [x] Task 8: Scaffold the Android student app
- [x] Task 9: Implement student auth, token entry, and exam shell in mock mode
- [x] Task 10: Implement student question flows, warning overlay, and resilience states
- [x] Task 11: Add Android edge-case and secure exam UX simulation states

### Gate (harus terpenuhi sebelum lanjut)
- [x] Flow siswa end-to-end mock selesai (login → token → ujian → warning → submit → hasil)
- [x] Edge-case UI utama tersedia (internet putus, kamera/permission issue, app backgrounded)
- [x] Secure exam UX simulation tervalidasi

Catatan:
- Phase 2 complete.

---

## Phase 3 — Backend & Supabase Integration

### Checklist Phase
- [x] Task 12: Create Supabase backend foundation
- [x] Task 13: Add integration boundaries for web auth and Android session/token services
- [x] Task 14: Complete live-ready boundaries (config checks + contract integration notes + mock-to-live markers)
- [x] Task 16: Complete runtime-ready live wiring foundation for auth/token config and mock-to-live switching

### Gate (harus terpenuhi sebelum lanjut)
- [x] Live runtime configuration hooks tersedia di web + Android
- [x] Flow token ujian punya boundary wiring yang siap diarahkan ke live mode
- [x] Mock-to-live switching marker tersedia pada flow utama

Catatan:
- Phase 3 complete pada level **runtime-ready live wiring foundation**.

---

## Phase 4 — Hardening, UAT, and Release Readiness

### Checklist Phase
- [x] Task 15: Add realtime warnings, grading integration, export flow, and release checks

### Gate (closure)
- [x] Checklist UAT tersedia dan terisi
- [x] Checklist pilot tersedia dan terisi
- [x] Isu kritis tertutup untuk pilot

Catatan:
- Phase 4 complete pada level checklist/readiness artifacts.

---

## Phase 5 — PRD-Complete Full-Stack Finalization

### Checklist Phase
- [x] Task 0: Lock PRD audit baseline
- [ ] Task 1: Complete live auth for admin web
- [ ] Task 2: Complete live auth for student Android
- [ ] Task 3: Complete live exam runtime core
- [ ] Task 4: Add timer, randomization, and audio/video question support
- [ ] Task 5: Enforce secure exam runtime on Android
- [ ] Task 6: Enforce camera required + camera disabled detection
- [ ] Task 7: Build warning delivery end-to-end + history
- [ ] Task 8: Complete camera streaming runtime + admin stream view
- [ ] Task 9: Complete admin core modules live (CRUD/import/jadwal/KKM/export/RBAC)
- [ ] Task 10: Enforce session invalidation + multi-device login policy
- [ ] Task 11: Complete Supabase Realtime/WebSocket event pipeline
- [ ] Task 12: Complete grading live path (auto + manual essay + formula adjustment + result)
- [ ] Task 13: Integrate media server (LiveKit default) + stream session mapping
- [ ] Task 14: Implement analytics & activity logging events from PRD
- [ ] Task 15: Edge case reliability matrix execution
- [ ] Task 16: NFR validation (performance, latency, Android support, HTTPS, scaling)
- [ ] Task 17: Rollout phase validation (internal → pilot → beta → public)
- [ ] Task 18: KPI and success metrics instrumentation closure
- [ ] Task 19: Final PRD closure and roadmap sync

### PRD Audit Baseline
- [x] `docs/qa/prd-audit-matrix.md` dibuat
- [x] Section-level PRD mapping dibuat
- [x] FR-1..FR-30 mapping dibuat
- [x] Security / analytics / edge cases / rollout mapping dibuat
- [ ] Semua row berubah jadi `verified` atau `out_of_scope` (ditutup di akhir Phase 5)

### Gate (harus terpenuhi sebelum benar-benar selesai sesuai PRD)
- [ ] Semua item `docs/qa/prd-audit-matrix.md` berubah dari `planned/gap` menjadi `verified` atau `out_of_scope`
- [ ] Seluruh FR-1 s/d FR-30 tervalidasi live dengan evidence
- [ ] Realtime event pipeline, warning flow, dan camera monitoring live tervalidasi
- [ ] Secure exam enforcement Android tervalidasi pada device/runtime target
- [ ] NFR minimum punya evidence (`crash`, `submit`, `load`, `warning latency`, `camera delay`, `concurrency`)
- [ ] Rollout readiness tersedia untuk internal test, simulasi 100 siswa, pilot, multi-school beta, dan public release gate

Catatan:
- Phase 5 adalah tracker utama untuk status “benar-benar selesai sesuai PRD”.
- Sebelum semua task/gate Phase 5 selesai, sistem belum boleh diklaim **PRD-complete production/live**.

---

## Eksekusi Berurutan (wajib)

### Foundation Track
- [x] Phase 0 complete
- [x] Phase 1 complete
- [x] Phase 2 complete
- [x] Phase 3 complete
- [x] Phase 4 complete

### PRD-Complete Track
- [ ] Phase 5 complete

---

## Log Commit per Item (isi saat eksekusi)

### Foundation Track

#### Phase 0
- [x] Task 1 commit: `phase-0: create repository skeleton and root tooling` (`2044aa6`)
- [x] Task 2 commit: `phase-0: freeze frontend mock contracts v1` (`5866cb0`)

#### Phase 1
- [x] Task 3 commit: `phase-1: scaffold admin web app shell` (`c1ddb0b`)
- [x] Task 4 commit: `phase-1: add admin web mock layer and ui primitives` (`0e77e9f`)
- [x] Task 5 commit: `phase-1: add admin dashboard question bank and exam screens` (`854e785`)
- [x] Task 6 commit: `phase-1: add admin monitoring grading export and rbac screens` (`b96fef4`)
- [x] Task 7 commit: `phase-1: add admin web cross-cutting states` (`46a3b8d`)

#### Phase 2
- [x] Task 8 commit: `phase-2: scaffold android student app` (`ebc7e2a`)
- [x] Task 9 commit: `phase-2: add student auth token and exam shell mock flow` (`35eeb7a`)
- [x] Task 10 commit: `phase-2: add student question warning and result screens` (`42c9bd5`)
- [x] Task 11 commit: `phase-2: add android edge-case and secure exam states` (`721dcbf`)

#### Phase 3
- [x] Task 12 commit: `phase-3: create supabase backend foundation` (`23f5a63`)
- [x] Task 13 commit: `phase-3: add live auth and exam token integration boundaries` (`916a46b`)
- [x] Task 14 commit: `phase-3: complete live-ready integration boundaries` (`d232a21`)
- [x] Task 16 commit: `phase-3: complete runtime-ready live wiring foundation` (`d1ee62b`)

#### Phase 4
- [x] Task 15 commit: `phase-4: add realtime grading helpers and release checklists` (`61bcee2`)

### PRD-Complete Track (Phase 5)
- [ ] Task 0 commit: `...`
- [ ] Task 1 commit: `...`
- [ ] Task 2 commit: `...`
- [ ] Task 3 commit: `...`
- [ ] Task 4 commit: `...`
- [ ] Task 5 commit: `...`
- [ ] Task 6 commit: `...`
- [ ] Task 7 commit: `...`
- [ ] Task 8 commit: `...`
- [ ] Task 9 commit: `...`
- [ ] Task 10 commit: `...`
- [ ] Task 11 commit: `...`
- [ ] Task 12 commit: `...`
- [ ] Task 13 commit: `...`
- [ ] Task 14 commit: `...`
- [ ] Task 15 commit: `...`
- [ ] Task 16 commit: `...`
- [ ] Task 17 commit: `...`
- [ ] Task 18 commit: `...`
- [ ] Task 19 commit: `...`

---

## Source of detail
- Foundation execution history: `docs/superpowers/plans/2026-05-25-frontend-first-master-plan.md`
- Full-stack finalization: `docs/superpowers/plans/2026-05-25-prd-complete-full-stack-plan.md`
- PRD audit closure: `docs/qa/prd-audit-matrix.md`

---

## Next immediate execution
- Mulai Phase 5 Task 0: lock PRD audit baseline.
- Setelah itu eksekusi Task 1–19 berurutan sampai seluruh item PRD tervalidasi.
- [ ] Task 2: Complete live auth for student Android
- [ ] Task 3: Complete live exam runtime core
- [ ] Task 4: Add timer, randomization, and audio/video question support
- [ ] Task 5: Enforce secure exam runtime on Android
- [ ] Task 6: Enforce camera required + camera disabled detection
- [ ] Task 7: Build warning delivery end-to-end + history
- [ ] Task 8: Complete camera streaming runtime + admin stream view
- [ ] Task 9: Complete admin core modules live (CRUD/import/jadwal/KKM/export/RBAC)
- [ ] Task 10: Enforce session invalidation + multi-device login policy
- [ ] Task 11: Complete Supabase Realtime/WebSocket event pipeline
- [ ] Task 12: Complete grading live path (auto + manual essay + formula adjustment + result)
- [ ] Task 13: Integrate media server (LiveKit default) + stream session mapping
- [ ] Task 14: Implement analytics & activity logging events from PRD
- [ ] Task 15: Edge case reliability matrix execution
- [ ] Task 16: NFR validation (performance, latency, Android support, HTTPS, scaling)
- [ ] Task 17: Rollout phase validation (internal → pilot → beta → public)
- [ ] Task 18: KPI and success metrics instrumentation closure
- [ ] Task 19: Final PRD closure and roadmap sync

### Gate (harus terpenuhi sebelum benar-benar selesai sesuai PRD)
- [ ] Semua item `docs/qa/prd-audit-matrix.md` berubah dari `planned/gap` menjadi `verified` atau `out_of_scope`
- [ ] Seluruh FR-1 s/d FR-30 tervalidasi live dengan evidence
- [ ] Realtime event pipeline, warning flow, dan camera monitoring live tervalidasi
- [ ] Secure exam enforcement Android tervalidasi pada device/runtime target
- [ ] NFR minimum punya evidence (`crash`, `submit`, `load`, `warning latency`, `camera delay`, `concurrency`)
- [ ] Rollout readiness tersedia untuk internal test, simulasi 100 siswa, pilot, multi-school beta, dan public release gate

Catatan:
- Phase 5 adalah tracker utama untuk status “benar-benar selesai sesuai PRD”.
- Sebelum semua task/gate Phase 5 selesai, sistem belum boleh diklaim **PRD-complete production/live**.

---

## Eksekusi Berurutan (wajib)

### Foundation Track
- [x] Phase 0 complete
- [x] Phase 1 complete
- [x] Phase 2 complete
- [x] Phase 3 complete
- [x] Phase 4 complete

### PRD-Complete Track
- [ ] Phase 5 complete

---

## Log Commit per Item (isi saat eksekusi)

### Foundation Track

#### Phase 0
- [x] Task 1 commit: `phase-0: create repository skeleton and root tooling` (`2044aa6`)
- [x] Task 2 commit: `phase-0: freeze frontend mock contracts v1` (`5866cb0`)

#### Phase 1
- [x] Task 3 commit: `phase-1: scaffold admin web app shell` (`c1ddb0b`)
- [x] Task 4 commit: `phase-1: add admin web mock layer and ui primitives` (`0e77e9f`)
- [x] Task 5 commit: `phase-1: add admin dashboard question bank and exam screens` (`854e785`)
- [x] Task 6 commit: `phase-1: add admin monitoring grading export and rbac screens` (`b96fef4`)
- [x] Task 7 commit: `phase-1: add admin web cross-cutting states` (`46a3b8d`)

#### Phase 2
- [x] Task 8 commit: `phase-2: scaffold android student app` (`ebc7e2a`)
- [x] Task 9 commit: `phase-2: add student auth token and exam shell mock flow` (`35eeb7a`)
- [x] Task 10 commit: `phase-2: add student question warning and result screens` (`42c9bd5`)
- [x] Task 11 commit: `phase-2: add android edge-case and secure exam states` (`721dcbf`)

#### Phase 3
- [x] Task 12 commit: `phase-3: create supabase backend foundation` (`23f5a63`)
- [x] Task 13 commit: `phase-3: add live auth and exam token integration boundaries` (`916a46b`)
- [x] Task 14 commit: `phase-3: complete live-ready integration boundaries` (`d232a21`)
- [x] Task 16 commit: `phase-3: complete runtime-ready live wiring foundation` (`d1ee62b`)

#### Phase 4
- [x] Task 15 commit: `phase-4: add realtime grading helpers and release checklists` (`61bcee2`)

### PRD-Complete Track (Phase 5)
- [ ] Task 0 commit: `...`
- [ ] Task 1 commit: `...`
- [ ] Task 2 commit: `...`
- [ ] Task 3 commit: `...`
- [ ] Task 4 commit: `...`
- [ ] Task 5 commit: `...`
- [ ] Task 6 commit: `...`
- [ ] Task 7 commit: `...`
- [ ] Task 8 commit: `...`
- [ ] Task 9 commit: `...`
- [ ] Task 10 commit: `...`
- [ ] Task 11 commit: `...`
- [ ] Task 12 commit: `...`
- [ ] Task 13 commit: `...`
- [ ] Task 14 commit: `...`
- [ ] Task 15 commit: `...`
- [ ] Task 16 commit: `...`
- [ ] Task 17 commit: `...`
- [ ] Task 18 commit: `...`
- [ ] Task 19 commit: `...`

---

## Source of detail
- Foundation execution history: `docs/superpowers/plans/2026-05-25-frontend-first-master-plan.md`
- Full-stack finalization: `docs/superpowers/plans/2026-05-25-prd-complete-full-stack-plan.md`
- PRD audit closure: `docs/qa/prd-audit-matrix.md`

---

## Next immediate execution
- Mulai Phase 5 Task 0: lock PRD audit baseline.
- Setelah itu eksekusi Task 1–19 berurutan sampai seluruh item PRD tervalidasi.
