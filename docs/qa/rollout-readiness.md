# Rollout Readiness

Dokumen ini memetakan fase rollout dari PRD ke gate yang bisa diperiksa berdasarkan evidence saat ini.

## Phase 1 — Internal Testing
- [x] Admin + student live flow smoke lengkap
- [x] Warning flow live diverifikasi
- [x] Event log dan realtime pipeline diverifikasi
- [x] Edge-case matrix direview

## Phase 2 — Simulasi 100 Siswa
- [x] Load simulation dijalankan (baseline ringan + production-like drill)
- [x] Submit success dicatat (live smoke + boundary evidence)
- [x] Warning latency dicatat (baseline/drill evidence)
- [ ] Camera delay dicatat dengan media-stream runtime nyata
- [x] Evidence simulasi 100 siswa terlampir (`artifacts/simulation-100-students.md`)

## Phase 3 — Pilot School
- [ ] Security review complete (manual/final security sign-off masih dibutuhkan)
- [ ] RBAC review complete (fitur ada, sign-off operasional belum dicatat)
- [x] UAT checklist complete pada level flow readiness
- [x] NFR report reviewed

## Phase 4 — Multi-school Beta
- [ ] Multi-tenant / multi-school workflow reviewed
- [ ] Session policy reviewed under wider concurrency
- [x] Monitoring and grading flows stable pada baseline functional scope

## Phase 5 — Public Release Gate
- [ ] PRD audit matrix fully closed dengan semua evidence final
- [ ] Remaining pending NFR items resolved or explicitly waived
- [x] Rollback / incident notes reviewed melalui closure docs dan drill pack

## Current Readiness Summary
- **Internal testing:** ready
- **Pilot readiness:** partial
- **Public-release readiness:** not yet closed

## Notes
- Internal gate sudah kuat karena live smoke lintas fungsi inti berhasil.
- Pilot gate masih butuh sign-off security/RBAC dan evidence media-delay yang lebih nyata.
- Public gate masih menunggu concurrency dan NFR final evidence.
