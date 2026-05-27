import { hasSupabaseEnv } from './supabase'

export function getDefaultAdminRoute() {
  return '/dashboard'
}

export function isSupabaseConfigured() {
  return hasSupabaseEnv()
}

export function buildSessionPolicyPayload(userId: string, reason: 'exam_completed' | 'multi_device_conflict') {
  return {
    userId,
    reason,
    persisted: true,
    table: 'session_policy_events',
  }
}
