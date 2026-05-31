# ExamBro Full Implementation Design

## Context

Project ExamBro sudah punya:
- PRD lengkap (`PRD.md`) — scope, user flow, success metrics, NFR
- Codebase skeleton — admin web (Next.js) dan student android (Kotlin/Jetpack Compose)
- Supabase config — sudah pointing ke project Supabase live
- QA docs — roadmap, PRD audit matrix, edge-case matrix, KPI/NFR evidence

Yang belum ada: implementasi fitur nyata.

## Architecture

```
Student Android App (Kotlin/Jetpack Compose)
        ↕ (token validation, autosave, realtime warning)
Supabase (Database + Edge Functions + Realtime)
        ↕ (admin CRUD, monitoring, grading)
Admin Web (Next.js App Router)
```

### Tech Stack
- **Admin Web:** Next.js 14+ (App Router), TypeScript, Tailwind CSS, Supabase JS
- **Student Android:** Kotlin, Jetpack Compose, Supabase Kotlin SDK
- **Backend:** Supabase (Postgres, Edge Functions, Realtime, Auth, RLS)
- **Deployment:** Local dev first (Vercel untuk admin-web, Supabase hosting, APK untuk Android)

### Auth Strategy
- **Admin Web:** Supabase Auth (email/password), JWT di cookies, RBAC (admin vs guru)
- **Student Android:** Token-only auth — siswa input kode token → validasi via `auth-session` Edge Function → session ID di SharedPreferences

---

## 5-Phase Build Order

```
Phase 1 ── Supabase Foundation (database + core Edge Functions)
Phase 2 ── Admin Web Core (auth + CRUD + monitoring UI)
Phase 3 ── Student Android Core (token + exam flow + autosave)
Phase 4 ── Realtime Integration (warning broadcast + camera streaming)
Phase 5 ── Grading & Export (auto grade + KKM + export)
```

---

## Phase 1: Supabase Foundation

### Database Tables

| Table | Purpose | Key Columns |
|---|---|---|
| `exams` | Jadwal ujian | `id`, `title`, `token`, `start_time`, `end_time`, `kkm`, `camera_required` |
| `questions` | Bank soal | `id`, `exam_id`, `type` (mcq/essay), `content`, `options` (json), `correct_answer`, `points` |
| `exam_sessions` | Sesi ujian siswa | `id`, `exam_id`, `student_id`, `token`, `started_at`, `submitted_at`, `status` |
| `answers` | Jawaban siswa | `id`, `session_id`, `question_id`, `answer`, `score`, `autosaved_at` |
| `warnings` | Peringatan realtime | `id`, `session_id`, `message`, `sent_by`, `created_at` |

### RLS Policies
- Students: read/write `exam_sessions` dan `answers` untuk sesi mereka sendiri
- Students: read-only `warnings` untuk sesi mereka
- Admins: full access ke semua tabel

### Edge Functions

| Function | Trigger | Action |
|---|---|---|
| `auth-session` | POST `{ token }` | Validasi token → buat `exam_sessions` row → return session |
| `session-policy` | GET header `x-session-id` | Check session validity → return status |
| `load-soal` | GET `?exam_id=&session_id=` | Fetch questions untuk exam session |
| `submit-jawaban` | POST `{ session_id, question_id, answer }` | Upsert ke `answers` table |
| `warning-send` | POST `{ session_id, message }` | Insert `warnings` row + trigger realtime broadcast |
| `event-log` | POST event payload | Log semua event (app switch, camera toggle, dll) |
| `stream-session-token` | GET `?session_id=` | Generate LiveKit token untuk camera streaming |
| `grading-auto` | POST `{ exam_id }` | Hitung nilai MCQ otomatis |

---

## Phase 2: Admin Web Core

### Pages

| Route | Component | Description |
|---|---|---|
| `/login` | `login/page.tsx` | Supabase Auth login |
| `/dashboard` | `dashboard/page.tsx` | Overview: active sessions, warnings, stats |
| `/monitoring` | `monitoring/page.tsx` | List siswa: name, status (active/submitted/warning) |
| `/monitoring/student/[id]` | `monitoring/student/[id]/page.tsx` | Student detail + camera view |
| `/exams` | `exams/page.tsx` | List exams + create/edit/delete |
| `/exams/new` | `exams/new/page.tsx` | Create exam form + generate token |
| `/questions` | `questions/page.tsx` | List questions |
| `/questions/new` | `questions/new/page.tsx` | Create question (MCQ/essay) |
| `/grading` | `grading/page.tsx` | Grading overview |
| `/grading/essay` | `grading/essay/page.tsx` | Manual essay grading |
| `/export` | `export/page.tsx` | Export results CSV |

### Key Components
- `WarningSendButton` — kirim peringatan realtime
- `CameraGridView` — tile monitoring
- `QuestionEditor` — form MCQ + essay
- `GradingTable` — table auto + manual grade
- `ExportButton` — download CSV

---

## Phase 3: Student Android Core

### Screens

| Screen | File | Description |
|---|---|---|
| Token Entry | `TokenEntryScreen.kt` | Input token → validate → start exam |
| Exam Shell | `ExamShellScreen.kt` | Container + timer + camera overlay |
| Camera Permission | `CameraPermissionScreen.kt` | Camera requirement gate |
| MCQ Question | `QuestionMcqScreen.kt` | Pilihan ganda dengan option selection |
| Essay Question | `QuestionEssayScreen.kt` | Text input untuk essay |
| Warning Overlay | `WarningOverlayScreen.kt` | Full-screen overlay saat dapat warning |
| Result | `ResultScreen.kt` | Skor + breakdown soal |
| Offline State | `OfflineStateScreen.kt` | Offline handling + recovery |

### Data Flow

```
App Launch
    ↓
TokenEntryScreen → POST /auth-session
    → valid → ExamShellScreen
    → invalid → error message
    ↓
ExamShellScreen → camera permission check
    → required? → Camera Active Overlay
    → timer starts
    ↓
QuestionMcqScreen / QuestionEssayScreen
    → answer submitted → POST /submit-jawaban
    → next / prev question
    ↓
Timer Ends OR Manual Submit
    → POST /submit-jawaban (final)
    → ResultScreen
```

### Secure Exam Mode
- `FLAG_SECURE` — disable screenshot
- `onPause` detect → show `WarningOverlayScreen`
- Multi-window detect → block/warn

---

## Phase 4: Realtime Integration

### Admin Side
- Realtime subscription ke `exam_sessions` changes
- Realtime subscription ke `warnings` inserts
- Camera grid view — live stream tiles
- Warning send button → `warning-send` Edge Function

### Student Side
- Realtime subscription ke `warnings` table
- On warning insert → show `WarningOverlayScreen`
- On `onPause` → trigger `event-log` Edge Function
- Camera stream → `stream-session-token` → LiveKit

---

## Phase 5: Grading & Export

### Auto Grading (MCQ)
- `grading-auto` Edge Function: hitung score per question
- Tampilkan di `grading/page.tsx`

### Manual Grading (Essay)
- Guru input score per essay question
- `grading/essay/page.tsx` — input form

### KKM Adjustment
- Formula: naikkan nilai siswa yang < KKM secara proporsional
- `grading/formula/page.tsx` — setting formula

### Export
- Export CSV via Next.js API Route
- Kolom: student_name, score, grade, submitted_at

---

## Acceptance Criteria

1. Siswa bisa ikut ujian via Android app dengan token saja
2. Guru bisa buat soal dan jadwal ujian via Admin Web
3. Jawaban siswa auto-save ke Supabase
4. Guru bisa monitor siswa realtime + kirim warning
5. Soal MCQ auto-graded, essay manual graded
6. Hasil ujian bisa di-export CSV
7. Crash rate < 1%, submit success > 99%, latency < 2 detik

---

## Out of Scope

- Offline sync (Phase 1-5 tidak handle offline penuh)
- AI face detection / AI proctoring
- iOS app