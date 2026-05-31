'use client'

import { useState } from 'react'
import { getSupabaseClient } from '../../lib/supabase'

type Props = {
  sessionId: string
}

export function WarningSendButton({ sessionId }: Props) {
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')

  async function onSend() {
    setLoading(true)
    setStatus('')

    const client = getSupabaseClient()
    if (!client) {
      setStatus('Supabase belum dikonfigurasi')
      setLoading(false)
      return
    }

    const { error } = await client.functions.invoke('warning-send', {
      body: {
        sessionId,
        message: 'Kembali fokus ke ujian',
        sentBy: 'admin-web',
      },
    })

    if (error) {
      setStatus(error.message)
      setLoading(false)
      return
    }

    setStatus('Sent')
    setLoading(false)
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onSend}
        disabled={loading}
        className="rounded bg-amber-500 px-3 py-2 text-sm text-white disabled:opacity-50"
      >
        {loading ? 'Sending...' : 'Send Warning'}
      </button>
      {status ? <p className="text-xs text-gray-500">{status}</p> : null}
    </div>
  )
}
