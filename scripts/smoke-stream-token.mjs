const BASE_URL = process.env.SUPABASE_URL ?? 'https://leitkpdcadpsyiciwouu.supabase.co'
const ANON_KEY = process.env.SUPABASE_ANON_KEY ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxlaXRrcGRjYWRwc3lpY2l3b3V1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2MzgxMzAsImV4cCI6MjA5NTIxNDEzMH0.zJNUbKJ0i3XHi_q4uSJE-b2bgOw1a0MRJqT0kulL3yA'

function assertStreamTokenShape(input) {
  if (!input || typeof input !== 'object') throw new Error('response_not_object')

  for (const key of ['token', 'roomName', 'identity']) {
    if (!(key in input)) throw new Error(`missing_key:${key}`)
    if (typeof input[key] !== 'string' || input[key].length === 0) {
      throw new Error(`invalid_key:${key}`)
    }
  }
}

async function run() {
  const mockMode = process.argv.includes('--mock')

  if (mockMode) {
    const sample = {
      token: 'lk_mock_sample',
      roomName: 'exam_001',
      identity: 'student_001',
    }
    assertStreamTokenShape(sample)
    console.log('stream-session-token shape OK (mock mode)')
    console.log(JSON.stringify(sample, null, 2))
    return
  }

  const response = await fetch(`${BASE_URL}/functions/v1/stream-session-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ANON_KEY}`,
    },
    body: JSON.stringify({
      roomName: 'exam_001',
      identity: 'student_001',
      role: 'publisher',
    }),
  })

  const body = await response.json()
  if (!response.ok) {
    throw new Error(body.error ?? `stream_token_http_${response.status}`)
  }

  assertStreamTokenShape(body)
  console.log('stream-session-token shape OK')
  console.log(JSON.stringify(body, null, 2))
}

run().catch((error) => {
  console.error('stream-session-token smoke failed:', error.message)
  process.exit(1)
})
