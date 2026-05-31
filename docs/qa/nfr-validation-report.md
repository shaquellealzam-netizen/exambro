# NFR Validation Report

Dokumen ini mencatat status validasi NFR sesuai PRD setelah closure Phase 3 live runtime dan eksekusi hardening/release-readiness Phase 4.

## Legend
- `verified` = ada evidence langsung yang cukup untuk klaim area tersebut
- `partial` = ada evidence kuat, tetapi belum cukup untuk klaim production-grade/final target PRD
- `pending` = belum ada evidence yang memadai

| NFR Area | Target PRD | Status | Evidence |
|---|---|---|---|
| Submit success rate | > 99% | partial | Live smoke `submit-jawaban` berhasil + autosave/final-submit Android wired; belum ada run statistik skala besar |
| Load soal latency | < 2 detik | partial | `artifacts/production-like-drill-results.md` menunjukkan `load_soal_drill` pass; Android sekarang parse response live; belum benchmark device/network produksi |
| Warning latency | < 2 detik | partial | `warning-send` + `warning-poll` live smoke pass; baseline dan drill tersedia; belum ada latency measurement di kondisi multi-user nyata |
| Camera delay | < 3 detik | partial | camera/session mapping drill pass; UI/runtime guard ada; delay stream real belum diukur penuh |
| Crash rate | < 1% | pending | belum ada telemetry crash-rate final |
| Concurrent users | 1000+ | partial | `artifacts/concurrency-load-evidence.md` tersedia sebagai lightweight baseline; belum 1000+ concurrent production simulation |
| Android support | Android 8+ | partial | Gradle/unit tests pass; minSdk 26 (Android 8); device matrix nyata belum ditutup |
| HTTPS mandatory | HTTPS | verified | Semua smoke test live dijalankan ke `https://leitkpdcadpsyiciwouu.supabase.co/...` |
| Stream security | secure transport | partial | boundary secure transport diasumsikan via Supabase HTTPS dan arsitektur WebRTC secure; bukti runtime media path belum penuh |
| Horizontal scaling | scalable | partial | concurrency baseline + rollout gates tersedia; belum ada measurement cluster-scale final |

## Current Evidence Sources
- `artifacts/kpi-phase5-summary.md`
- `artifacts/production-like-drill-results.md`
- `artifacts/concurrency-load-evidence.md`
- live Phase 3 smoke: `auth-session`, `load-soal`, `submit-jawaban`, `warning-send`, `warning-poll`, `event-log`
- Android unit tests via Gradle
- Admin web lint + smoke tests via Vitest

## Direct Live Smoke Coverage Added
- `auth-session` returns valid session for `TEST123`
- `load-soal` returns 2 live questions for `exam_test_001`
- `submit-jawaban` persists answer successfully
- `warning-send` + `warning-poll` prove live warning persistence/retrieval path
- `event-log` proves suspicious activity/event persistence path

## Scaling Assumption Notes
- Current evidence supports a **functionally complete** live runtime path.
- Current evidence does **not** yet justify claiming production-grade 1000+ concurrent support.
- Before final public-release sign-off, run heavier multi-user load against warning/session/question-submit paths and document error rates.

## Android 8+ Note
- Build config sets `minSdk = 26`, matching Android 8+
- Remaining gap is not code-compatibility baseline, but device/emulator sample verification matrix
