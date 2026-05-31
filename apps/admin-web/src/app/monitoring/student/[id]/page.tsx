import { WarningSendButton } from '../../../../components/ui/warning-send-button'
import { getSupabaseClient } from '../../../../lib/supabase'

async function getSessionDetail(id: string) {
  const client = getSupabaseClient()
  if (!client) {
    return { session: null, warnings: [], events: [], mode: 'mock' as const }
  }

  const [{ data: session }, { data: warnings }, { data: events }] = await Promise.all([
    client.from('exam_sessions').select('id, student_id, exam_id, status, started_at, submitted_at').eq('id', id).single(),
    client.from('warnings').select('id, message, sent_by, created_at').eq('session_id', id).order('created_at', { ascending: false }),
    client.from('event_logs').select('id, event_type, actor_id, created_at').eq('session_id', id).order('created_at', { ascending: false }),
  ])

  return { session, warnings: warnings ?? [], events: events ?? [], mode: 'live' as const }
}

export default async function StudentMonitoringDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { session, warnings, events, mode } = await getSessionDetail(id)

  if (!session) {
    return <main className="p-6">Student Monitoring Detail not found.</main>
  }

  return (
    <main className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Student Monitoring Detail</h1>
        <p className="text-sm text-gray-500">Data mode: {mode}</p>
      </div>

      <section className="space-y-2 rounded border bg-white p-4">
        <p><span className="font-medium">Session ID:</span> {session.id}</p>
        <p><span className="font-medium">Student ID:</span> {session.student_id}</p>
        <p><span className="font-medium">Exam ID:</span> {session.exam_id}</p>
        <p><span className="font-medium">Status:</span> {session.status}</p>
        <WarningSendButton sessionId={session.id} />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded border bg-white p-4">
          <h2 className="mb-3 font-medium">Warnings</h2>
          <div className="space-y-2">
            {warnings.length === 0 ? (
              <p className="text-sm text-gray-500">Belum ada warning.</p>
            ) : (
              warnings.map((warning) => (
                <article key={warning.id} className="rounded border p-3 text-sm">
                  <p>{warning.message}</p>
                  <p className="text-xs text-gray-500">{warning.sent_by} · {new Date(warning.created_at).toLocaleString()}</p>
                </article>
              ))
            )}
          </div>
        </div>

        <div className="rounded border bg-white p-4">
          <h2 className="mb-3 font-medium">Event Logs</h2>
          <div className="space-y-2">
            {events.length === 0 ? (
              <p className="text-sm text-gray-500">Belum ada event log.</p>
            ) : (
              events.map((event) => (
                <article key={event.id} className="rounded border p-3 text-sm">
                  <p>{event.event_type}</p>
                  <p className="text-xs text-gray-500">{event.actor_id ?? '-'} · {new Date(event.created_at).toLocaleString()}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
