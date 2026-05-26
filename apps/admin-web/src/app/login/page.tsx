import { getAuthMode } from '../../lib/auth/live-auth'

export default function LoginPage() {
  return (
    <main>
      <h1>Login Admin</h1>
      <p>{getAuthMode() === 'live' ? 'Supabase ready' : 'Supabase belum dikonfigurasi'}</p>
    </main>
  )
}
