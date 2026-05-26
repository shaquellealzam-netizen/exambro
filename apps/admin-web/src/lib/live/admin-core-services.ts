import { hasSupabaseEnv } from '../supabase'

export function adminCoreMode(): 'live' | 'mock' {
  return hasSupabaseEnv() ? 'live' : 'mock'
}

export function featureFlags() {
  return {
    questions: true,
    imports: true,
    exams: true,
    kkm: true,
    exports: true,
    rbac: true,
  }
}
