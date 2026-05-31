import { StateCard } from '../../components/ui/state-card'
import { getSupabaseClient } from '../../lib/supabase'

async function getStats() {
  const client = getSupabaseClient()
  if (!client) {
    return { activeSessions: 0, totalWarnings: 0, totalExams: 0, mode: 'mock' as const }
  }

  const [activeSessions, totalWarnings, totalExams] = await Promise.all([
    client.from('exam_sessions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    client.from('warnings').select('*', { count: 'exact', head: true }),
    client.from('exams').select('*', { count: 'exact', head: true }),
  ])

  return {
    activeSessions: activeSessions.count ?? 0,
    totalWarnings: totalWarnings.count ?? 0,
    totalExams: totalExams.count ?? 0,
    mode: 'live' as const,
  }
}

export default async function DashboardPage() {
  const stats = await getStats()

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <StateCard state="success" />

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded border bg-white p-4">
          <p className="text-sm text-gray-500">Active Sessions</p>
          <p className="text-2xl font-semibold">{stats.activeSessions}</p>
        </article>
        <article className="rounded border bg-white p-4">
          <p className="text-sm text-gray-500">Warnings Sent</p>
          <p className="text-2xl font-semibold">{stats.totalWarnings}</p>
        </article>
        <article className="rounded border bg-white p-4">
          <p className="text-sm text-gray-500">Total Exams</p>
          <p className="text-2xl font-semibold">{stats.totalExams}</p>
        </article>
      </section>

      <p className="text-sm text-gray-500">Mode: {stats.mode}</p>
    </main>
  )
}
