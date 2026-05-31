import { getSupabaseClient } from './supabase'

export function getLoginRedirect(isAuthenticated: boolean) {
  return isAuthenticated ? '/dashboard' : '/login'
}

export async function signIn(email: string, password: string) {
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

export async function signOut() {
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

export async function getCurrentUser() {
  const client = getSupabaseClient()
  if (!client) return null

  const {
    data: { user },
  } = await client.auth.getUser()
  return user
}

export function onAuthStateChange(callback: (user: unknown) => void) {
  const client = getSupabaseClient()
  if (!client) return { data: { subscription: { unsubscribe() {} } } }

  return client.auth.onAuthStateChange((_, session) => {
    callback(session?.user ?? null)
  })
}

export function hasAuthSessionCookie(cookieHeader: string | null | undefined) {
  if (!cookieHeader) return false
  return cookieHeader.includes('sb-')
}

export function isPublicPath(pathname: string) {
  return pathname === '/login' || pathname.startsWith('/_next') || pathname === '/favicon.ico'
}

export function shouldRedirectToLogin(pathname: string, hasSession: boolean) {
  return !hasSession && !isPublicPath(pathname)
}

export function shouldRedirectToDashboard(pathname: string, hasSession: boolean) {
  return hasSession && pathname === '/login'
}
