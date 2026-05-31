import { mkdirSync, writeFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'

const BASE_URL = process.env.SUPABASE_URL ?? 'https://leitkpdcadpsyiciwouu.supabase.co'
const ANON_KEY = process.env.SUPABASE_ANON_KEY ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxlaXRrcGRjYWRwc3lpY2l3b3V1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2MzgxMzAsImV4cCI6MjA5NTIxNDEzMH0.zJNUbKJ0i3XHi_q4uSJE-b2bgOw1a0MRJqT0kulL3yA'
const STUDENT_COUNT = 100

async function postJson(path, payload) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ANON_KEY}`,
    },
    body: JSON.stringify(payload),
  })

  const body = await response.json()
  if (!response.ok) {
    throw new Error(body.error ?? `request_failed:${path}`)
  }
  return body
}

async function getJson(path) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${ANON_KEY}`,
    },
  })

  const body = await response.json()
  if (!response.ok) {
    throw new Error(body.error ?? `request_failed:${path}`)
  }
  return body
}

function avg(values) {
  return Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(3))
}

function p95(values) {
  const sorted = [...values].sort((a, b) => a - b)
  return Number(sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))].toFixed(3))
}

async function runStudent(index) {
  const timings = {}

  let started = performance.now()
  const auth = await postJson('/functions/v1/auth-session', {
    token: 'TEST123',
    studentId: `student-sim-${index.toString().padStart(3, '0')}`,
  })
  timings.authMs = Number((performance.now() - started).toFixed(3))

  started = performance.now()
  const loaded = await getJson(`/functions/v1/load-soal?exam_id=${auth.examId}&session_id=${auth.sessionId}`)
  timings.loadSoalMs = Number((performance.now() - started).toFixed(3))

  const firstQuestion = loaded.questions?.[0]
  if (!firstQuestion) throw new Error('no_question_returned')

  started = performance.now()
  const submitted = await postJson('/functions/v1/submit-jawaban', {
    sessionId: auth.sessionId,
    questionId: firstQuestion.id,
    answer: 'B',
    isFinal: false,
  })
  timings.submitMs = Number((performance.now() - started).toFixed(3))

  return {
    studentId: `student-sim-${index.toString().padStart(3, '0')}`,
    examId: auth.examId,
    sessionId: auth.sessionId,
    questionCount: loaded.total,
    autosaveSaved: submitted.saved === true,
    ...timings,
  }
}

const startedAt = new Date().toISOString()
const runs = await Promise.allSettled(Array.from({ length: STUDENT_COUNT }, (_, index) => runStudent(index + 1)))
const succeeded = runs.filter((run) => run.status === 'fulfilled').map((run) => run.value)
const failed = runs.filter((run) => run.status === 'rejected').map((run) => String(run.reason))

const authMs = succeeded.map((run) => run.authMs)
const loadMs = succeeded.map((run) => run.loadSoalMs)
const submitMs = succeeded.map((run) => run.submitMs)

const output = {
  generatedAt: startedAt,
  studentCount: STUDENT_COUNT,
  successCount: succeeded.length,
  failureCount: failed.length,
  auth: succeeded.length ? { averageMs: avg(authMs), p95Ms: p95(authMs) } : null,
  loadSoal: succeeded.length ? { averageMs: avg(loadMs), p95Ms: p95(loadMs) } : null,
  submit: succeeded.length ? { averageMs: avg(submitMs), p95Ms: p95(submitMs) } : null,
  failures: failed,
}

mkdirSync('D:/Coding/ExamBro/artifacts', { recursive: true })
writeFileSync('D:/Coding/ExamBro/artifacts/simulation-100-students.json', JSON.stringify(output, null, 2))

const markdown = [
  '# 100 Student Simulation Evidence',
  '',
  `Generated at: ${output.generatedAt}`,
  '',
  `- Student count: ${output.studentCount}`,
  `- Success count: ${output.successCount}`,
  `- Failure count: ${output.failureCount}`,
  '',
  '| Flow | Avg (ms) | P95 (ms) |',
  '|---|---:|---:|',
  `| auth-session | ${output.auth?.averageMs ?? 'n/a'} | ${output.auth?.p95Ms ?? 'n/a'} |`,
  `| load-soal | ${output.loadSoal?.averageMs ?? 'n/a'} | ${output.loadSoal?.p95Ms ?? 'n/a'} |`,
  `| submit-jawaban | ${output.submit?.averageMs ?? 'n/a'} | ${output.submit?.p95Ms ?? 'n/a'} |`,
  '',
  output.failureCount > 0 ? '## Failures' : '## Result',
  output.failureCount > 0 ? output.failures.map((failure) => `- ${failure}`).join('\n') : '- Semua 100 simulasi berhasil melalui flow live inti.',
  '',
].join('\n')

writeFileSync('D:/Coding/ExamBro/artifacts/simulation-100-students.md', markdown)
console.log(JSON.stringify(output, null, 2))
