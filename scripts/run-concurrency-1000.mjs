import { mkdirSync, writeFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'

const BASE_URL = process.env.SUPABASE_URL ?? 'https://leitkpdcadpsyiciwouu.supabase.co'
const ANON_KEY = process.env.SUPABASE_ANON_KEY ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxlaXRrcGRjYWRwc3lpY2l3b3V1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2MzgxMzAsImV4cCI6MjA5NTIxNDEzMH0.zJNUbKJ0i3XHi_q4uSJE-b2bgOw1a0MRJqT0kulL3yA'
const TOTAL_USERS = Number(process.env.CONCURRENCY_TOTAL_USERS ?? 1000)
const WORKERS = Number(process.env.CONCURRENCY_WORKERS ?? 20)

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

async function runUser(index) {
  const userId = `student-concurrency-${index.toString().padStart(4, '0')}`

  const authStarted = performance.now()
  const auth = await postJson('/functions/v1/auth-session', {
    token: 'TEST123',
    studentId: userId,
  })
  const authMs = Number((performance.now() - authStarted).toFixed(3))

  const loadStarted = performance.now()
  const loaded = await getJson(`/functions/v1/load-soal?exam_id=${auth.examId}&session_id=${auth.sessionId}`)
  const loadMs = Number((performance.now() - loadStarted).toFixed(3))

  return {
    userId,
    sessionId: auth.sessionId,
    authMs,
    loadMs,
    questionCount: loaded.total ?? 0,
  }
}

const queue = Array.from({ length: TOTAL_USERS }, (_, index) => index + 1)
const successes = []
const failures = []

async function workerLoop() {
  while (queue.length > 0) {
    const index = queue.shift()
    if (!index) break

    try {
      const result = await runUser(index)
      successes.push(result)
    } catch (error) {
      failures.push({ index, error: String(error) })
    }
  }
}

const generatedAt = new Date().toISOString()
const started = performance.now()
await Promise.all(Array.from({ length: WORKERS }, () => workerLoop()))
const finished = performance.now()

const authValues = successes.map((item) => item.authMs)
const loadValues = successes.map((item) => item.loadMs)

const output = {
  generatedAt,
  totalUsers: TOTAL_USERS,
  workers: WORKERS,
  successCount: successes.length,
  failureCount: failures.length,
  wallClockMs: Number((finished - started).toFixed(3)),
  auth: successes.length ? { averageMs: avg(authValues), p95Ms: p95(authValues) } : null,
  loadSoal: successes.length ? { averageMs: avg(loadValues), p95Ms: p95(loadValues) } : null,
  sampleFailure: failures.slice(0, 10),
}

mkdirSync('D:/Coding/ExamBro/artifacts', { recursive: true })
writeFileSync('D:/Coding/ExamBro/artifacts/concurrency-1000-evidence.json', JSON.stringify(output, null, 2))

const markdown = [
  '# Concurrency 1000 Evidence',
  '',
  `Generated at: ${output.generatedAt}`,
  '',
  `- Total users: ${output.totalUsers}`,
  `- Worker concurrency: ${output.workers}`,
  `- Success count: ${output.successCount}`,
  `- Failure count: ${output.failureCount}`,
  `- Wall clock: ${output.wallClockMs} ms`,
  '',
  '| Flow | Avg (ms) | P95 (ms) |',
  '|---|---:|---:|',
  `| auth-session | ${output.auth?.averageMs ?? 'n/a'} | ${output.auth?.p95Ms ?? 'n/a'} |`,
  `| load-soal | ${output.loadSoal?.averageMs ?? 'n/a'} | ${output.loadSoal?.p95Ms ?? 'n/a'} |`,
  '',
  output.failureCount > 0 ? '## Sample Failures' : '## Result',
  output.failureCount > 0
    ? output.sampleFailure.map((item) => `- user ${item.index}: ${item.error}`).join('\n')
    : '- Semua 1000 users berhasil melewati flow auth-session -> load-soal.',
  '',
].join('\n')

writeFileSync('D:/Coding/ExamBro/artifacts/concurrency-1000-evidence.md', markdown)
console.log(JSON.stringify(output, null, 2))
