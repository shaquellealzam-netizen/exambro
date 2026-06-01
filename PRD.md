# PRD — CBT Secure Exam System

## 1. Overview

### Product Name
CBT Secure Exam System

### Platform
- Student App: Android
- Admin Panel: Web Application

### Product Vision
CBT Secure Exam System adalah platform ujian online dengan browser aman dan monitoring realtime yang memungkinkan sekolah melakukan ujian secara aman, stabil, dan terukur.

---

# 2. Background

Sekolah membutuhkan sistem ujian online yang:
- aman dari cheating
- mampu memonitor siswa realtime
- mendukung penilaian otomatis
- ringan digunakan siswa
- dapat berjalan dalam skala besar

Masalah utama pada CBT tradisional:
- siswa dapat membuka aplikasi lain
- sulit melakukan pengawasan
- guru kesulitan memonitor aktivitas peserta
- hasil ujian lambat direkap

---

# 3. Problem Statement

Siswa dapat membuka aplikasi lain atau mencari jawaban selama ujian berlangsung, sehingga integritas ujian menurun dan guru kesulitan melakukan pengawasan.

---

# 4. Goals

## Business Goals
- Digunakan minimal 50 sekolah dalam 1 tahun
- Mengurangi penggunaan ujian kertas
- Menjadi platform CBT utama sekolah

---

## User Goals — Admin/Guru
- Guru dapat memonitor kamera seluruh peserta realtime
- Guru dapat memberikan peringatan langsung kepada peserta
- Guru dapat mengatur grading berdasarkan KKM
- Guru dibuatkan rumus otomatis untuk menambahkan nilai asli ujian siswa secara adil sehingga mencapai KKM tertentu

---

## User Goals — Siswa
- Mengikuti ujian dengan lancar
- Mendapat pengalaman ujian yang sederhana dan stabil
- Melihat hasil ujian langsung setelah submit

---

# 5. Success Metrics

| Metric | Target |
|---|---|
| Crash rate | < 1% |
| Tingkat submit berhasil | > 99% |
| Load soal | < 2 detik |
| Latensi peringatan realtime | < 2 detik |
| Camera stream delay | < 3 detik |
| Concurrent users | 1000+ |

---

# 6. Scope

## In Scope

### Student Android App
- Login peserta via Supabase Auth (email/password)
- Token ujian
- Secure exam mode
- Multiple choice
- Essay
- Timer countdown
- Autosave jawaban
- Submit otomatis
- Fullscreen lock
- Disable screenshot
- Disable split screen
- Deteksi perpindahan aplikasi
- Kamera wajib aktif
- Realtime camera streaming
- Audio/video question support
- Menerima notifikasi peringatan

---

### Admin Web Panel
- Login admin/guru via Supabase Auth
- Dashboard monitoring
- CRUD soal
- Import soal excel
- Jadwal ujian
- Monitoring realtime
- Live camera monitoring
- Sistem notifikasi peringatan
- KKM management
- Auto grading
- Formula adjustment nilai
- Export hasil ujian
- RBAC management

---

## Out of Scope
- Offline sync
- AI face detection
- AI proctoring
- iOS app

---

# 7. User Persona

## Student
- SMP/SMA
- Android low-mid device
- Internet tidak selalu stabil

---

## Guru/Admin
- Non-technical user
- Membutuhkan dashboard sederhana
- Membutuhkan monitoring realtime

---

# 8. User Flow

## Student Flow
1. Siswa login via Supabase Auth
2. Siswa memasukkan token ujian
3. Sistem memvalidasi token ujian dan perangkat
4. Kamera wajib aktif
5. Ujian dimulai
6. Jawaban autosave
7. Sistem mendeteksi perpindahan aplikasi
8. Peringatan dapat diterima dari admin
9. Submit otomatis saat waktu habis
10. Nilai langsung tampil
11. Timer countdown berjalan realtime

---

## Admin Flow
1. Admin/Guru login via Supabase Auth
2. Membuat ujian
3. Menentukan KKM
4. Upload/import soal
5. Menentukan jadwal
6. Memulai monitoring
7. Melihat kamera realtime siswa
8. Mengirim peringatan
9. Melihat suspicious activity
10. Export hasil ujian

---

# 9. RBAC (Role Based Access Control)

| Role | Permission |
|---|---|
| Super Admin | Full access |
| School Admin | Manage school & users |
| Guru | Manage exam & monitoring |
| Proctor/Pengawas | Monitoring only |
| Operator | Input data & schedule |

---

# 10. Functional Requirements

## Authentication (Supabase Auth)

| ID | Requirement | Priority |
|---|---|---|
| FR-1 | Login email/password via Supabase Auth | High |
| FR-2 | Sesi logout otomatis setelah ujian (Supabase JWT/session invalidation) | Medium |
| FR-3 | Pencegahan login multi-perangkat (Supabase session management) | High |
| FR-4 | Role-based access control via Supabase Auth + application policy | High |

---

## Exam System

| ID | Requirement | Priority |
|---|---|---|
| FR-5 | Multiple choice support | High |
| FR-6 | Essay support | High |
| FR-7 | Timer countdown realtime | High |
| FR-8 | Autosave jawaban | High |
| FR-9 | Submit otomatis | High |
| FR-10 | Random soal | Medium |
| FR-11 | Random pilihan jawaban | Medium |
| FR-12 | Token ujian wajib valid sebelum ujian dimulai | High |

---

## Secure Browser

| ID | Requirement | Priority |
|---|---|---|
| FR-13 | Fullscreen lock | High |
| FR-14 | Disable screenshot | High |
| FR-15 | Disable split screen | High |
| FR-16 | Deteksi perpindahan aplikasi | High |
| FR-17 | Block copy paste | Medium |

---

## Camera Monitoring

| ID | Requirement | Priority |
|---|---|---|
| FR-18 | Kamera wajib aktif | High |
| FR-19 | Realtime camera stream | High |
| FR-20 | Multiple camera grid view | High |
| FR-21 | Detect camera disabled | High |

---

## Sistem Peringatan

| ID | Requirement | Priority |
|---|---|---|
| FR-22 | Alert saat siswa keluar app | High |
| FR-23 | Admin dapat mengirim peringatan | High |
| FR-24 | Peringatan tampil fullscreen | Medium |
| FR-25 | Histori peringatan tersimpan | Medium |

---

## Grading System

| ID | Requirement | Priority |
|---|---|---|
| FR-26 | KKM configuration | High |
| FR-27 | Auto grading objective question | High |
| FR-28 | Manual grading essay | High |
| FR-29 | Nilai langsung tampil | High |
| FR-30 | Formula adjustment nilai otomatis | High |

---

# 11. Formula Adjustment Nilai

## Objective
Membantu guru menaikkan nilai siswa secara adil dan terukur agar mendekati atau mencapai KKM tertentu.

---

## Example Formula

Adjusted Score:

Final Score = Original Score + ((KKM - Average Class Score) × Adjustment Weight)

Rules:
- Tidak boleh melebihi 100
- Nilai tinggi tidak terlalu terdampak
- Nilai rendah mendapat adjustment proporsional
- Semua adjustment tercatat di audit log

---

# 12. Non Functional Requirements

| Category | Requirement |
|---|---|
| Availability | 99.5% uptime |
| Performance | 1000+ concurrent users |
| Camera Delay | < 3 detik |
| Latensi Peringatan | < 2 detik |
| Security | HTTPS mandatory |
| Android Support | Android 8+ |
| Scalability | Horizontal scaling |

---

# 13. Technical Architecture

## High Level Architecture

Student Android App
↓
Supabase Auth
↓
Supabase Edge Functions
↓
Supabase Database (PostgreSQL)

Admin Web Dashboard
↓
Supabase Auth
↓
Supabase Edge Functions
↓
Supabase Database (PostgreSQL)

Realtime Monitoring
↓
Supabase Realtime
↓
WebRTC SFU Cluster
↓
Admin Web Dashboard

---

## Recommended Stack

| Component | Recommendation |
|---|---|
| Android App | Kotlin |
| Web Admin | Next.js |
| Backend | Supabase Edge Functions (Deno/TypeScript) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Cache | Redis |
| Realtime | Supabase Realtime (WebSocket) |
| Streaming | WebRTC |
| Media Server | LiveKit / Janus / mediasoup |

---

# 14. Security Requirements

| Requirement | Description |
|---|---|
| HTTPS | Mandatory |
| Camera Permission | Required |
| Stream Encryption | WebRTC secure |
| Anti Multi Login | Enabled via Supabase session management |
| Activity Logging | Enabled |
| Token Expiration | Enabled via Supabase Auth JWT/session policy |

---

# 15. Analytics & Logging

| Event | Description |
|---|---|
| exam_started | Ujian dimulai |
| question_answered | Jawaban berubah |
| app_backgrounded | Keluar app |
| suspicious_activity | Aktivitas mencurigakan |
| warning_sent | Warning dikirim |
| exam_submitted | Submit ujian |

---

# 16. Edge Cases

- Internet terputus
- Kamera mati
- Permission kamera ditolak
- Device restart
- App crash
- Peringatan gagal terkirim
- Video soal gagal load
- Server overload

---

# 17. Open Questions

| Question | Decision |
|---|---|
| Offline sync | Tidak |
| Nilai langsung tampil | Ya |
| Guru dapat override submit | Tidak |
| Audio/video question | Ya |

---

# 18. Rollout Plan

## Phase 1
- Internal testing
- Simulasi 100 siswa

## Phase 2
- Pilot school

## Phase 3
- Multi-school beta

## Phase 4
- Public release

---

# 19. Estimated Timeline

| Scope | Duration |
|---|---|
| UI/UX Design | 2 minggu |
| Backend API | 4 minggu |
| Android App | 5 minggu |
| Admin Panel | 3 minggu |
| Realtime Monitoring | 6 minggu |
| QA & Load Testing | 3 minggu |

Total estimasi:
5–8 bulan production-ready.

---

# 20. Future Improvements

- AI proctoring
- Face detection
- Eye tracking
- Dashboard orang tua
- LMS integration
- iOS support
