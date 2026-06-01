# Frontend-First Roadmap Design — CBT Secure Exam System

## 1. Context

Dokumen ini mendesain strategi eksekusi project berdasarkan `PRD.md` dengan urutan:
1) frontend complete dulu (Admin Web + Android Student),
2) baru backend/Supabase integration,
3) lalu hardening, UAT, dan release readiness.

Batasan utama:
- Scope mengikuti FR-1 s.d. FR-30 di PRD.
- Out-of-scope tetap: offline sync, AI face detection/proctoring, iOS.
- Arsitektur target: Supabase Auth, Supabase Edge Functions, Supabase Database, Supabase Realtime, WebRTC stack.

## 2. Goals of the Roadmap

- Menyediakan urutan eksekusi yang dapat langsung dijalankan tim tanpa ambiguity.
- Menjaga fokus frontend-first tanpa blocking oleh backend yang belum siap.
- Memastikan setiap phase memiliki output terverifikasi, gate, dan acceptance criteria.
- Menetapkan granular commit plan: satu commit per item roadmap yang selesai.

## 3. Recommended Approach (Approved)

Pendekatan yang dipakai adalah **Hybrid Frontend Foundation → Admin Web Frontend → Android Frontend → Backend Integration → Hardening/UAT**.

Alasan pemilihan:
- Selaras dengan arahan user: frontend tuntas dulu.
- Menurunkan context switching dibanding domain-lintas-platform.
- Tetap menjaga konsistensi lewat foundation, design tokens, dan kontrak data mock lintas platform.

Trade-off yang diterima:
- Potensi mismatch frontend-backend saat integrasi ditangani lewat API contract versioning, mock schema lock, dan integration gates.

## 4. Phase Structure

### Phase 0 — Foundation & Alignment
Fokus:
- Design language bersama web + android.
- Information architecture dan navigation map per role.
- Mock API contract & event contract untuk semua flow kritikal.
- Definition of Done (DoD), QA checklist, dan commit convention eksekusi roadmap.

Exit criteria:
- Semua flow utama punya wireflow final.
- Kontrak request/response/event terkunci (v1).
- Backlog task phase 1–4 sudah diprioritaskan dan terestimasi.

### Phase 1 — Admin Web Frontend Complete (Next.js)
Fokus:
- Seluruh UI/UX admin sesuai scope PRD selesai dengan mock data.
- CRUD soal, import, jadwal, monitoring, warning UI, grading UI, RBAC UI, export UI.
- Realtime behavior disimulasikan di frontend (tanpa backend final).

Exit criteria:
- Semua halaman admin feature-complete dengan state loading/empty/error.
- Demo end-to-end flow admin berjalan full via mock layer.

### Phase 2 — Android Student Frontend Complete (Kotlin)
Fokus:
- Seluruh flow siswa dari login sampai submit & nilai selesai.
- Secure-exam UX behavior, timer, autosave simulation, warning display.
- Camera-permission UX, media question UI, connectivity-state UX.

Exit criteria:
- End-to-end flow siswa berjalan di mode mock/local.
- UX edge cases utama sudah tervalidasi (internet putus, kamera ditolak, app backgrounding simulation).

### Phase 3 — Backend & Supabase Integration
Fokus:
- Integrasi bertahap: auth → exam core → warning/realtime → grading/export.
- Migrasi data layer dari mock ke live API per modul.
- Instrumentasi logging/analytics sesuai PRD.

Exit criteria:
- Flow admin + siswa berjalan E2E dengan Supabase/live backend.
- Semua requirement High priority terhubung dan tervalidasi.

### Phase 4 — Hardening, UAT, Release Readiness
Fokus:
- Performance & reliability tuning.
- Security checklist verification.
- UAT internal + pilot readiness.

Exit criteria:
- Target non-functional utama tervalidasi terhadap environment uji.
- Pilot package siap deploy.

## 5. Execution Rules

- Phase lock: phase berikutnya tidak dimulai sebelum exit criteria phase aktif tercapai.
- Commit rule: satu commit per item roadmap selesai, tanpa menggabungkan item tidak terkait.
- Verification rule: setiap item harus punya evidence (screen recording, checklist, test output, atau dokumen validasi).
- Change control: perubahan scope wajib dicatat sebagai backlog delta sebelum eksekusi.

## 6. Risk Controls

1. **Kontrak API berubah saat backend dimulai**
   - Mitigasi: schema versioning + compatibility notes + contract test ringan.
2. **Divergensi UX web vs android**
   - Mitigasi: design tokens bersama + parity checklist lintas platform.
3. **Realtime/streaming complexity terlambat muncul**
   - Mitigasi: simulation harness sejak frontend phase + spike integrasi awal di phase 3.
4. **Over-scope terhadap out-of-scope PRD**
   - Mitigasi: explicit guardrail di setiap phase gate.

## 7. Deliverable Format for Final Roadmap

`roadmap.md` final akan memuat per phase:
- Objectives
- Deliverables
- Detailed execution tasks
- Dependencies
- Acceptance criteria
- Risk & mitigation
- Commit plan
- Suggested duration range

Dokumen ini menjadi basis penulisan `roadmap.md` eksekusi.
