# NFR Validation Report

Dokumen ini mencatat status validasi NFR sesuai PRD untuk phase 5.

## Legend
- `verified` = sudah ada evidence
- `partial` = ada evidence sebagian
- `pending` = belum ada evidence terukur final

| NFR Area | Target PRD | Status | Evidence |
|---|---|---|---|
| Submit success rate | > 99% | partial | Boundary autosave/submit dan test runtime sudah ada; belum ada hasil load simulation final |
| Load soal latency | < 2 detik | partial | Baseline + production-like drill tersedia, belum benchmark production final |
| Warning latency | < 2 detik | partial | Baseline + production-like drill tersedia, belum final under real load |
| Camera delay | < 3 detik | partial | Camera/session drill ada, tapi delay stream nyata belum terukur final |
| Crash rate | < 1% | pending | Belum ada crash-stat dari drill/runtime telemetry |
| Concurrent users | 1000+ | partial | Lightweight concurrency evidence tersedia, belum simulasi produksi multi-user final |
| Android support | Android 8+ | partial | Build/test Android pass; device matrix Android 8+ belum ditutup |
| HTTPS mandatory | HTTPS | partial | Supabase endpoints menggunakan HTTPS; belum ada checklist hard-assert seluruh endpoint |
| Stream security | secure transport | partial | LiveKit mapping dan token boundary ada; checklist hardening belum ditutup |
| Horizontal scaling | scalable | pending | Belum ada hasil uji scaling final |

## Current Evidence Sources
- Web lint + smoke tests phase 5 (auth, warning, realtime, grading)
- Android unit test runs phase 5 (auth/session/runtime/security/camera/stream)
- Supabase function boundaries (auth-session, session-policy, warning-send, event-log, stream-session-token)
- Edge-case matrix (`docs/qa/edge-case-matrix.md`)
- KPI harness artifacts (`artifacts/kpi-phase5-baseline.json`, `artifacts/kpi-phase5-summary.md`)

## Baseline Harness Coverage
- Warning flow baseline tersedia
- Session policy baseline tersedia
- Realtime event baseline tersedia
- Event log baseline tersedia
- Production-like load dan concurrency evidence masih pending
- KPI harness artifacts (`artifacts/kpi-phase5-baseline.json`, `artifacts/kpi-phase5-summary.md`)

## Baseline Harness Coverage
- Warning flow baseline available
- Session policy baseline available
- Realtime event baseline available
- Event log baseline available
- Production-like load and concurrency evidence still pending

## Re-run Note After Persistence Hardening
Latency, warning, submit, dan concurrency measurement harus direfresh pada jalur yang sekarang sudah persistence-backed.

## Production-Like Drill Baseline
Production-like drill artifacts sekarang tersedia dan harus dijadikan bukti sebelum metric dipromosikan dari `partial` ke `verified`.

## Lightweight Concurrency Evidence
Local burst-style concurrency baseline sekarang tersedia. Ini meningkatkan confidence di atas single-run baseline, tetapi belum menggantikan validasi full production-scale.

## Remaining Actions Before PRD Closure
1. Jalankan load simulation dan isi metrik latency + concurrency.
2. Jalankan manual drill camera/warning realtime dan isi delay metrics.
3. Finalisasi device matrix Android 8+.
4. Tutup checklist HTTPS/stream security hardening.
5. Sinkronkan status akhir ke `docs/qa/kpi-metrics-evidence.md`.
6. Ulangi measurement untuk boundary warning/session/realtime/event-log yang baru dihardening.
