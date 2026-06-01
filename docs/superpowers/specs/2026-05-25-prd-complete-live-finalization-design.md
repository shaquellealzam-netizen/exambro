# PRD-Complete Live Finalization Design — CBT Secure Exam System

## 1. Context

Repository ini sudah menyelesaikan pondasi frontend, backend foundation Supabase, serta runtime-ready live wiring foundation. Namun berdasarkan `PRD.md`, sistem belum dapat dianggap benar-benar selesai secara product-live karena beberapa flow inti masih berada di level placeholder, boundary, atau mock-oriented rendering.

Dokumen ini mendefinisikan scope finalisasi agar sistem benar-benar selaras dengan PRD:
- admin login live via Supabase Auth
- student login live via Supabase Auth
- exam token validation live
- live question delivery, autosave, submit, dan result flow
- secure exam enforcement nyata di Android
- live monitoring, warning, dan camera integration
- live admin data modules
- UAT, pilot readiness, dan validation terhadap NFR utama

Dokumen ini **melengkapi** roadmap dan master plan yang sudah ada. Ini bukan pengganti history eksekusi sebelumnya.

## 2. Goal

Membawa sistem dari status "foundation complete" menjadi status "PRD-complete live system" untuk scope yang memang in-scope di `PRD.md`.

Success criteria final:
- flow admin dan student berjalan live end-to-end
- semua FR high priority punya implementasi live, bukan sekadar skeleton/boundary
- metrik validasi dasar bisa diuji untuk pilot readiness
- checklist release/UAT benar-benar berbasis perilaku sistem live

## 3. Gap Assessment from Current State

### Sudah ada
- admin web shell, routes, mock data layer, dan state scaffolding
- Android student shell, mock exam flow, edge-case state screens, secure exam UX simulation
- Supabase foundation: migrations, Edge Functions, seed file
- integration boundary untuk auth/token
- runtime-ready live wiring foundation
- readiness checklists untuk UAT/pilot

### Belum selesai secara product-live
- web login belum memakai Supabase Auth session live pada UI sebenarnya
- Android login belum menjalankan auth live end-to-end
- token validation live belum terhubung sebagai flow produk penuh dari app ke backend ke data live
- dashboard, question bank, scheduling, monitoring, grading, export, RBAC belum benar-benar fetch/commit data live dari Supabase
- secure exam masih dominan simulation, belum full enforcement di Android runtime
- monitoring/warning/camera belum benar-benar terhubung ke live event pipeline dan streaming stack
- end-to-end UAT live belum tervalidasi pada data dan environment nyata

## 4. Finalization Program Structure

Agar scope tetap dapat dieksekusi dan diverifikasi, finalisasi dipecah menjadi 6 sub-project yang berurutan.

### Sub-project A — Live Auth & Session

#### Scope
- Admin/Guru login live via Supabase Auth
- Student login live via Supabase Auth
- session persistence per platform
- role-aware route/action gating live
- multi-login/session policy behavior sesuai PRD
- post-exam logout policy

#### Output
- web login screen benar-benar mengautentikasi admin/guru
- Android login flow benar-benar mengautentikasi student
- session policy tervalidasi pada skenario login normal dan konflik session
- RBAC live aktif di admin panel

#### Acceptance
- FR-1, FR-2, FR-3, FR-4 tervalidasi live
- admin role restrictions terlihat benar di UI dan server boundary
- student session dapat dibuat dan dibersihkan sesuai policy

### Sub-project B — Live Exam Runtime

#### Scope
- exam token validation live
- fetch exam aktif dari backend live
- question delivery live untuk MCQ, essay, dan media question
- autosave live
- submit manual + auto-submit
- result display live sesuai kebijakan PRD

#### Output
- flow student: login → token → validasi → exam → autosave → submit → result
- randomization behavior untuk soal/pilihan bila diaktifkan
- answer persistence tidak lagi mock

#### Acceptance
- FR-5 sampai FR-12 tervalidasi live
- success submit dapat diuji pada skenario normal
- invalid token / expired token / token valid behavior bisa direproduksi dan benar

### Sub-project C — Secure Exam Enforcement

#### Scope
- fullscreen enforcement
- screenshot blocking
- split-screen blocking
- app background detection
- copy/paste restriction sesuai batas platform
- violation event generation ke backend/monitoring

#### Output
- Android secure exam bukan hanya state screen, tetapi behavior runtime
- suspicious activity event masuk ke pipeline monitoring

#### Acceptance
- FR-13 sampai FR-17 tervalidasi di device/emulator yang mendukung
- event violation teramati oleh sistem admin

### Sub-project D — Live Monitoring, Warning, and Camera

#### Scope
- live student presence monitoring
- camera required + camera state detection
- warning delivery live admin → student
- warning history persistence
- live camera monitoring grid
- streaming integration ke media server pilihan

#### Output
- admin bisa melihat session live, status camera, suspicious events
- admin bisa kirim warning live dan student menerima fullscreen warning
- camera stream dapat ditampilkan di admin monitoring

#### Acceptance
- FR-18 sampai FR-25 tervalidasi live
- warning latency bisa diukur terhadap target PRD
- camera delay bisa diukur terhadap target PRD

### Sub-project E — Live Admin Data Modules

#### Scope
- CRUD soal live
- import soal excel live
- exam scheduling live
- grading objective/essay live
- formula adjustment live
- export hasil live
- RBAC management live
- audit log untuk adjustment dan aksi sensitif

#### Output
- admin panel tidak lagi sekadar skeleton/mock untuk modul inti
- perubahan data benar-benar persisted ke Supabase

#### Acceptance
- FR-26 sampai FR-30 tervalidasi live
- auditability untuk formula adjustment tersedia
- export dan grading dapat diuji dengan data nyata

### Sub-project F — End-to-End UAT, Performance, and Pilot Readiness

#### Scope
- functional UAT admin + student
- edge-case drill: internet putus, camera off, permission denied, crash/restart, warning fail
- performance validation dasar
- security checklist validation
- pilot readiness artifacts yang benar-benar berdasarkan sistem live

#### Output
- UAT evidence
- pilot checklist evidence
- defect list + closure criteria

#### Acceptance
- target minimum PRD punya bukti validasi yang cukup untuk pilot scope
- isu severity tinggi yang memblokir pilot terselesaikan

## 5. Recommended Execution Approach

Ada 3 pendekatan yang mungkin:

### Approach 1 — Auth-first strict layering
Mulai dari auth/session, lalu exam runtime, lalu secure exam, lalu monitoring/camera, lalu admin modules.
- Kelebihan: dependency paling rapi, minim kebocoran state
- Kekurangan: progress visual pada admin modules yang lebih luas terasa lebih lambat

### Approach 2 — Student-critical path first
Fokus total ke student live flow dulu (login → exam → submit), baru admin live modules, lalu monitoring/camera.
- Kelebihan: jalur ujian inti selesai lebih cepat
- Kekurangan: admin operations tertunda terlalu lama

### Approach 3 — Dual critical path (recommended)
Kerjakan dua jalur kritis yang saling bertemu:
1. Auth + Session → Student Exam Runtime
2. Auth + Session → Admin Core Modules
Lalu satukan keduanya di Monitoring/Warning/Camera sebelum masuk UAT.
- Kelebihan: seimbang antara student path dan admin path
- Kelebihan lain: lebih cocok dengan dependensi PRD karena auth jadi fondasi bersama
- Trade-off: butuh disiplin sequencing lebih tinggi

**Recommendation:** Approach 3.

## 6. Architecture Decisions

### 6.1 Auth source of truth
- Supabase Auth tetap menjadi sumber auth tunggal untuk web dan Android.
- Role mapping tidak boleh hanya di frontend; harus ada policy/claim-aware boundary di backend/data layer.

### 6.2 Data source transition
- Semua modul yang masih memakai mock wajib punya transition point eksplisit.
- Jangan mencampur mock-live secara implicit pada flow utama; mode harus bisa dijelaskan dan diuji.

### 6.3 Monitoring separation
- Bedakan event monitoring (presence, warning, suspicious activity) dari media streaming.
- Supabase Realtime menangani event/status.
- Media server menangani jalur video.

### 6.4 Android secure enforcement boundary
- Secure exam runtime harus diperlakukan sebagai concern native/platform-specific.
- Jangan menyamakan UI warning state dengan runtime enforcement selesai.

## 7. Test Strategy

### Web
- unit/smoke untuk auth helpers, route guards, live config readiness
- manual verification untuk login, role behavior, live fetch state

### Android
- unit test untuk token/session/config boundary
- runtime/device verification untuk secure exam enforcement dan permission behavior

### Backend/Supabase
- function invocation test live
- DB persistence test untuk session/token/exam/answers/warnings/grades

### End-to-end
- admin login → create/schedule exam → student login → token → exam → autosave → submit → result → grading/export

## 8. Risks and Controls

### Risk 1: Scope terlalu besar untuk satu push terakhir
**Control:** pecah menjadi sub-project finalization, bukan satu mega-task.

### Risk 2: Mengira boundary = live complete
**Control:** gate per sub-project harus mensyaratkan perilaku live, bukan helper/config readiness saja.

### Risk 3: Monitoring/camera integration menelan timeline
**Control:** event pipeline dan media streaming dipisah jelas; validasi event lebih dulu sebelum stream optimization.

### Risk 4: Android enforcement berbeda antar device
**Control:** definisikan supported device behavior dan test matrix minimal untuk pilot.

## 9. What “Done” Means

Sistem dianggap benar-benar selesai untuk scope PRD jika:
- admin dan student dapat login live
- student bisa menjalankan ujian live end-to-end
- admin bisa memonitor dan mengirim warning live
- camera requirement dan monitoring live aktif
- grading/export/formula adjustment live tersedia
- secure exam enforcement utama berjalan di Android target
- UAT + pilot readiness evidence tersedia

## 10. Recommended Next Action

Langkah berikutnya bukan langsung implementasi acak, tetapi membuat **implementation plan lanjutan** yang memecah finalization program ini menjadi task-task granular baru, mulai dari:
1. Live Auth & Session
2. Live Exam Runtime
3. Live Admin Data Modules
4. Live Monitoring/Warning/Camera
5. UAT/Pilot Validation
