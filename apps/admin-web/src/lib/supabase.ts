import { createClient } from '@supabase/supabase-js'

export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
}

export function hasSupabaseEnv() {
  return Boolean(supabaseConfig.url && supabaseConfig.anonKey)
}

export function getSupabaseClient() {
  if (!hasSupabaseEnv()) return null
  return createClient(supabaseConfig.url, supabaseConfig.anonKey)
}
