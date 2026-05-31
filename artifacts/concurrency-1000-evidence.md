# Concurrency 1000 Evidence

Generated at: 2026-05-31T19:23:26.463Z

- Total users: 1000
- Worker concurrency: 20
- Success count: 1000
- Failure count: 0
- Wall clock: 42172.733 ms

| Flow | Avg (ms) | P95 (ms) |
|---|---:|---:|
| auth-session | 435.124 | 710.465 |
| load-soal | 402.256 | 602.989 |

## Result
- Semua 1000 users berhasil melewati flow auth-session -> load-soal.
