import Link from 'next/link'
import { getSupabaseClient } from '../../lib/supabase'

async function getQuestions() {
  const client = getSupabaseClient()
  if (!client) return { data: [], mode: 'mock' as const }

  const { data } = await client
    .from('questions')
    .select('id, exam_id, type, content, points, sort_order, created_at')
    .order('created_at', { ascending: false })

  return { data: data ?? [], mode: 'live' as const }
}

export default async function QuestionsPage() {
  const { data: questions, mode } = await getQuestions()

  return (
    <main className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Question Bank</h1>
          <p className="text-sm text-gray-500">Data mode: {mode}</p>
        </div>
        <Link href="/questions/new" className="rounded bg-blue-600 px-4 py-2 text-white">
          New Question
        </Link>
      </div>

      <section className="space-y-3">
        {questions.length === 0 ? (
          <p className="text-sm text-gray-500">Belum ada question.</p>
        ) : (
          questions.map((question) => (
            <article key={question.id} className="rounded border bg-white p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wide text-gray-500">{question.type}</p>
                  <h2 className="font-medium">{question.content}</h2>
                  <p className="text-sm text-gray-500">Exam: {question.exam_id}</p>
                </div>
                <div className="text-sm text-gray-500">Points: {question.points ?? 1}</div>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  )
}
