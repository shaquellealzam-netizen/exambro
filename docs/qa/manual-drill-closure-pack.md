# Manual Drill Closure Pack

Dokumen ini dipakai operator untuk menutup tiga blocker edge-case terakhir.

## Internet Drop Drill
- Setup: student app aktif, exam session berjalan
- Trigger: putuskan koneksi internet saat ujian aktif
- Expected:
  - app masuk state kehilangan koneksi
  - tidak crash
  - warning/event path tidak corrupt
- Capture:
  - timestamp mulai
  - timestamp recovery
  - screenshot / note observasi
  - pass/fail

## Device Restart Drill
- Setup: student app aktif, exam session berjalan
- Trigger: restart device di tengah sesi
- Expected:
  - app dapat dibuka kembali
  - state recovery / re-entry behavior tercatat
  - tidak ada corruption pada session/event trail
- Capture:
  - timestamp restart
  - timestamp app kembali aktif
  - hasil recovery
  - pass/fail

## App Crash Drill
- Setup: student app aktif, exam session berjalan
- Trigger: paksa crash / terminate app saat ujian aktif
- Expected:
  - evidence crash/recovery tercatat
  - perilaku relaunch jelas
  - operator bisa menilai apakah session aman atau gagal
- Capture:
  - crash trigger method
  - timestamp relaunch
  - observed recovery
  - pass/fail
