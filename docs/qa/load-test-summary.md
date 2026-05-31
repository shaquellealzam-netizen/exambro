# Load Test Summary

## Current State
Load/concurrency evidence untuk Phase 4 sudah tersedia pada level **baseline + production-like drill + 100-student live simulation**, namun belum menutup klaim final PRD `1000+ concurrent users`.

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

## Interpretation
- Semua jalur inti sudah menunjukkan **fungsi live berjalan**.
- Baseline concurrency saat ini cukup untuk hardening confidence, **belum cukup** untuk klaim 1000+ concurrent users.
- Evidence sekarang cocok untuk internal/pilot gate, bukan public-scale final gate.

## Remaining Load Gaps Before Final Public Claim
- 100+ / 500+ / 1000+ concurrent synthetic run
- submit success rate under sustained load
- warning latency under sustained load
- camera stream delay under realistic media load
- observed error rate / retry behavior under load

## Closure Rule
Dokumen ini dapat dinaikkan ke `verified` untuk target PRD concurrency hanya setelah ada run yang secara eksplisit menunjukkan kapasitas mendekati/di atas 1000 concurrent users dengan error profile yang terdokumentasi.
