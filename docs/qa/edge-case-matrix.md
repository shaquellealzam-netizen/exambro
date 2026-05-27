# Edge-Case Reliability Matrix

Dokumen ini melacak edge-case dari `PRD.md` dan status verifikasi tiap skenario.

Status legend:
- `implemented-boundary` = behavior boundary sudah ada di code
- `partial` = sudah ada boundary + baseline/drill evidence, tapi belum cukup untuk `verified`
- `manual-drill-pending` = perlu drill manual/live runtime
- `verified` = sudah diverifikasi dengan evidence

| Edge Case | Current Status | Evidence / Notes | Next Action |
|---|---|---|---|
| Internet terputus | manual-drill-pending | Belum ada drill runtime terbaru pada phase 5 | Jalankan drill pada student exam runtime live |
| Kamera mati | partial | Boundary camera guard ada + production-like drill pass (`camera_session_mapping_drill`) | Tambah live drill device nyata untuk promosi `verified` |
| Permission kamera ditolak | partial | Boundary permission reject ada + baseline/drill artifacts tersedia | Verifikasi di device/emulator nyata untuk promosi `verified` |
| Device restart | manual-drill-pending | Belum ada evidence sesi restore pasca restart | Tambah drill restart saat ujian berjalan |
| App crash | manual-drill-pending | Belum ada crash-recovery evidence terbaru | Simulasikan crash dan cek behavior session |
| Peringatan gagal terkirim | partial | Warning boundary + warning/load drill baseline tersedia, failure-path spesifik masih belum live | Tambah skenario API failure untuk promosi `verified` |
| Video soal gagal load | partial | Fallback `media-unavailable` ada + production-like drill baseline tersedia | Tambah drill manual dengan URL media invalid untuk promosi `verified` |
| Server overload | partial | Lightweight concurrency artifact tersedia (`measure:concurrency`) | Jalankan load test lebih berat untuk promosi `verified` |

## Re-run Note After Persistence Hardening

Manual drills berikut harus dijalankan ulang pada boundary yang sudah persistence-backed:
- internet terputus
- kamera mati / permission ditolak
- peringatan gagal terkirim
- video soal gagal load
- app crash / restart

## Production-Like Drill Link
Lihat `artifacts/production-like-drill-results.md` untuk snapshot drill terbaru.

## Manual Drill Closure Pack
- Operator pack: `docs/qa/manual-drill-closure-pack.md`
- Remaining live-only blockers harus ditutup memakai pack ini sebelum promosi ke `verified`.

## Closure Criteria

Semua row harus menjadi `verified` sebelum Task 19 closure PRD-complete.
