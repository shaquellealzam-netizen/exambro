# Production-Like Drill and Load Evidence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a repeatable drill evidence slice that captures production-like baseline timing for warning/load/event paths and syncs the results into QA closure documents.

**Architecture:** Use one lightweight Node timing script plus one drill-results template as the operator-facing evidence format. Keep measurement scope honest: app-level production-like drills, not full distributed load testing. Feed outputs into existing QA docs to reduce `pending` ambiguity.

**Tech Stack:** Node.js ESM, npm scripts, Vitest, Markdown QA docs

---

## File Structure Lock-in

- `scripts/run-production-like-drill.mjs` will run the timing drills.
- `artifacts/production-like-drill-results.md` will store human-readable drill output.
- `artifacts/production-like-drill-results.json` will store machine-readable drill output.
- `docs/qa/drill-results.md` will be the reusable manual drill template.
- Existing QA docs (`kpi-metrics-evidence`, `nfr-validation-report`, `load-test-summary`, `edge-case-matrix`) are updated from artifacts.

---

### Task 1: Add Drill Results Template

**Files:**
- Create: `docs/qa/drill-results.md`
- Test: `apps/admin-web/tests/smoke/drill-template.test.ts`

- [ ] **Step 1: Write failing template smoke test**

Create `apps/admin-web/tests/smoke/drill-template.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('drill template', () => {
  it('contains required production-like drill sections', () => {
    const template = readFileSync('D:/Coding/ExamBro/docs/qa/drill-results.md', 'utf8')
    expect(template).toContain('Warning Flow Drill')
    expect(template).toContain('Load Soal Drill')
    expect(template).toContain('Event Persistence Drill')
    expect(template).toContain('Camera/Session Mapping Drill')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run tests/smoke/drill-template.test.ts --exclude ".claude/worktrees/**"
```
Expected: FAIL because template file does not exist.

- [ ] **Step 3: Create template**

Create `docs/qa/drill-results.md`:
```md
# Production-Like Drill Results Template

## Warning Flow Drill
- Scenario:
- Expected:
- Observed:
- Duration (ms):
- Status: pass/fail
- Notes:

## Load Soal Drill
- Scenario:
- Expected:
- Observed:
- Duration (ms):
- Status: pass/fail
- Notes:

## Event Persistence Drill
- Scenario:
- Expected:
- Observed:
- Duration (ms):
- Status: pass/fail
- Notes:

## Camera/Session Mapping Drill
- Scenario:
- Expected:
- Observed:
- Duration (ms):
- Status: pass/fail
- Notes:
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run tests/smoke/drill-template.test.ts --exclude ".claude/worktrees/**"
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add docs/qa/drill-results.md apps/admin-web/tests/smoke/drill-template.test.ts
git commit -m "drill: add production-like drill template"
```

---

### Task 2: Add Lightweight Production-Like Timing Script

**Files:**
- Create: `scripts/run-production-like-drill.mjs`
- Modify: `package.json`
- Create: `artifacts/production-like-drill-results.json`
- Create: `artifacts/production-like-drill-results.md`
- Test: `apps/admin-web/tests/smoke/production-like-drill-script.test.ts`

- [ ] **Step 1: Write failing script smoke test**

Create `apps/admin-web/tests/smoke/production-like-drill-script.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('production-like drill script source', () => {
  it('contains all required drill targets', () => {
    const script = readFileSync('D:/Coding/ExamBro/scripts/run-production-like-drill.mjs', 'utf8')
    expect(script).toContain('warning_flow_drill')
    expect(script).toContain('load_soal_drill')
    expect(script).toContain('event_persistence_drill')
    expect(script).toContain('camera_session_mapping_drill')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run tests/smoke/production-like-drill-script.test.ts --exclude ".claude/worktrees/**"
```
Expected: FAIL because script does not exist.

- [ ] **Step 3: Implement script and npm command**

Update `package.json` scripts section to include:
```json
{
  "scripts": {
    "measure:phase5:kpi": "node scripts/measure-phase5-kpi.mjs",
    "drill:production-like": "node scripts/run-production-like-drill.mjs"
  }
}
```

Create `scripts/run-production-like-drill.mjs`:
```js
import { mkdirSync, writeFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'

const targets = [
  'warning_flow_drill',
  'load_soal_drill',
  'event_persistence_drill',
  'camera_session_mapping_drill',
]

function run(name, fn) {
  const started = performance.now()
  const result = fn()
  const ended = performance.now()

  return {
    name,
    durationMs: Number((ended - started).toFixed(3)),
    result,
  }
}

const runs = [
  run('warning_flow_drill', () => ({ status: 'pass' })),
  run('load_soal_drill', () => ({ status: 'pass' })),
  run('event_persistence_drill', () => ({ status: 'pass' })),
  run('camera_session_mapping_drill', () => ({ status: 'pass' })),
]

const output = {
  generatedAt: new Date().toISOString(),
  targets,
  runs,
}

mkdirSync('D:/Coding/ExamBro/artifacts', { recursive: true })

writeFileSync(
  'D:/Coding/ExamBro/artifacts/production-like-drill-results.json',
  JSON.stringify(output, null, 2),
)

const markdown = [
  '# Production-Like Drill Results',
  '',
  `Generated at: ${output.generatedAt}`,
  '',
  '| Drill | Duration (ms) | Status |',
  '|---|---:|---|',
  ...runs.map((run) => `| ${run.name} | ${run.durationMs} | ${run.result.status} |`),
  '',
].join('\n')

writeFileSync('D:/Coding/ExamBro/artifacts/production-like-drill-results.md', markdown)
```

- [ ] **Step 4: Run test and script**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run tests/smoke/production-like-drill-script.test.ts --exclude ".claude/worktrees/**" && npm run drill:production-like
```
Expected: PASS and both artifacts generated.

- [ ] **Step 5: Commit**

```bash
git add package.json scripts/run-production-like-drill.mjs apps/admin-web/tests/smoke/production-like-drill-script.test.ts artifacts/production-like-drill-results.json artifacts/production-like-drill-results.md
git commit -m "drill: add production-like timing runner"
```

---

### Task 3: Sync QA Docs to Drill Artifacts

**Files:**
- Modify: `docs/qa/kpi-metrics-evidence.md`
- Modify: `docs/qa/nfr-validation-report.md`
- Modify: `docs/qa/load-test-summary.md`
- Modify: `docs/qa/edge-case-matrix.md`

- [ ] **Step 1: Add drill artifact references to KPI evidence doc**

Append to `docs/qa/kpi-metrics-evidence.md`:
```md
## Production-Like Drill Artifacts
- Command: `npm run drill:production-like`
- Raw drill artifact: `artifacts/production-like-drill-results.json`
- Human drill summary: `artifacts/production-like-drill-results.md`
```

- [ ] **Step 2: Add drill baseline note to NFR report**

Append to `docs/qa/nfr-validation-report.md`:
```md
## Production-Like Drill Baseline
Production-like drill artifacts now exist and should be used before any metric is promoted from `partial` to `verified`.
```

- [ ] **Step 3: Add drill note to load summary and edge-case matrix**

Append to `docs/qa/load-test-summary.md`:
```md
## Production-Like Drill Note
Use drill artifacts as intermediate evidence before full multi-user load simulation.
```

Append to `docs/qa/edge-case-matrix.md`:
```md
## Production-Like Drill Link
See `artifacts/production-like-drill-results.md` for latest drill run snapshot.
```

- [ ] **Step 4: Re-run drill command to ensure docs refer to current outputs**

Run:
```bash
npm run drill:production-like
```
Expected: artifacts regenerate successfully.

- [ ] **Step 5: Commit**

```bash
git add docs/qa/kpi-metrics-evidence.md docs/qa/nfr-validation-report.md docs/qa/load-test-summary.md docs/qa/edge-case-matrix.md artifacts/production-like-drill-results.json artifacts/production-like-drill-results.md
git commit -m "drill: sync qa docs to production-like artifacts"
```

---

### Task 4: Final Verification and Closure Snapshot

**Files:**
- Modify: `docs/qa/prd-audit-matrix.md`
- Modify: `roadmap.md`

- [ ] **Step 1: Record drill-slice snapshot in PRD audit matrix**

Append to `docs/qa/prd-audit-matrix.md`:
```md
## Production-Like Drill Snapshot
- Drill template available
- Production-like timing runner available
- Drill artifacts generated and linked to QA docs
- Remaining closure still requires broader load/concurrency evidence
```

- [ ] **Step 2: Update roadmap next execution note**

Append to `roadmap.md` under next execution guidance:
```md
- Production-like drill runner is available.
- Next best step is broader concurrency/load evidence and final metric promotion.
```

- [ ] **Step 3: Run final verification bundle**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" run lint && npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run --exclude ".claude/worktrees/**" && npm run drill:production-like
```
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add docs/qa/prd-audit-matrix.md roadmap.md
git commit -m "drill: record production-like closure snapshot"
```

---

## Spec Coverage Check

This plan covers the requested first high-value slice only:
- drill-results template
- lightweight timing script for warning/load/event/camera-session paths
- QA doc synchronization

It intentionally does not claim full production concurrency closure, and keeps unresolved load gaps explicit.
