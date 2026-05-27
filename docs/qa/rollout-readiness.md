# Rollout Readiness

Dokumen ini memetakan fase rollout dari PRD ke gate yang bisa diperiksa.

## Phase 1 — Internal Testing
- [ ] Admin + student live flow smoke lengkap
- [ ] Warning flow live diverifikasi
- [ ] Event log dan realtime pipeline diverifikasi
- [ ] Edge-case matrix direview

## Phase 2 — Simulasi 100 Siswa
- [ ] Load simulation dijalankan
- [ ] Submit success dicatat
- [ ] Warning latency dicatat
- [ ] Camera delay dicatat

## Phase 3 — Pilot School
- [ ] Security review complete
- [ ] RBAC review complete
- [ ] UAT checklist complete
- [ ] NFR report reviewed

## Phase 4 — Multi-school Beta
- [ ] Multi-tenant / multi-school workflow reviewed
- [ ] Session policy reviewed under wider concurrency
- [ ] Monitoring and grading flows stable

## Phase 5 — Public Release Gate
- [ ] PRD audit matrix closed
- [ ] Remaining pending NFR items resolved or explicitly waived
- [ ] Rollback / incident notes reviewed
