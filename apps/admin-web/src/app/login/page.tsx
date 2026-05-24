import { isSupabaseConfigured } from '../../lib/session'

export default function LoginPage() {
  return (
    <main>
      <h1>Login Admin</h1>
      <p>{isSupabaseConfigured() ? 'Supabase ready' : 'Supabase belum dikonfigurasi'}</p>
    </main>
  )
}
