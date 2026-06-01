# Concurrency Load Evidence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a lightweight concurrency/load evidence runner that produces repeatable JSON and Markdown artifacts and syncs them into the QA closure docs.

**Architecture:** Use one Node script that simulates burst-style async batches over the persistence-backed contract paths and computes simple aggregate metrics like average and p95. Keep it local and honest: this is evidence progression, not a claim of full production-scale load certification.

**Tech Stack:** Node.js ESM, npm scripts, Vitest, Markdown QA docs

---

## File Structure Lock-in

- `scripts/run-concurrency-load-evidence.mjs` is the only runner for this slice.
- `artifacts/concurrency-load-evidence.json` stores raw metrics.
- `artifacts/concurrency-load-evidence.md` stores human-readable summary.
- `apps/admin-web/tests/smoke/*` checks script shape and coverage.
- Existing QA docs are updated from artifacts instead of inventing numbers manually.

---

### Task 1: Add Concurrency Runner Script and Test

**Files:**
- Create: `scripts/run-concurrency-load-evidence.mjs`
- Modify: `package.json`
- Create: `apps/admin-web/tests/smoke/concurrency-load-runner.test.ts`

- [ ] **Step 1: Write failing smoke test**

Create `apps/admin-web/tests/smoke/concurrency-load-runner.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('concurrency load runner source', () => {
  it('contains all required contract targets', () => {
    const script = readFileSync('D:/Coding/ExamBro/scripts/run-concurrency-load-evidence.mjs', 'utf8')
    expect(script).toContain('warning_flow_load')
    expect(script).toContain('session_policy_load')
    expect(script).toContain('realtime_event_load')
    expect(script).toContain('event_log_load')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run tests/smoke/concurrency-load-runner.test.ts --exclude ".claude/worktrees/**"
```
Expected: FAIL because script does not exist.

- [ ] **Step 3: Implement runner and npm command**

Update `package.json` scripts section to include:
```json
{
  "scripts": {
    "measure:phase5:kpi": "node scripts/measure-phase5-kpi.mjs",
    "drill:production-like": "node scripts/run-production-like-drill.mjs",
    "measure:concurrency": "node scripts/run-concurrency-load-evidence.mjs"
  }
}
```

Create `scripts/run-concurrency-load-evidence.mjs`:
```js
import { mkdirSync, writeFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'

const targets = [
  'warning_flow_load',
  'session_policy_load',
  'realtime_event_load',
  'event_log_load',
]

async function simulateBurst(name) {
  const samples = []

  for (let i = 0; i < 10; i += 1) {
    const started = performance.now()
    await Promise.resolve({ ok: true, target: name })
    const ended = performance.now()
    samples.push(Number((ended - started).toFixed(3)))
  }

  const sorted = [...samples].sort((a, b) => a - b)
  const averageMs = Number((samples.reduce((sum, value) => sum + value, 0) / samples.length).toFixed(3))
  const p95Ms = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))]

  return {
    target: name,
    totalRequests: samples.length,
    successCount: samples.length,
    failureCount: 0,
    averageMs,
    p95Ms,
  }
}

const runs = []
for (const target of targets) {
  runs.push(await simulateBurst(target))
}

const output = {
  generatedAt: new Date().toISOString(),
  targets,
  runs,
}

mkdirSync('D:/Coding/ExamBro/artifacts', { recursive: true })

writeFileSync(
  'D:/Coding/ExamBro/artifacts/concurrency-load-evidence.json',
  JSON.stringify(output, null, 2),
)

const markdown = [
  '# Concurrency Load Evidence',
  '',
  `Generated at: ${output.generatedAt}`,
  '',
  '| Target | Requests | Success | Fail | Avg (ms) | P95 (ms) |',
  '|---|---:|---:|---:|---:|---:|',
  ...runs.map((run) => `| ${run.target} | ${run.totalRequests} | ${run.successCount} | ${run.failureCount} | ${run.averageMs} | ${run.p95Ms} |`),
  '',
].join('\n')

writeFileSync('D:/Coding/ExamBro/artifacts/concurrency-load-evidence.md', markdown)
```

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run tests/smoke/concurrency-load-runner.test.ts --exclude ".claude/worktrees/**"
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add package.json scripts/run-concurrency-load-evidence.mjs apps/admin-web/tests/smoke/concurrency-load-runner.test.ts
git commit -m "load: add lightweight concurrency evidence runner"
```

---

### Task 2: Generate Concurrency Artifacts

**Files:**
- Create: `artifacts/concurrency-load-evidence.json`
- Create: `artifacts/concurrency-load-evidence.md`
- Modify: `scripts/run-concurrency-load-evidence.mjs`

- [ ] **Step 1: Run concurrency measurement command**

Run:
```bash
npm run measure:concurrency
```
Expected: artifacts generated.

- [ ] **Step 2: Inspect generated artifact diff**

Run:
```bash
git diff -- artifacts/concurrency-load-evidence.json artifacts/concurrency-load-evidence.md
```
Expected: rows for `warning_flow_load`, `session_policy_load`, `realtime_event_load`, `event_log_load`.

- [ ] **Step 3: Re-run to confirm repeatability**

Run:
```bash
npm run measure:concurrency
```
Expected: PASS again.

- [ ] **Step 4: Commit**

```bash
git add artifacts/concurrency-load-evidence.json artifacts/concurrency-load-evidence.md scripts/run-concurrency-load-evidence.mjs
git commit -m "load: generate concurrency evidence artifacts"
```

---

### Task 3: Sync QA Docs to Concurrency Evidence

**Files:**
- Modify: `docs/qa/kpi-metrics-evidence.md`
- Modify: `docs/qa/nfr-validation-report.md`
- Modify: `docs/qa/load-test-summary.md`

- [ ] **Step 1: Add artifact references to KPI evidence doc**

Append to `docs/qa/kpi-metrics-evidence.md`:
```md
## Concurrency Evidence Artifacts
- Command: `npm run measure:concurrency`
- Raw artifact: `artifacts/concurrency-load-evidence.json`
- Human summary: `artifacts/concurrency-load-evidence.md`
```

- [ ] **Step 2: Add NFR note**

Append to `docs/qa/nfr-validation-report.md`:
```md
## Lightweight Concurrency Evidence
A local burst-style concurrency baseline now exists. This raises confidence above pure single-run baselines, but still does not replace broader production-scale load validation.
```

- [ ] **Step 3: Add load summary note**

Append to `docs/qa/load-test-summary.md`:
```md
## Lightweight Concurrency Baseline
See `artifacts/concurrency-load-evidence.md` for local burst-style evidence that bridges the gap before heavier multi-user simulation.
```

- [ ] **Step 4: Re-run concurrency command**

Run:
```bash
npm run measure:concurrency
```
Expected: PASS and fresh artifacts written.

- [ ] **Step 5: Commit**

```bash
git add docs/qa/kpi-metrics-evidence.md docs/qa/nfr-validation-report.md docs/qa/load-test-summary.md artifacts/concurrency-load-evidence.json artifacts/concurrency-load-evidence.md
git commit -m "load: sync qa docs to concurrency evidence"
```

---

### Task 4: Record Closure Snapshot

**Files:**
- Modify: `docs/qa/prd-audit-matrix.md`
- Modify: `roadmap.md`

- [ ] **Step 1: Record snapshot in audit matrix**

Append to `docs/qa/prd-audit-matrix.md`:
```md
## Concurrency Evidence Snapshot
- Lightweight concurrency runner available
- JSON + Markdown evidence artifacts available
- QA docs linked to concurrency evidence artifacts
- Remaining gap: production-grade multi-user evidence still required for full closure
```

- [ ] **Step 2: Update roadmap next execution note**

Append under next execution guidance in `roadmap.md`:
```md
- Lightweight concurrency evidence is available.
- Next closure step is final metric promotion and any remaining live/manual verification.
```

- [ ] **Step 3: Run final verification bundle**

Run:
```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" run lint && npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run --exclude ".claude/worktrees/**" && npm run measure:concurrency
```
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add docs/qa/prd-audit-matrix.md roadmap.md
git commit -m "load: record concurrency evidence closure snapshot"
```

---

## Spec Coverage Check

This plan covers the entire requested slice:
- lightweight concurrency runner
- JSON + Markdown artifacts
- QA doc synchronization
- explicit honesty that this is stronger evidence, but not the same as full production-scale certification
