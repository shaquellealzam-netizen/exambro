import { getSupabaseClient, hasSupabaseEnv } from '../supabase'

export function hasLiveAuthClient() {
  return getSupabaseClient() !== null
}

export function getAuthMode(): 'live' | 'mock' {
  return hasSupabaseEnv() ? 'live' : 'mock'
}

export async function signInWithEmailPassword(email: string, password: string) {
  const client = getSupabaseClient()
  if (!client) {
    return { ok: false as const, reason: 'supabase_not_configured' }
  }

  const { error } = await client.auth.signInWithPassword({ email, password })
  if (error) {
    return { ok: false as const, reason: error.message }
  }

  return { ok: true as const }
}

export async function signOutLive() {
  const client = getSupabaseClient()
  if (!client) {
    return { ok: false as const, reason: 'supabase_not_configured' }
  }

  const { error } = await client.auth.signOut()
  if (error) {
    return { ok: false as const, reason: error.message }
  }

  return { ok: true as const }
}
