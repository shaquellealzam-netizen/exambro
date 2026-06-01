# KPI/NFR Measurement Harness Design

## Context

Setelah persistence hardening selesai, blocker terbesar berikutnya adalah tidak adanya alat ukur yang repeatable untuk KPI/NFR. Saat ini dokumen QA sudah ada, tetapi banyak metric masih `pending` karena belum ada harness yang menghasilkan angka secara konsisten.

## Goal

Menyediakan harness measurement lokal/repeatable untuk mengukur dan mencatat metrik PRD yang paling penting tanpa langsung bergantung pada observasi manual yang rapuh.

## In Scope

1. latency measurement untuk payload helper / function-boundary level
2. baseline write-path timing untuk:
   - warning flow
   - session policy flow
   - realtime event flow
   - event log flow
3. artifact output yang bisa dipakai mengisi:
   - `docs/qa/nfr-validation-report.md`
   - `docs/qa/load-test-summary.md`
   - `docs/qa/kpi-metrics-evidence.md`

## Out of Scope

- true distributed load test 1000+ user production-grade
- browser/video real stream benchmark end-to-end
- crash telemetry integration eksternal

## Problem to Solve

### 1. KPI docs belum punya angka repeatable
Status `pending` saat ini benar, tapi tidak membantu penutupan jika kita tidak punya alat ukur.

### 2. Manual measurement mudah bias
Kalau hanya mengandalkan stopwatch/manual observation, hasil sulit diulang dan sulit dibandingkan.

### 3. Kita butuh angka dari jalur yang sekarang sudah persistence-backed
Measurement harus mengikuti boundary yang baru dihardening, bukan payload lama.

## Recommended Approach

### Approach A — Local script-based measurement harness (recommended)
Tambahkan script kecil yang mengeksekusi sample flow berulang, mencatat durasi, lalu menulis output markdown/json ringan.

**Why recommended:**
- cepat dibangun,
- repeatable,
- cukup untuk closure evidence awal,
- tidak butuh infra load-testing besar.

### Approach B — Full k6/artillery stack sekarang
Lebih kuat untuk concurrency, tapi repo belum siap dan terlalu besar untuk langkah berikutnya.

### Approach C — Manual-only evidence
Paling cepat, tapi kualitas evidence rendah dan sulit diaudit.

## Design

### A. Measurement targets
Harness mengukur minimal:
- warning contract latency
- session policy contract latency
- realtime payload path latency
- event log contract latency

### B. Output format
Harness menghasilkan:
- file markdown summary untuk manusia
- file JSON mentah untuk angka per run

### C. Data source
Awal measurement dapat memakai boundary lokal yang ada sekarang, dengan catatan jelas bahwa ini baseline app-level measurement, bukan production infra benchmark penuh.

### D. QA document sync
Hasil harness dipakai untuk memperbarui tiga dokumen QA utama dan mengganti status `pending` menjadi `partial` atau `verified` jika memang cukup.

## Files Likely to Change

- Create: `scripts/measure-phase5-kpi.mjs`
- Create: `artifacts/kpi-phase5-baseline.json`
- Create: `artifacts/kpi-phase5-summary.md`
- Modify: `docs/qa/kpi-metrics-evidence.md`
- Modify: `docs/qa/nfr-validation-report.md`
- Modify: `docs/qa/load-test-summary.md`
- Modify: `package.json` (script entry)

## Acceptance Criteria

1. ada command tunggal untuk menjalankan baseline measurement,
2. output artifact markdown + json dihasilkan,
3. minimal 4 jalur kontrak terukur,
4. dokumen QA sinkron dengan hasil harness,
5. gap yang belum bisa diukur tetap ditandai jelas, tidak dipalsukan.

## Follow-up

Setelah harness baseline ada, langkah berikutnya:
1. isi KPI docs dengan angka nyata yang tersedia,
2. jalankan manual drills untuk metrik yang masih butuh runtime nyata,
3. evaluasi apakah perlu naik ke tooling load test yang lebih berat.
