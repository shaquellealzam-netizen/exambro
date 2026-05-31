import Link from 'next/link'
import { getSupabaseClient } from '../../lib/supabase'

async function getExams() {
  const client = getSupabaseClient()
  if (!client) return { data: [], mode: 'mock' as const }

  const { data } = await client.from('exams').select('*').order('created_at', { ascending: false })
  return { data: data ?? [], mode: 'live' as const }
}

export default async function ExamsPage() {
  const { data: exams, mode } = await getExams()

  return (
    <main className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Exam Schedule</h1>
          <p className="text-sm text-gray-500">Data mode: {mode}</p>
        </div>
        <Link href="/exams/new" className="rounded bg-blue-600 px-4 py-2 text-white">
          New Exam
        </Link>
      </div>

      <section className="space-y-3">
        {exams.length === 0 ? (
          <p className="text-sm text-gray-500">Belum ada exam.</p>
        ) : (
          exams.map((exam) => (
            <article key={exam.id} className="rounded border bg-white p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-medium">{exam.title}</h2>
                  <p className="text-sm text-gray-500">Token: {exam.token ?? '-'}</p>
                  <p className="text-sm text-gray-500">KKM: {exam.kkm ?? '-'}</p>
                </div>
                <div className="text-sm text-gray-500">
                  {exam.start_time ? new Date(exam.start_time).toLocaleString() : 'Start belum diatur'}
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  )
}
