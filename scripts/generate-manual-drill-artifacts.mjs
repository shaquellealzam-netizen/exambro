import { mkdirSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'

const inputPath = process.argv[2]
if (!inputPath) {
  console.error('Usage: node scripts/generate-manual-drill-artifacts.mjs <template.json>')
  process.exit(1)
}

let raw
try {
  raw = JSON.parse(await import('node:fs').then((fn) => fn.readFileSync(inputPath, 'utf8')))
} catch {
  console.error('Failed to read template file:', inputPath)
  process.exit(1)
}

const required = ['operator', 'device', 'examSession', 'steps', 'verdict']
for (const key of required) {
  if (!(key in raw)) {
    console.error(`Template missing required field: ${key}`)
    process.exit(1)
  }
}

const device = raw.device || {}
const examSession = raw.examSession || {}

const lines = []

lines.push('# Manual Drill Evidence')
lines.push('')
lines.push(`**Verdict:** ${raw.verdict ?? 'fail'}`)
lines.push(`**Operator:** ${raw.operator || '-'}`)
lines.push(`**Generated at:** ${raw.generatedAt || new Date().toISOString()}`)
lines.push('')

lines.push('## Device')
lines.push(`- Model: ${device.model || '-'}`)
lines.push(`- Android: ${device.androidVersion || '-'}`)
lines.push(`- Build: ${device.buildType || '-'}`)
lines.push('')

lines.push('## Exam session')
lines.push(`- sessionId: ${examSession.sessionId || '-'}`)
lines.push(`- examId: ${examSession.examId || '-'}`)
lines.push(`- studentId: ${examSession.studentId || '-'}`)
lines.push('')

lines.push('| Step | Action | Observed | Pass | T0 | T1 |')
lines.push('|---|---|:---:|---:|---:|')
for (const s of raw.steps || []) {
  lines.push(`| | ${s.action || '-'} | ${s.observed || '-'} | ${s.pass ? 'Yes' : 'No'} | ${s.t0 || '-'} | ${s.t1 || '-'} |`)
}
lines.push('')

if (raw.notes) {
  lines.push(`## Notes\n\n${raw.notes}\n`)
}

const outputName = basename(inputPath).replace('.json', '')
const outMd = `artifacts/${outputName}.md`

mkdirSync('D:/Coding/ExamBro/.claude/worktrees/phase6-closure-abc/artifacts', { recursive: true })
writeFileSync(`D:/Coding/ExamBro/.claude/worktrees/phase6-closure-abc/${outMd}`, lines.join('\n'))
console.log(`Written: ${outMd}`)
