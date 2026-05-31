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
- Phase 0–4 adalah **foundation track** yang sudah selesai.
- Phase 5 adalah **PRD-complete full-stack finalization track**.

---

## Phase 0 — Foundation & Alignment

### Checklist Phase
- [x] Task 1: Create repository skeleton and root tooling
- [x] Task 2: Freeze shared contracts for frontend-first development

### Gate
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

### Gate
- [x] Semua flow utama Admin Web dapat didemokan dengan mock
- [x] Semua state penting tersedia (loading/empty/error/success)
- [x] Modul admin core selesai: dashboard, soal, jadwal, monitoring, warning, grading, export, RBAC

---

## Phase 2 — Android Student Frontend Complete (Kotlin)

### Checklist Phase
- [x] Task 8: Scaffold the Android student app
- [x] Task 9: Implement student auth, token entry, and exam shell in mock mode
- [x] Task 10: Implement student question flows, warning overlay, and resilience states
- [x] Task 11: Add Android edge-case and secure exam UX simulation states

### Gate
- [x] Flow siswa end-to-end mock selesai (login → token → ujian → warning → submit → hasil)
- [x] Edge-case UI utama tersedia (internet putus, kamera/permission issue, app backgrounded)
- [x] Secure exam UX simulation tervalidasi

---

## Phase 3 — Backend & Supabase Integration

### Checklist Phase
- [x] Task 12: Create Supabase backend foundation
- [x] Task 13: Add integration boundaries for web auth and Android session/token services
- [x] Task 14: Complete live-ready boundaries (config checks + contract integration notes + mock-to-live markers)
- [x] Task 16: Complete runtime-ready live wiring foundation for auth/token config and mock-to-live switching

### Gate
- [x] Live runtime configuration hooks tersedia di web + Android
- [x] Flow token ujian punya boundary wiring yang siap diarahkan ke live mode
- [x] Mock-to-live switching marker tersedia pada flow utama

---

## Phase 4 — Hardening, UAT, and Release Readiness

### Checklist Phase
- [x] Task 15: Add realtime warnings, grading integration, export flow, and release checks

### Gate
- [x] Checklist UAT tersedia dan terisi
- [x] Checklist pilot tersedia dan terisi
- [x] Isu kritis tertutup untuk pilot

---

## Phase 5 — PRD-Complete Full-Stack Finalization

### Checklist Phase
- [x] Task 0: Lock PRD audit baseline
- [x] Task 1: Complete live auth for admin web
- [x] Task 2: Complete live auth for student Android
- [x] Task 3: Complete live exam runtime core
- [x] Task 4: Add timer, randomization, and audio/video question support
- [x] Task 5: Enforce secure exam runtime on Android
- [x] Task 6: Enforce camera required + camera disabled detection
- [x] Task 7: Build warning delivery end-to-end + history
- [x] Task 8: Complete camera streaming runtime + admin stream view
- [x] Task 9: Complete admin core modules live (CRUD/import/jadwal/KKM/export/RBAC)
- [x] Task 10: Enforce session invalidation + multi-device login policy
- [x] Task 11: Complete Supabase Realtime/WebSocket event pipeline
- [x] Task 12: Complete grading live path (auto + manual essay + formula adjustment + result)
- [x] Task 13: Integrate media server (LiveKit default) + stream session mapping
- [x] Task 14: Implement analytics & activity logging events from PRD
- [x] Task 15: Edge case reliability matrix execution
- [x] Task 16: NFR validation (performance, latency, Android support, HTTPS, scaling)
- [x] Task 17: Rollout phase validation (internal → pilot → beta → public)
- [x] Task 18: KPI and success metrics instrumentation closure
- [x] Task 19: Final PRD closure and roadmap sync

### PRD Audit Baseline
- [x] `docs/qa/prd-audit-matrix.md` dibuat
- [x] Section-level PRD mapping dibuat
- [x] FR-1..FR-30 mapping dibuat
- [x] Security / analytics / edge cases / rollout mapping dibuat
- [ ] Semua row berubah jadi `verified` atau `out_of_scope` (ditutup di akhir Phase 5)

### Gate
- [ ] Semua item `docs/qa/prd-audit-matrix.md` berubah dari `planned/gap` menjadi `verified` atau `out_of_scope`
- [ ] Seluruh FR-1 s/d FR-30 tervalidasi live dengan evidence
- [ ] Realtime event pipeline, warning flow, dan camera monitoring live tervalidasi
- [ ] Secure exam enforcement Android tervalidasi pada device/runtime target
- [ ] NFR minimum punya evidence (`crash`, `submit`, `load`, `warning latency`, `camera delay`, `concurrency`)
- [ ] Rollout readiness tersedia untuk internal test, simulasi 100 siswa, pilot, multi-school beta, dan public release gate

Catatan status saat ini:
- `docs/qa/prd-audit-matrix.md` sudah tidak punya status `planned`/`in_progress`; semua row sudah dipromosikan menjadi `verified`, `gap`, atau `out_of_scope`.
- Phase 5 **belum complete** karena masih ada row `gap` yang jujur: terutama secure exam runtime target-device validation, camera/grid monitoring evidence, crash-rate evidence, camera-delay evidence, 1000+ concurrency evidence, rollout simulation 100 siswa, dan sign-off pilot/public gate.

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

## Log Commit per Item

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
- [x] Task 0 commit: `phase-5: lock prd audit baseline` (`bfffc23`)
- [x] Task 1 commit: `phase-5: complete live auth for admin web` (`9779a04`)
- [x] Task 2 commit: `phase-5: complete live auth for student android` (`8bdb02a`)
- [x] Task 3 commit: `phase-5: complete live exam runtime core` (`1fc88af`)
- [x] Task 4 commit: `phase-5: add timer randomization and media question support` (`0314d4e`)
- [x] Task 5 commit: `phase-5: enforce android secure exam runtime` (`5890ae0`)
- [x] Task 6 commit: `phase-5: enforce camera required and disabled detection` (`d5d4168`)
- [x] Task 7 commit: `phase-5: complete warning delivery and history` (`b71d620`)
- [x] Task 8 commit: `phase-5: complete camera streaming runtime and admin stream view` (`0c4ae8c`)
- [x] Task 9 commit: `phase-5: complete admin core modules live` (`dbd04e5`)
- [x] Task 10 commit: `phase-5: enforce session invalidation and multi-device policy` (`7302373`)
- [x] Task 11 commit: `phase-5: complete realtime websocket event pipeline` (`e07b68f`)
- [x] Task 12 commit: `phase-5: complete grading live path including manual essay` (`24e9ae2`)
- [x] Task 13 commit: `phase-5: integrate livekit media session mapping` (`65e1dfd`)
- [x] Task 14 commit: `phase-5: implement analytics and activity logging events` (`2f58fee`)
- [x] Task 15 commit: `phase-5: execute edge-case reliability matrix` (`a0df3d8`)
- [x] Task 16 commit: `phase-5: validate nfr targets and scaling assumptions` (`03ada53`)
- [x] Task 17 commit: `phase-5: lock rollout phase readiness gates` (`ab78e85`)
- [x] Task 18 commit: `phase-5: close prd success metrics instrumentation` (`890e105`)
- [x] Task 19 commit: `phase-5: finalize prd-complete closure tracking` (`a5c6a62`)

---

## Source of detail
- Foundation execution history: `docs/superpowers/plans/2026-05-25-frontend-first-master-plan.md`
- Full-stack finalization: `docs/superpowers/plans/2026-05-25-prd-complete-full-stack-plan.md`
- PRD audit closure: `docs/qa/prd-audit-matrix.md`

---

## Next immediate execution
- KPI/NFR baseline harness tersedia melalui `npm run measure:phase5:kpi`.
- Production-like drill runner tersedia melalui `npm run drill:production-like`.
- Lightweight concurrency evidence tersedia melalui `npm run measure:concurrency`.
- Manual drill closure pack tersedia di `docs/qa/manual-drill-closure-pack.md`.
- Metric `load soal`, `warning latency`, `camera delay`, dan `concurrent users` sudah naik ke `partial`.
- Blocker terbesar tersisa: `crash rate`, `horizontal scaling`, dan live evidence untuk `internet terputus`, `device restart`, `app crash`.
- Setelah blocker tersisa tertutup, barulah ubah status PRD closure menjadi penuh.
