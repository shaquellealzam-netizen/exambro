# KPI & Success Metrics Evidence

Dokumen ini menutup kebutuhan PRD untuk success metrics dengan status yang jujur berdasarkan evidence saat ini.

| Metric | Target | Status | Evidence / Note |
|---|---|---|---|
| Crash rate | < 1% | pending | Belum ada telemetry crash-rate final |
| Submit success rate | > 99% | verified | `artifacts/simulation-100-students.md` menunjukkan 100/100 submit flow inti berhasil |
| Load soal | < 2 detik | verified | `artifacts/simulation-100-students.md` menunjukkan avg 612.924 ms, P95 748.222 ms |
| Warning latency | < 2 detik | verified | `artifacts/warning-latency-evidence.md` menunjukkan average 990.12 ms dan P95 1102.607 ms |
| Camera stream delay | < 3 detik | partial | camera/session mapping drill pass; infra LiveKit + stream token contract siap; delay media-stream nyata belum final |
| Concurrent users | 1000+ | verified | `artifacts/concurrency-1000-evidence.md` menunjukkan 1000/1000 sukses pada live harness terkontrol |

## Measurement Method
- **Submit success rate:** hasil sukses/fail pada live submit + load/concurrency run
- **Load soal latency:** drill artifact + runtime load-soal smoke
- **Warning latency:** drill artifact + warning send/poll smoke
- **Camera delay:** camera/session drill + future live media measurement
- **Concurrent users:** concurrency harness artifact
- **Crash rate:** future runtime telemetry/manual drill outcome

## Evidence Sources
- `docs/qa/nfr-validation-report.md`
- `docs/qa/load-test-summary.md`
- `artifacts/kpi-phase5-summary.md`
- `artifacts/production-like-drill-results.md`
- `artifacts/concurrency-load-evidence.md`
- `artifacts/concurrency-1000-evidence.md`
- `artifacts/simulation-100-students.md`
- `artifacts/warning-latency-evidence.md`
- `artifacts/manual-drill-internet-drop.md`
- `infra/livekit/README.md`
- `scripts/smoke-stream-token.mjs`

## Current Verdict
Dokumen ini sekarang menunjukkan kombinasi metric yang sudah `verified` (submit, load, warning, concurrency) dan metric yang masih `partial/pending` (camera delay, crash rate).
Phase 5 belum bisa ditutup total sampai metric `partial/pending` dipromosikan dengan evidence final.
