import { mkdirSync, writeFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'

const BASE_URL = process.env.SUPABASE_URL ?? 'https://leitkpdcadpsyiciwouu.supabase.co'
const ANON_KEY = process.env.SUPABASE_ANON_KEY ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxlaXRrcGRjYWRwc3lpY2l3b3V1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2MzgxMzAsImV4cCI6MjA5NTIxNDEzMH0.zJNUbKJ0i3XHi_q4uSJE-b2bgOw1a0MRJqT0kulL3yA'
const SAMPLE_SIZE = 25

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

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function createSession(index) {
  return postJson('/functions/v1/auth-session', {
    token: 'TEST123',
    studentId: `student-warning-${index.toString().padStart(3, '0')}`,
  })
}

async function measureOne(index) {
  const session = await createSession(index)
  const message = `warning-latency-${index}-${Date.now()}`
  const started = performance.now()

  await postJson('/functions/v1/warning-send', {
    sessionId: session.sessionId,
    message,
    sentBy: 'warning-latency-harness',
  })

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const polled = await getJson(`/functions/v1/warning-poll?session_id=${session.sessionId}`)
    if (polled.warning?.message === message) {
      return {
        sessionId: session.sessionId,
        latencyMs: Number((performance.now() - started).toFixed(3)),
      }
    }
    await sleep(100)
  }

  throw new Error(`warning_not_observed:${session.sessionId}`)
}

const generatedAt = new Date().toISOString()
const results = await Promise.allSettled(Array.from({ length: SAMPLE_SIZE }, (_, index) => measureOne(index + 1)))
const passed = results.filter((item) => item.status === 'fulfilled').map((item) => item.value)
const failed = results.filter((item) => item.status === 'rejected').map((item) => String(item.reason))
const latencies = passed.map((item) => item.latencyMs)

const output = {
  generatedAt,
  sampleSize: SAMPLE_SIZE,
  successCount: passed.length,
  failureCount: failed.length,
  averageLatencyMs: passed.length ? avg(latencies) : null,
  p95LatencyMs: passed.length ? p95(latencies) : null,
  targetMs: 2000,
  pass: passed.length === SAMPLE_SIZE && p95(latencies) < 2000,
  failures: failed,
}

mkdirSync('D:/Coding/ExamBro/artifacts', { recursive: true })
writeFileSync('D:/Coding/ExamBro/artifacts/warning-latency-evidence.json', JSON.stringify(output, null, 2))

const markdown = [
  '# Warning Latency Evidence',
  '',
  `Generated at: ${output.generatedAt}`,
  '',
  `- Sample size: ${output.sampleSize}`,
  `- Success count: ${output.successCount}`,
  `- Failure count: ${output.failureCount}`,
  `- Target: < ${output.targetMs} ms`,
  `- Pass: ${output.pass}`,
  '',
  '| Metric | Value (ms) |',
  '|---|---:|',
  `| Average latency | ${output.averageLatencyMs ?? 'n/a'} |`,
  `| P95 latency | ${output.p95LatencyMs ?? 'n/a'} |`,
  '',
  output.failures.length ? '## Failures' : '## Result',
  output.failures.length ? output.failures.map((failure) => `- ${failure}`).join('\n') : '- Semua sample berhasil menerima warning yang sama melalui path send -> poll.',
  '',
].join('\n')

writeFileSync('D:/Coding/ExamBro/artifacts/warning-latency-evidence.md', markdown)
console.log(JSON.stringify(output, null, 2))
