# Production-Like Drill and Load Evidence Design

## Context

Baseline KPI harness sudah tersedia dan repeatable, tetapi masih hanya memberi bukti `partial`. Metric yang tersisa `pending` membutuhkan evidence yang lebih mendekati kondisi nyata, terutama untuk:
- submit success rate
- warning latency
- camera stream delay
- load soal latency
- concurrency/load behavior
- edge-case drills yang masih manual

## Goal

Membangun tahap verifikasi berikutnya yang menghasilkan evidence lebih nyata tanpa langsung meloncat ke infra load-test besar yang mahal atau berisiko.

## Recommended Approach

### Approach A — Production-like local drill pack (recommended)
Buat paket drill terstruktur yang menjalankan skenario end-to-end semi-realistic pada boundary yang sudah persistence-backed, plus pencatatan hasil ke artifact docs.

**Why recommended:**
- lebih nyata dari baseline harness,
- masih aman dijalankan lokal/dev,
- langsung menutup gap `manual-drill-pending` dan `pending` yang paling penting.

### Approach B — Full-scale concurrency tooling dulu
Langsung bangun tooling load besar (k6/artillery) untuk 1000+ behavior.

**Tradeoff:** bagus untuk concurrency, tapi terlalu besar jika warning/camera/load soal single-flow belum dibuktikan di drill semi-realistic.

## Scope

### In scope
1. scripted/manual drill checklist untuk:
   - warning flow round-trip
   - session policy trigger
   - event log persistence observation
   - media room/session mapping sanity check
2. local timing capture untuk:
   - load soal path
   - warning path
   - event persistence path
3. artifact result update ke dokumen QA yang sudah ada

### Out of scope
- real 1000-user distributed load test
- production telemetry backend integration
- browser/video stream benchmark penuh dengan infra eksternal

## Design

### A. Drill runner + evidence template
Tambahkan artifact template yang memaksa operator mengisi:
- scenario
- expected behavior
- observed behavior
- duration/latency
- pass/fail
- follow-up

### B. Focus sequence
Urutan terbaik:
1. warning latency drill
2. load soal latency drill
3. event persistence observation drill
4. camera/session mapping sanity drill
5. mini concurrency simulation (lightweight)

### C. Output
Semua hasil harus mengalir ke:
- `docs/qa/edge-case-matrix.md`
- `docs/qa/kpi-metrics-evidence.md`
- `docs/qa/load-test-summary.md`
- satu artifact baru khusus drill result

## Acceptance Criteria

1. ada paket drill yang repeatable,
2. ada artifact hasil drill,
3. minimal beberapa metric `pending` berubah ke `partial` atau `verified`,
4. edge-case `manual-drill-pending` berkurang nyata,
5. semua hasil tetap jujur jika metric belum benar-benar tertutup.

## Best Next Implementation Slice

Sub-slice pertama yang paling bernilai:
- buat `drill-results.md` template,
- buat script ringan untuk timing warning/load/event path,
- sinkronkan hasilnya ke KPI/NFR docs.
