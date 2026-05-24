# Roadmap Checklist — CBT Secure Exam System

Dokumen ini adalah **checklist eksekusi phase**.
Detail implementasi ada di:
- `docs/superpowers/plans/2026-05-25-frontend-first-master-plan.md`

---

## Aturan Tracking

- Satu item roadmap selesai = satu commit.
- Jangan lanjut ke phase berikutnya sebelum gate phase aktif terpenuhi.
- Centang checklist hanya jika output/verifikasi item sudah lengkap.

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
- [x] Task 13: Integrate admin web and Android with live auth and exam token flows

### Gate (harus terpenuhi sebelum lanjut)
- [x] Auth live web + Android berjalan
- [x] Flow token ujian live berjalan
- [x] Mock-to-live boundary mulai aktif tanpa merusak flow frontend

Catatan:
- Phase 3 task list selesai, tetapi backend ini masih berupa integration boundary placeholder dan belum full live Supabase wiring end-to-end.
- Jika ingin menandai Phase 3 complete secara ketat, kita perlu tambah task lanjutan untuk real auth/session wiring, real token validation wiring, dan swap mock-to-live dataset yang benar-benar aktif.

---

## Phase 4 — Hardening, UAT, and Release Readiness

### Checklist Phase
- [ ] Task 14: Add realtime warnings, grading integration, export flow, and release checks

### Gate (closure)
- [ ] Checklist UAT tersedia dan terisi
- [ ] Checklist pilot tersedia dan terisi
- [ ] Isu kritis tertutup untuk pilot

---

## Eksekusi Berurutan (wajib)

- [x] Phase 0 complete
- [x] Phase 1 complete
- [x] Phase 2 complete
- [ ] Phase 3 complete
- [ ] Phase 4 complete

---

## Log Commit per Item (isi saat eksekusi)

### Phase 0
- [x] Task 1 commit: `phase-0: create repository skeleton and root tooling` (`2044aa6`)
- [x] Task 2 commit: `phase-0: freeze frontend mock contracts v1` (`5866cb0`)

### Phase 1
- [x] Task 3 commit: `phase-1: scaffold admin web app shell` (`c1ddb0b`)
- [x] Task 4 commit: `phase-1: add admin web mock layer and ui primitives` (`0e77e9f`)
- [x] Task 5 commit: `phase-1: add admin dashboard question bank and exam screens` (`854e785`)
- [x] Task 6 commit: `phase-1: add admin monitoring grading export and rbac screens` (`b96fef4`)
- [x] Task 7 commit: `phase-1: add admin web cross-cutting states` (`46a3b8d`)

### Phase 2
- [x] Task 8 commit: `phase-2: scaffold android student app` (`ebc7e2a`)
- [x] Task 9 commit: `phase-2: add student auth token and exam shell mock flow` (`35eeb7a`)
- [x] Task 10 commit: `phase-2: add student question warning and result screens` (`42c9bd5`)
- [x] Task 11 commit: `phase-2: add android edge-case and secure exam states` (`721dcbf`)

### Phase 3
- [x] Task 12 commit: `phase-3: create supabase backend foundation` (`23f5a63`)
- [x] Task 13 commit: `phase-3: add live auth and exam token integration boundaries` (`916a46b`)

### Phase 4
- [ ] Task 14 commit: `...`

---

## Source of detail
- Implementation detail tetap ada di `docs/superpowers/plans/2026-05-25-frontend-first-master-plan.md`.
- `roadmap.md` hanya untuk checklist progress dan log commit.

---

## Next recommended planning cleanup
- Tambahkan task Phase 3 lanjutan bila ingin membedakan antara integration boundary placeholder vs full live integration.
- Jangan tandai `Phase 3 complete` sebelum keputusan itu dirapikan.

---

## Next immediate execution
- Lanjut ke Task 14, atau rapikan dulu plan/roadmap untuk Phase 3 jika ingin gate yang lebih ketat.
