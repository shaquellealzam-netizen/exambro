export type StreamTokenResponse = {
  token: string
  roomName: string
  identity: string
}

export function isStreamTokenResponse(input: unknown): input is StreamTokenResponse {
  if (!input || typeof input !== 'object') return false
  const value = input as Record<string, unknown>
  return (
    typeof value.token === 'string' &&
    typeof value.roomName === 'string' &&
    typeof value.identity === 'string'
  )
}

export function buildFetchTokenUrl(baseUrl: string, examId: string) {
  return `${baseUrl}/functions/v1/stream-session-token`
}

export async function fetchStreamToken(
  baseUrl: string,
  roomName: string,
  identity: string,
  role: 'publisher' | 'subscriber',
) {
  const response = await fetch(buildFetchTokenUrl(baseUrl, roomName), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomName, identity, role }),
  })

  const body = await response.json()
  if (!response.ok) {
    throw new Error(body.error ?? 'stream_token_fetch_failed')
  }

  if (!isStreamTokenResponse(body)) {
    throw new Error('stream_token_response_shape_invalid')
  }

  return body
}
