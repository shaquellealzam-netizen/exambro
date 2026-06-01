# Manual Drill Closure Pack Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create an operator-ready manual drill closure pack for the three remaining live-only edge-case blockers: internet drop, device restart, and app crash.

**Architecture:** Use one evidence template plus one scenario checklist document. Keep this slice documentation-first and operator-facing because these scenarios cannot be honestly closed by local scripts alone. Then sync QA docs so the remaining work is operational, not ambiguous.

**Tech Stack:** Markdown docs, existing QA artifacts, Vitest smoke test for document structure

---

## File Structure Lock-in

- `docs/qa/manual-drill-closure-pack.md` is the operator-facing execution pack.
- `docs/qa/drill-results.md` remains the raw reusable template.
- `apps/admin-web/tests/smoke/manual-drill-pack.test.ts` validates pack structure.
- `docs/qa/edge-case-matrix.md`, `docs/qa/prd-audit-matrix.md`, and `roadmap.md` point to the pack.

---

### Task 1: Add Manual Drill Closure Pack

**Files:**
- Create: `docs/qa/manual-drill-closure-pack.md`
- Create: `apps/admin-web/tests/smoke/manual-drill-pack.test.ts`

- [ ] **Step 1: Write failing smoke test**

Create `apps/admin-web/tests/smoke/manual-drill-pack.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('manual drill closure pack', () => {
  it('contains all remaining blocker scenarios', () => {
    const pack = readFileSync('D:/Coding/ExamBro/docs/qa/manual-drill-closure-pack.md', 'utf8')
    expect(pack).toContain('Internet Drop Drill')
    expect(pack).toContain('Device Restart Drill')
    expect(pack).toContain('App Crash Drill')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run tests/smoke/manual-drill-pack.test.ts --exclude ".claude/worktrees/**"
```
Expected: FAIL because the pack file does not exist.

- [ ] **Step 3: Create the manual drill pack**

Create `docs/qa/manual-drill-closure-pack.md`:
```md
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
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run tests/smoke/manual-drill-pack.test.ts --exclude ".claude/worktrees/**"
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add docs/qa/manual-drill-closure-pack.md apps/admin-web/tests/smoke/manual-drill-pack.test.ts
git commit -m "drill: add manual closure pack for live blockers"
```

---

### Task 2: Sync QA Docs to Manual Drill Pack

**Files:**
- Modify: `docs/qa/edge-case-matrix.md`
- Modify: `docs/qa/prd-audit-matrix.md`
- Modify: `roadmap.md`

- [ ] **Step 1: Update edge-case matrix**

Append to `docs/qa/edge-case-matrix.md`:
```md
## Manual Drill Closure Pack
- Operator pack: `docs/qa/manual-drill-closure-pack.md`
- Remaining live-only blockers should be closed using this pack before promotion to `verified`.
```

- [ ] **Step 2: Update PRD audit matrix**

Append to `docs/qa/prd-audit-matrix.md`:
```md
## Remaining Live-Only Blockers
- Internet drop drill pack available
- Device restart drill pack available
- App crash drill pack available
- Full PRD closure still depends on operator-filled evidence from these drills
```

- [ ] **Step 3: Update roadmap next execution note**

Append under next execution guidance in `roadmap.md`:
```md
- Manual drill closure pack is ready for internet drop, device restart, and app crash.
- Final PRD closure now depends on operator-filled live evidence for these scenarios.
```

- [ ] **Step 4: Run verification**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" run lint && npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run --exclude ".claude/worktrees/**"
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add docs/qa/edge-case-matrix.md docs/qa/prd-audit-matrix.md roadmap.md
git commit -m "drill: sync live blocker closure pack"
```

---

## Spec Coverage Check

This plan covers the full requested slice:
- operator-ready pack
- all three remaining live-only blocker scenarios
- QA doc sync that makes final blocker ownership explicit

It intentionally does not pretend to automate or verify those live drills without operator evidence.
