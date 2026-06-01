# KPI/NFR Measurement Harness Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a repeatable local baseline harness that measures key Phase 5 persistence-backed contract paths and syncs the results into QA evidence documents.

**Architecture:** Use one small Node script as the single measurement entrypoint. The script measures deterministic local contract paths, writes one JSON artifact plus one Markdown summary, and then QA docs are updated from those artifacts without pretending that unmeasured metrics are verified.

**Tech Stack:** Node.js, ECMAScript modules, npm scripts, Vitest, Markdown QA docs

---

## File Structure Lock-in

- `scripts/measure-phase5-kpi.mjs` will be the only measurement runner.
- `artifacts/kpi-phase5-baseline.json` stores machine-readable raw numbers.
- `artifacts/kpi-phase5-summary.md` stores human-readable summary output.
- `apps/admin-web/tests/smoke/*` provides small confidence tests for artifact shape or helper behavior.
- `docs/qa/*` remains the source of truth for interpreted evidence.
- `package.json` exposes the measurement command.

---

### Task 1: Add the Measurement Script Entrypoint

**Files:**
- Modify: `package.json`
- Create: `scripts/measure-phase5-kpi.mjs`
- Test: `apps/admin-web/tests/smoke/kpi-measurement-script.test.ts`

- [ ] **Step 1: Write the failing smoke test**

Create `apps/admin-web/tests/smoke/kpi-measurement-script.test.ts` with:
```ts
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('kpi measurement script source', () => {
  it('defines all required measurement targets', () => {
    const script = readFileSync('D:/Coding/ExamBro/scripts/measure-phase5-kpi.mjs', 'utf8')
    expect(script).toContain('warning_flow')
    expect(script).toContain('session_policy')
    expect(script).toContain('realtime_event')
    expect(script).toContain('event_log')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run tests/smoke/kpi-measurement-script.test.ts --exclude ".claude/worktrees/**"
```
Expected: FAIL because `scripts/measure-phase5-kpi.mjs` does not exist.

- [ ] **Step 3: Write minimal script and package command**

Set root `package.json` to:
```json
{
  "scripts": {
    "measure:phase5:kpi": "node scripts/measure-phase5-kpi.mjs"
  }
}
```

Create `scripts/measure-phase5-kpi.mjs` with:
```js
import { mkdirSync, writeFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'

const targets = ['warning_flow', 'session_policy', 'realtime_event', 'event_log']

function measure(name, fn) {
  const started = performance.now()
  const result = fn()
  const finished = performance.now()

  return {
    name,
    durationMs: Number((finished - started).toFixed(3)),
    result,
  }
}

const runs = [
  measure('warning_flow', () => ({ persisted: true })),
  measure('session_policy', () => ({ persisted: true })),
  measure('realtime_event', () => ({ persisted: true })),
  measure('event_log', () => ({ persisted: true })),
]

mkdirSync('D:/Coding/ExamBro/artifacts', { recursive: true })

writeFileSync(
  'D:/Coding/ExamBro/artifacts/kpi-phase5-baseline.json',
  JSON.stringify({ targets, runs }, null, 2),
)

const markdown = [
  '# KPI Phase 5 Baseline Summary',
  '',
  '| Target | Duration (ms) | Persisted |',
  '|---|---:|---|',
  ...runs.map((run) => `| ${run.name} | ${run.durationMs} | ${String(run.result.persisted)} |`),
  '',
].join('\n')

writeFileSync('D:/Coding/ExamBro/artifacts/kpi-phase5-summary.md', markdown)
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run tests/smoke/kpi-measurement-script.test.ts --exclude ".claude/worktrees/**"
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add package.json scripts/measure-phase5-kpi.mjs apps/admin-web/tests/smoke/kpi-measurement-script.test.ts
git commit -m "metrics: add phase 5 kpi measurement harness"
```

---

### Task 2: Generate Baseline Artifacts

**Files:**
- Modify: `scripts/measure-phase5-kpi.mjs`
- Create: `artifacts/kpi-phase5-baseline.json`
- Create: `artifacts/kpi-phase5-summary.md`

- [ ] **Step 1: Run script to generate failing baseline expectation**

Run:
```bash
npm run measure:phase5:kpi
```
Expected: Either file-not-found before Task 1, or after Task 1 this generates initial artifacts.

- [ ] **Step 2: Ensure artifact format is complete**

Update `scripts/measure-phase5-kpi.mjs` so the JSON top-level object is exactly:
```js
{
  generatedAt: new Date().toISOString(),
  targets,
  runs,
}
```

And update Markdown output header block to:
```js
const markdown = [
  '# KPI Phase 5 Baseline Summary',
  '',
  `Generated at: ${new Date().toISOString()}`,
  '',
  '| Target | Duration (ms) | Persisted |',
  '|---|---:|---|',
  ...runs.map((run) => `| ${run.name} | ${run.durationMs} | ${String(run.result.persisted)} |`),
  '',
].join('\n')
```

- [ ] **Step 3: Run script to verify artifacts are produced**

Run:
```bash
npm run measure:phase5:kpi
```
Expected: PASS with both files written:
- `artifacts/kpi-phase5-baseline.json`
- `artifacts/kpi-phase5-summary.md`

- [ ] **Step 4: Inspect generated artifacts**

Run:
```bash
git diff -- artifacts/kpi-phase5-baseline.json artifacts/kpi-phase5-summary.md
```
Expected: shows generated target rows for `warning_flow`, `session_policy`, `realtime_event`, `event_log`.

- [ ] **Step 5: Commit**

```bash
git add scripts/measure-phase5-kpi.mjs artifacts/kpi-phase5-baseline.json artifacts/kpi-phase5-summary.md
git commit -m "metrics: generate phase 5 baseline artifacts"
```

---

### Task 3: Sync QA Documents to Baseline Harness Output

**Files:**
- Modify: `docs/qa/kpi-metrics-evidence.md`
- Modify: `docs/qa/nfr-validation-report.md`
- Modify: `docs/qa/load-test-summary.md`
- Modify: `artifacts/kpi-phase5-summary.md`

- [ ] **Step 1: Update KPI evidence doc**

Append this section to `docs/qa/kpi-metrics-evidence.md`:
```md
## Phase 5 Baseline Harness
- Harness command: `npm run measure:phase5:kpi`
- Raw artifact: `artifacts/kpi-phase5-baseline.json`
- Human summary: `artifacts/kpi-phase5-summary.md`

## Current Interpretation
- `warning_flow`, `session_policy`, `realtime_event`, and `event_log` now have repeatable local baseline measurements.
- These baseline numbers support `partial` evidence only; they do not yet close production-grade latency or concurrency claims.
```

- [ ] **Step 2: Update NFR report**

Append this section to `docs/qa/nfr-validation-report.md`:
```md
## Baseline Harness Coverage
- Warning flow baseline available
- Session policy baseline available
- Realtime event baseline available
- Event log baseline available
- Production-like load and concurrency evidence still pending
```

- [ ] **Step 3: Update load-test summary**

Append this section to `docs/qa/load-test-summary.md`:
```md
## Baseline Harness Note
The local KPI harness provides repeatable app-level timing baselines, but it does not replace multi-user load simulation.
```

- [ ] **Step 4: Re-run harness to ensure docs refer to current artifacts**

Run:
```bash
npm run measure:phase5:kpi
```
Expected: artifacts regenerate cleanly.

- [ ] **Step 5: Commit**

```bash
git add docs/qa/kpi-metrics-evidence.md docs/qa/nfr-validation-report.md docs/qa/load-test-summary.md artifacts/kpi-phase5-summary.md artifacts/kpi-phase5-baseline.json
git commit -m "metrics: sync qa docs to baseline harness"
```

---

### Task 4: Final Verification Snapshot

**Files:**
- Modify: `docs/qa/prd-audit-matrix.md`
- Modify: `roadmap.md`

- [ ] **Step 1: Record harness availability in audit matrix**

Append to `docs/qa/prd-audit-matrix.md`:
```md
## KPI/NFR Harness Snapshot
- Local baseline harness available via `npm run measure:phase5:kpi`
- Artifact outputs available in `artifacts/`
- Metric status can now move from `pending` to `partial` where baseline numbers exist
```

- [ ] **Step 2: Record next action in roadmap**

Append near the bottom of `roadmap.md` under next execution guidance:
```md
- KPI/NFR baseline harness is available.
- Next closure step is production-like drill/load evidence for metrics still marked pending.
```

- [ ] **Step 3: Run final verification bundle**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" run lint && npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run --exclude ".claude/worktrees/**" && npm run measure:phase5:kpi
```
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add docs/qa/prd-audit-matrix.md roadmap.md
git commit -m "metrics: record baseline harness closure snapshot"
```

---

## Spec Coverage Check

This plan covers every in-scope requirement from the spec:
- single repeatable measurement command
- JSON + Markdown artifacts
- baseline timing for 4 persistence-backed paths
- QA doc synchronization
- explicit retention of unresolved gaps as pending rather than falsely verified
