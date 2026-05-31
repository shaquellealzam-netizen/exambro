# KPI & Success Metrics Evidence

Dokumen ini menutup kebutuhan PRD untuk success metrics dengan status yang jujur berdasarkan evidence saat ini.

| Metric | Target | Status | Evidence / Note |
|---|---|---|---|
| Crash rate | < 1% | pending | Belum ada telemetry crash-rate final |
| Submit success rate | > 99% | partial | `submit-jawaban` live smoke pass + Android autosave/final-submit wired; belum ada statistik sustained run |
| Load soal | < 2 detik | partial | `load_soal_drill` pass + Android parsing live question list selesai; belum ada benchmark device/network final |
| Warning latency | < 2 detik | partial | `warning-send` + `warning-poll` live smoke pass; baseline/drill tersedia |
| Camera stream delay | < 3 detik | partial | camera/session mapping drill pass; delay media-stream nyata belum final |
| Concurrent users | 1000+ | partial | concurrency baseline ada, belum 1000+ simulation |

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

## Current Verdict
Dokumen ini cukup untuk menyatakan metric coverage **instrumented and evidenced at baseline level**, tetapi belum cukup untuk mengklaim semua target PRD sebagai final `pass`.
