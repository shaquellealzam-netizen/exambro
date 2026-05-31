import Link from 'next/link'
import { WarningSendButton } from '../../components/ui/warning-send-button'
import { getSupabaseClient } from '../../lib/supabase'

async function getSessions() {
  const client = getSupabaseClient()
  if (!client) return { data: [], mode: 'mock' as const }

  const { data } = await client
    .from('exam_sessions')
    .select('id, student_id, exam_id, status, started_at')
    .order('started_at', { ascending: false })
    .limit(50)

  return { data: data ?? [], mode: 'live' as const }
}

export default async function MonitoringPage() {
  const { data: sessions, mode } = await getSessions()

  return (
    <main className="space-y-4 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Realtime Monitoring</h1>
        <p className="text-sm text-gray-500">Data mode: {mode}</p>
      </div>

      <section className="space-y-3">
        {sessions.length === 0 ? (
          <p className="text-sm text-gray-500">Belum ada session ujian.</p>
        ) : (
          sessions.map((session) => (
            <article key={session.id} className="rounded border bg-white p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-medium">Student: {session.student_id}</h2>
                  <p className="text-sm text-gray-500">Exam: {session.exam_id}</p>
                  <p className="text-sm text-gray-500">Status: {session.status}</p>
                  <p className="text-xs text-gray-400">
                    {session.started_at ? new Date(session.started_at).toLocaleString() : '-'}
                  </p>
                </div>
                <div className="space-y-2 text-right">
                  <WarningSendButton sessionId={session.id} />
                  <Link href={`/monitoring/student/${session.id}`} className="block text-sm text-blue-600 hover:underline">
                    Detail
                  </Link>
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  )
}
