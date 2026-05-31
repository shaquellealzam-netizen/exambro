'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabaseClient } from '../../lib/supabase'

type McqOption = {
  key: string
  text: string
}

export function QuestionEditor() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    exam_id: '',
    type: 'mcq' as 'mcq' | 'essay',
    content: '',
    points: 1,
    correct_answer: '',
    options: [
      { key: 'A', text: '' },
      { key: 'B', text: '' },
      { key: 'C', text: '' },
      { key: 'D', text: '' },
    ] as McqOption[],
  })

  function updateOption(index: number, text: string) {
    const next = [...form.options]
    next[index] = { ...next[index], text }
    setForm({ ...form, options: next })
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const client = getSupabaseClient()
    if (!client) {
      setError('Supabase belum dikonfigurasi')
      setLoading(false)
      return
    }

    const payload = {
      exam_id: form.exam_id,
      type: form.type,
      content: form.content,
      options: form.type === 'mcq' ? form.options.filter((o) => o.text.trim().length > 0) : null,
      correct_answer: form.type === 'mcq' ? form.correct_answer || null : null,
      points: form.points,
      sort_order: 0,
    }

    const { error } = await client.from('questions').insert(payload)
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/questions')
    router.refresh()
  }

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-4 rounded border bg-white p-4">
      <label className="block space-y-1">
        <span className="text-sm font-medium">Exam ID</span>
        <input
          required
          value={form.exam_id}
          onChange={(e) => setForm({ ...form, exam_id: e.target.value })}
          className="w-full rounded border px-3 py-2 font-mono"
          placeholder="exam_test_001"
        />
      </label>

      <label className="block space-y-1">
        <span className="text-sm font-medium">Type</span>
        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value as 'mcq' | 'essay', correct_answer: '' })}
          className="w-full rounded border px-3 py-2"
        >
          <option value="mcq">Multiple Choice</option>
          <option value="essay">Essay</option>
        </select>
      </label>

      <label className="block space-y-1">
        <span className="text-sm font-medium">Question Content</span>
        <textarea
          required
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="min-h-32 w-full rounded border px-3 py-2"
        />
      </label>

      {form.type === 'mcq' ? (
        <div className="space-y-3">
          <p className="text-sm font-medium">Options</p>
          {form.options.map((option, index) => (
            <label key={option.key} className="block space-y-1">
              <span className="text-sm text-gray-500">Option {option.key}</span>
              <input
                value={option.text}
                onChange={(e) => updateOption(index, e.target.value)}
                className="w-full rounded border px-3 py-2"
              />
            </label>
          ))}

          <label className="block space-y-1">
            <span className="text-sm font-medium">Correct Answer</span>
            <select
              value={form.correct_answer}
              onChange={(e) => setForm({ ...form, correct_answer: e.target.value })}
              className="w-full rounded border px-3 py-2"
            >
              <option value="">Choose correct option</option>
              {form.options
                .filter((option) => option.text.trim().length > 0)
                .map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.key}
                  </option>
                ))}
            </select>
          </label>
        </div>
      ) : null}

      <label className="block space-y-1">
        <span className="text-sm font-medium">Points</span>
        <input
          type="number"
          min={1}
          value={form.points}
          onChange={(e) => setForm({ ...form, points: Number(e.target.value) })}
          className="w-full rounded border px-3 py-2"
        />
      </label>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button type="submit" disabled={loading} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
        {loading ? 'Saving...' : 'Create Question'}
      </button>
    </form>
  )
}
