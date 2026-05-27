# Edge-Case Reliability Matrix

Dokumen ini melacak edge-case dari `PRD.md` dan status verifikasi tiap skenario.

Status legend:
- `implemented-boundary` = behavior boundary sudah ada di code
- `manual-drill-pending` = perlu drill manual/live runtime
- `verified` = sudah diverifikasi dengan evidence

| Edge Case | Current Status | Evidence / Notes | Next Action |
|---|---|---|---|
| Internet terputus | manual-drill-pending | Belum ada drill runtime terbaru pada phase 5 | Jalankan drill pada student exam runtime live |
| Kamera mati | implemented-boundary | `CameraRequirementGuard.cameraStateEvent(false)` -> `camera_disabled` | Drill manual untuk transisi saat ujian aktif |
| Permission kamera ditolak | implemented-boundary | `CameraRequirementGuard.canStartExam(false, true)` -> `false` | Verifikasi di device/emulator nyata |
| Device restart | manual-drill-pending | Belum ada evidence sesi restore pasca restart | Tambah drill restart saat ujian berjalan |
| App crash | manual-drill-pending | Belum ada crash-recovery evidence terbaru | Simulasikan crash dan cek behavior session |
| Peringatan gagal terkirim | implemented-boundary | Warning flow function ada, tapi failure-path belum dibuktikan live | Tambah skenario API failure untuk warning-send |
| Video soal gagal load | implemented-boundary | `MediaQuestionRenderer` punya fallback `media-unavailable` | Drill manual dengan URL media invalid |
| Server overload | manual-drill-pending | Belum ada hasil load/stress test terbaru pada phase 5 | Jalankan load test dan isi hasil di NFR report |

## Re-run Note After Persistence Hardening

Manual drills berikut harus dijalankan ulang pada boundary yang sudah persistence-backed:
- internet terputus
- kamera mati / permission ditolak
- peringatan gagal terkirim
- video soal gagal load
- app crash / restart

## Production-Like Drill Link
Lihat `artifacts/production-like-drill-results.md` untuk snapshot drill terbaru.

## Closure Criteria

Semua row harus menjadi `verified` sebelum Task 19 closure PRD-complete.
