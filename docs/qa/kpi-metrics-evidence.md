# KPI & Success Metrics Evidence

Dokumen ini menutup kebutuhan PRD untuk success metrics dengan satu tabel status.

| Metric | Target | Current Status | Evidence / Note |
|---|---|---|---|
| Crash rate | < 1% | pending | Belum ada telemetry crash-rate final |
| Submit success rate | > 99% | partial | Runtime submit boundary ada; belum ada angka load-run final |
| Load soal | < 2 detik | partial | Baseline + production-like drill tersedia, belum production-grade benchmark final |
| Warning latency | < 2 detik | partial | Baseline + production-like drill tersedia, belum final latency under real load |
| Camera stream delay | < 3 detik | partial | Camera/session mapping drill pass, tapi delay stream real belum terukur penuh |
| Concurrent users | 1000+ | partial | Lightweight concurrency evidence tersedia, belum simulasi produksi multi-user final |

## Evidence Sources
- `docs/qa/nfr-validation-report.md`
- `docs/qa/load-test-summary.md`
- `docs/qa/rollout-readiness.md`
- `docs/qa/edge-case-matrix.md`

## Phase 5 Baseline Harness
- Harness command: `npm run measure:phase5:kpi`
- Raw artifact: `artifacts/kpi-phase5-baseline.json`
- Human summary: `artifacts/kpi-phase5-summary.md`

## Current Interpretation
- `warning_flow`, `session_policy`, `realtime_event`, dan `event_log` sekarang punya baseline lokal yang repeatable.
- Angka ini masih level `partial`, belum cukup untuk menutup klaim production-grade latency atau concurrency.

## Production-Like Drill Artifacts
- Command: `npm run drill:production-like`
- Raw drill artifact: `artifacts/production-like-drill-results.json`
- Human drill summary: `artifacts/production-like-drill-results.md`

## Concurrency Evidence Artifacts
- Command: `npm run measure:concurrency`
- Raw artifact: `artifacts/concurrency-load-evidence.json`
- Human summary: `artifacts/concurrency-load-evidence.md`

## Closure Rule
Semua metric di tabel ini harus berubah ke `verified` atau punya waiver eksplisit sebelum Task 19 PRD closure.
