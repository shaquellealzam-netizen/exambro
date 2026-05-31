# Load Test Summary

## Current State
Load/concurrency evidence untuk Phase 4 sekarang tersedia pada level **baseline + production-like drill + 100-student live simulation + 1000-user live harness**.
Klaim PRD `1000+ concurrent users` sudah punya evidence terkontrol, meski tetap perlu observasi berulang untuk confidence operasional jangka panjang.

## Evidence Available Now
### 1. Lightweight Concurrency Baseline
Sumber: `artifacts/concurrency-load-evidence.md`

| Target | Requests | Success | Fail | Avg (ms) | P95 (ms) |
|---|---:|---:|---:|---:|---:|
| warning_flow_load | 10 | 10 | 0 | 0.005 | 0.017 |
| session_policy_load | 10 | 10 | 0 | 0.005 | 0.019 |
| realtime_event_load | 10 | 10 | 0 | 0.003 | 0.014 |
| event_log_load | 10 | 10 | 0 | 0.002 | 0.009 |

### 2. Production-Like Drill
Sumber: `artifacts/production-like-drill-results.md`

| Drill | Duration (ms) | Status |
|---|---:|---|
| warning_flow_drill | 0.016 | pass |
| load_soal_drill | 0.02 | pass |
| event_persistence_drill | 0.012 | pass |
| camera_session_mapping_drill | 0.013 | pass |

### 3. Direct Live Runtime Smoke
- `auth-session` live pass
- `load-soal` live pass dengan 2 soal seeded
- `submit-jawaban` live pass
- `warning-send` + `warning-poll` live pass
- `event-log` live pass

### 4. 100 Student Live Simulation
Sumber: `artifacts/simulation-100-students.md`

| Flow | Avg (ms) | P95 (ms) |
|---|---:|---:|
| auth-session | 2731.483 | 2857.306 |
| load-soal | 612.924 | 748.222 |
| submit-jawaban | 315.965 | 453.45 |

- 100/100 simulated students berhasil melalui flow live inti

### 5. Warning Latency Measurement
Sumber: `artifacts/warning-latency-evidence.md`

| Metric | Value (ms) |
|---|---:|
| Average latency | 990.12 |
| P95 latency | 1102.607 |

- 25/25 live sessions berhasil receive warning lewat path `warning-send -> warning-poll`
- Target PRD `< 2 detik` **lulus** pada harness ini

### 6. 1000 User Concurrency Harness
Sumber: `artifacts/concurrency-1000-evidence.md`

| Flow | Avg (ms) | P95 (ms) |
|---|---:|---:|
| auth-session | 435.124 | 710.465 |
| load-soal | 402.256 | 602.989 |

- 1000/1000 users sukses
- Worker concurrency: 20
- Wall clock: 42172.733 ms

## Interpretation
- Semua jalur inti sudah menunjukkan **fungsi live berjalan**.
- Klaim PRD `1000+ concurrent users` sekarang sudah punya evidence harness terkontrol.
- Evidence sekarang cukup kuat untuk internal/pilot gate; public-scale masih butuh observasi berulang dan media-path realism.

## Remaining Load Gaps Before Final Public Claim
- camera stream delay under realistic media load
- observed error rate / retry behavior under repeated large-run cycles

## Closure Rule
Klaim concurrency 1000+ dianggap terverifikasi pada harness ini, namun readiness publik tetap menuntut pengulangan run dan observasi operasional di environment lebih production-like.
