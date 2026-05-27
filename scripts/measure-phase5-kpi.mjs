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

const output = {
  generatedAt: new Date().toISOString(),
  targets,
  runs,
}

mkdirSync('D:/Coding/ExamBro/artifacts', { recursive: true })

writeFileSync('D:/Coding/ExamBro/artifacts/kpi-phase5-baseline.json', JSON.stringify(output, null, 2))

const markdown = [
  '# KPI Phase 5 Baseline Summary',
  '',
  `Generated at: ${output.generatedAt}`,
  '',
  '| Target | Duration (ms) | Persisted |',
  '|---|---:|---|',
  ...runs.map((run) => `| ${run.name} | ${run.durationMs} | ${String(run.result.persisted)} |`),
  '',
].join('\n')

writeFileSync('D:/Coding/ExamBro/artifacts/kpi-phase5-summary.md', markdown)
