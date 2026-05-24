import { hasSupabaseEnv } from './supabase'

export function getDefaultAdminRoute() {
  return '/dashboard'
}

export function isSupabaseConfigured() {
  return hasSupabaseEnv()
}
