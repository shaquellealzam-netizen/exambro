'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabaseClient } from '../../lib/supabase'

type ExamFormProps = {
  exam?: {
    id: string
    title: string
    token: string | null
    start_time: string | null
    end_time: string | null
    kkm: number | null
    camera_required: boolean | null
  }
}

function randomToken() {
  return Math.random().toString(36).slice(2, 8).toUpperCase()
}

export function ExamForm({ exam }: ExamFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    title: exam?.title ?? '',
    token: exam?.token ?? randomToken(),
    start_time: exam?.start_time ? new Date(exam.start_time).toISOString().slice(0, 16) : '',
    end_time: exam?.end_time ? new Date(exam.end_time).toISOString().slice(0, 16) : '',
    kkm: exam?.kkm ?? 70,
    camera_required: exam?.camera_required ?? true,
  })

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
      title: form.title,
      token: form.token,
      start_time: form.start_time ? new Date(form.start_time).toISOString() : null,
      end_time: form.end_time ? new Date(form.end_time).toISOString() : null,
      kkm: form.kkm,
      camera_required: form.camera_required,
    }

    const result = exam?.id
      ? await client.from('exams').update(payload).eq('id', exam.id)
      : await client.from('exams').insert(payload)

    if (result.error) {
      setError(result.error.message)
      setLoading(false)
      return
    }

    router.push('/exams')
    router.refresh()
  }

  return (
    <form onSubmit={onSubmit} className="max-w-xl space-y-4 rounded border bg-white p-4">
      <label className="block space-y-1">
        <span className="text-sm font-medium">Title</span>
        <input
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full rounded border px-3 py-2"
        />
      </label>

      <label className="block space-y-1">
        <span className="text-sm font-medium">Token</span>
        <div className="flex gap-2">
          <input
            required
            value={form.token}
            onChange={(e) => setForm({ ...form, token: e.target.value.toUpperCase() })}
            className="w-full rounded border px-3 py-2 font-mono"
          />
          <button
            type="button"
            onClick={() => setForm({ ...form, token: randomToken() })}
            className="rounded border px-3 py-2 text-sm"
          >
            Regenerate
          </button>
        </div>
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-sm font-medium">Start Time</span>
          <input
            type="datetime-local"
            value={form.start_time}
            onChange={(e) => setForm({ ...form, start_time: e.target.value })}
            className="w-full rounded border px-3 py-2"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium">End Time</span>
          <input
            type="datetime-local"
            value={form.end_time}
            onChange={(e) => setForm({ ...form, end_time: e.target.value })}
            className="w-full rounded border px-3 py-2"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-sm font-medium">KKM</span>
          <input
            type="number"
            min={0}
            max={100}
            value={form.kkm}
            onChange={(e) => setForm({ ...form, kkm: Number(e.target.value) })}
            className="w-full rounded border px-3 py-2"
          />
        </label>

        <label className="flex items-center gap-2 pt-7">
          <input
            type="checkbox"
            checked={form.camera_required}
            onChange={(e) => setForm({ ...form, camera_required: e.target.checked })}
          />
          <span className="text-sm font-medium">Camera required</span>
        </label>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {loading ? 'Saving...' : exam?.id ? 'Update Exam' : 'Create Exam'}
      </button>
    </form>
  )
}
