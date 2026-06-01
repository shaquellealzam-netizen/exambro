# Concurrency and Load Evidence Design

## Context

Kita sudah punya:
- KPI baseline harness
- production-like drill runner

Gap terbesar yang tersisa untuk closure PRD adalah evidence concurrency/load yang lebih kuat agar metrik utama bisa naik dari `partial` ke `verified`.

## Goal

Menyediakan bukti load/concurrency yang repeatable pada level lokal/dev untuk menunjukkan perilaku sistem saat request burst dijalankan, sambil tetap jujur bahwa ini belum setara uji produksi skala penuh.

## Recommended Approach

### Approach A — Lightweight concurrency runner (recommended)
Bangun script Node sederhana yang menembakkan sejumlah batch async run ke jalur kontrak utama (warning/session/realtime/event-log mock path) dan mencatat:
- total request
- success/fail count
- p95/p99 sederhana
- average duration

**Why recommended:**
- cepat dieksekusi,
- repeatable,
- cukup untuk evidence progression sebelum load test infra besar.

### Approach B — k6/artillery now
Lebih kuat untuk skenario besar, tapi setup lebih berat dan belum perlu untuk slice cepat saat ini.

## Scope

### In Scope
1. Script `concurrency-load-runner`
2. Artifact JSON + Markdown hasil run
3. Sinkronisasi dokumen QA metrics/load

### Out of Scope
- distributed 1000+ real client simulation
- production infra benchmark

## Acceptance Criteria

1. Ada command tunggal untuk menjalankan concurrency evidence runner.
2. Artifact JSON + Markdown terbentuk tiap run.
3. Dokumen QA ter-update dengan angka hasil run.
4. Status metric terkait concurrency/load bisa naik dari `pending/partial` ke kondisi yang lebih jelas (tetap jujur jika belum `verified`).
