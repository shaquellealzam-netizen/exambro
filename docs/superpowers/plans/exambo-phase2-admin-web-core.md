# Phase 2: Admin Web Core Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the admin panel — login, dashboard, exam CRUD, question CRUD, and monitoring pages — wired to the Phase 1 Supabase backend.

**Architecture:** Next.js App Router pages calling Supabase JS SDK. Pages are server-component by default, client components for interactive forms. Auth via Supabase Auth with middleware protection.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Supabase JS SDK, Vitest

---

## File Structure Lock-in

- `apps/admin-web/src/lib/auth.ts` — upgrade mock → live Supabase auth
- `apps/admin-web/src/middleware.ts` — protect routes, redirect to login
- `apps/admin-web/src/app/login/page.tsx` — login page
- `apps/admin-web/src/app/dashboard/page.tsx` — overview stats
- `apps/admin-web/src/app/exams/page.tsx` — list exams
- `apps/admin-web/src/app/exams/new/page.tsx` — create exam form
- `apps/admin-web/src/app/questions/page.tsx` — list questions
- `apps/admin-web/src/app/questions/new/page.tsx` — create question form
- `apps/admin-web/src/app/monitoring/page.tsx` — session monitoring list
- `apps/admin-web/src/app/monitoring/student/[id]/page.tsx` — student detail
- `apps/admin-web/src/components/ui/warning-send-button.tsx` — send warning component
- `apps/admin-web/src/components/ui/exam-form.tsx` — exam create/edit form
- `apps/admin-web/src/components/ui/question-editor.tsx` — MCQ/essay editor
- `apps/admin-web/tests/smoke/admin-auth.test.ts` — auth smoke test
- `apps/admin-web/tests/smoke/admin-crud.test.ts` — CRUD smoke test

---

## Task 1: Supabase Auth Login Page

**Files:**
- Modify: `apps/admin-web/src/lib/auth.ts`
- Create: `apps/admin-web/src/middleware.ts`
- Create: `apps/admin-web/src/app/login/page.tsx`

- [ ] **Step 1: Upgrade auth.ts to live Supabase auth**

Read `apps/admin-web/src/lib/auth.ts` first, then replace with:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export function onAuthStateChange(callback: (user: unknown) => void) {
  return supabase.auth.onAuthStateChange((_, session) => {
    callback(session?.user ?? null)
  })
}
```

- [ ] **Step 2: Create middleware for route protection**

Create `apps/admin-web/src/middleware.ts`:

```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  const isLoginPage = request.nextUrl.pathname === '/login'
  if (!user && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  if (user && isLoginPage) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
```

- [ ] **Step 3: Create login page**

Read `apps/admin-web/src/app/login/page.tsx` first (if exists), then create:

```typescript
'use client'

import { useState } from 'react'
import { signIn } from '@/lib/auth'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await signIn(email, password)
      window.location.href = '/dashboard'
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6">Admin Login</h1>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4">{error}</div>}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>
        <div className="mb-6">
          <label className="block text-sm font-medium mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </div>
  )
}
```

- [ ] **Step 4: Run lint to verify**

```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" run lint
```

Expected: No errors.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web/src/lib/auth.ts apps/admin-web/src/middleware.ts apps/admin-web/src/app/login/page.tsx
git commit -m "phase2: add Supabase auth login page and middleware"
```

---

## Task 2: Dashboard Page

**Files:**
- Modify: `apps/admin-web/src/app/dashboard/page.tsx`

- [ ] **Step 1: Create dashboard with live Supabase queries**

Read `apps/admin-web/src/app/dashboard/page.tsx` first, then replace:

```typescript
import { supabase } from '@/lib/auth'

async function getStats() {
  const [activeSessions, totalWarnings, totalExams] = await Promise.all([
    supabase.from('exam_sessions').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('warnings').select('id', { count: 'exact', head: true }),
    supabase.from('exams').select('id', { count: 'exact', head: true }),
  ])
  return {
    activeSessions: activeSessions.count ?? 0,
    totalWarnings: totalWarnings.count ?? 0,
    totalExams: totalExams.count ?? 0,
  }
}

export default async function DashboardPage() {
  const stats = await getStats()

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-3xl font-bold text-blue-600">{stats.activeSessions}</div>
          <div className="text-gray-500 mt-1">Active Sessions</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-3xl font-bold text-yellow-600">{stats.totalWarnings}</div>
          <div className="text-gray-500 mt-1">Warnings Sent</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-3xl font-bold text-green-600">{stats.totalExams}</div>
          <div className="text-gray-500 mt-1">Total Exams</div>
        </div>
      </div>
      <div className="mt-6">
        <a href="/monitoring" className="text-blue-600 hover:underline">View Active Monitoring →</a>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add apps/admin-web/src/app/dashboard/page.tsx
git commit -m "phase2: add live dashboard with Supabase stats"
```

---

## Task 3: Exams CRUD

**Files:**
- Create: `apps/admin-web/src/components/ui/exam-form.tsx`
- Modify: `apps/admin-web/src/app/exams/page.tsx`
- Modify: `apps/admin-web/src/app/exams/new/page.tsx`

- [ ] **Step 1: Create exam form component**

Create `apps/admin-web/src/components/ui/exam-form.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { supabase } from '@/lib/auth'
import { useRouter } from 'next/navigation'

interface ExamFormProps {
  exam?: { id: string; title: string; token: string; start_time: string; end_time: string; kkm: number; camera_required: boolean }
}

export function ExamForm({ exam }: ExamFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: exam?.title ?? '',
    start_time: exam?.start_time ? new Date(exam.start_time).toISOString().slice(0, 16) : '',
    end_time: exam?.end_time ? new Date(exam.end_time).toISOString().slice(0, 16) : '',
    kkm: exam?.kkm ?? 70,
    camera_required: exam?.camera_required ?? true,
  })

  function generateToken() {
    return Math.random().toString(36).substring(2, 8).toUpperCase()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const token = exam?.token ?? generateToken()
    const payload = { ...form, token, start_time: new Date(form.start_time).toISOString(), end_time: new Date(form.end_time).toISOString() }
    if (exam) {
      await supabase.from('exams').update(payload).eq('id', exam.id)
    } else {
      await supabase.from('exams').insert(payload)
    }
    router.push('/exams')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      <div>
        <label className="block text-sm font-medium mb-1">Title</label>
        <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border rounded px-3 py-2" required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Start Time</label>
          <input type="datetime-local" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="w-full border rounded px-3 py-2" required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">End Time</label>
          <input type="datetime-local" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} className="w-full border rounded px-3 py-2" required />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">KKM</label>
        <input type="number" value={form.kkm} onChange={(e) => setForm({ ...form, kkm: Number(e.target.value) })} className="w-full border rounded px-3 py-2" min="0" max="100" />
      </div>
      <div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.camera_required} onChange={(e) => setForm({ ...form, camera_required: e.target.checked })} />
          <span className="text-sm font-medium">Camera Required</span>
        </label>
      </div>
      <button type="submit" disabled={loading} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50">
        {loading ? 'Saving...' : exam ? 'Update Exam' : 'Create Exam'}
      </button>
    </form>
  )
}
```

- [ ] **Step 2: Update exams list page**

Read `apps/admin-web/src/app/exams/page.tsx` first, then replace:

```typescript
import { supabase } from '@/lib/auth'
import Link from 'next/link'

async function getExams() {
  const { data } = await supabase.from('exams').select('*').order('created_at', { ascending: false })
  return data ?? []
}

export default async function ExamsPage() {
  const exams = await getExams()

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Exams</h1>
        <Link href="/exams/new" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          + New Exam
        </Link>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Title</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Token</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Start</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">End</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">KKM</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {exams.map((exam) => (
              <tr key={exam.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">{exam.title}</td>
                <td className="px-4 py-3 font-mono text-sm">{exam.token}</td>
                <td className="px-4 py-3 text-sm">{new Date(exam.start_time).toLocaleString()}</td>
                <td className="px-4 py-3 text-sm">{new Date(exam.end_time).toLocaleString()}</td>
                <td className="px-4 py-3">{exam.kkm}</td>
              </tr>
            ))}
            {exams.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No exams yet. Create one!</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Update new exam page**

Read `apps/admin-web/src/app/exams/new/page.tsx` first, then replace:

```typescript
import { ExamForm } from '@/components/ui/exam-form'

export default function NewExamPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">New Exam</h1>
      <ExamForm />
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add apps/admin-web/src/components/ui/exam-form.tsx apps/admin-web/src/app/exams/page.tsx apps/admin-web/src/app/exams/new/page.tsx
git commit -m "phase2: add exams CRUD with Supabase"
```

---

## Task 4: Questions CRUD

**Files:**
- Create: `apps/admin-web/src/components/ui/question-editor.tsx`
- Modify: `apps/admin-web/src/app/questions/page.tsx`
- Modify: `apps/admin-web/src/app/questions/new/page.tsx`

- [ ] **Step 1: Create question editor component**

Create `apps/admin-web/src/components/ui/question-editor.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { supabase } from '@/lib/auth'
import { useRouter } from 'next/navigation'

interface QuestionEditorProps {
  examId?: string
}

export function QuestionEditor({ examId }: QuestionEditorProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    exam_id: examId ?? '',
    type: 'mcq' as 'mcq' | 'essay',
    content: '',
    options: [
      { key: 'A', text: '' },
      { key: 'B', text: '' },
      { key: 'C', text: '' },
      { key: 'D', text: '' },
    ],
    correct_answer: '',
    points: 1,
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const payload = {
      exam_id: form.exam_id,
      type: form.type,
      content: form.content,
      options: form.type === 'mcq' ? form.options : null,
      correct_answer: form.type === 'mcq' ? form.correct_answer : null,
      points: form.points,
    }
    await supabase.from('questions').insert(payload)
    router.push('/questions')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <div>
        <label className="block text-sm font-medium mb-1">Exam ID</label>
        <input value={form.exam_id} onChange={(e) => setForm({ ...form, exam_id: e.target.value })} className="w-full border rounded px-3 py-2" placeholder="Paste exam UUID" required />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Type</label>
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as 'mcq' | 'essay' })} className="w-full border rounded px-3 py-2">
          <option value="mcq">Multiple Choice</option>
          <option value="essay">Essay</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Question Content</label>
        <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full border rounded px-3 py-2 h-24" required />
      </div>
      {form.type === 'mcq' && (
        <>
          {form.options.map((opt, i) => (
            <div key={opt.key} className="flex gap-2 items-center">
              <span className="font-mono font-bold w-6">{opt.key}</span>
              <input value={opt.text} onChange={(e) => {
                const opts = [...form.options]
                opts[i].text = e.target.value
                setForm({ ...form, options: opts })
              }} className="flex-1 border rounded px-3 py-2" placeholder={`Option ${opt.key}`} />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium mb-1">Correct Answer</label>
            <select value={form.correct_answer} onChange={(e) => setForm({ ...form, correct_answer: e.target.value })} className="w-full border rounded px-3 py-2">
              <option value="">Select correct answer</option>
              {form.options.filter(o => o.text).map(o => <option key={o.key} value={o.key}>{o.key}: {o.text}</option>)}
            </select>
          </div>
        </>
      )}
      <div>
        <label className="block text-sm font-medium mb-1">Points</label>
        <input type="number" value={form.points} onChange={(e) => setForm({ ...form, points: Number(e.target.value) })} className="w-full border rounded px-3 py-2" min="1" />
      </div>
      <button type="submit" disabled={loading} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50">
        {loading ? 'Saving...' : 'Create Question'}
      </button>
    </form>
  )
}
```

- [ ] **Step 2: Update questions list page**

Read `apps/admin-web/src/app/questions/page.tsx` first, then replace with server component querying Supabase:

```typescript
import { supabase } from '@/lib/auth'
import Link from 'next/link'

async function getQuestions() {
  const { data } = await supabase.from('questions').select('*, exams(title)').order('created_at', { ascending: false }).limit(50)
  return data ?? []
}

export default async function QuestionsPage() {
  const questions = await getQuestions()

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Questions</h1>
        <Link href="/questions/new" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">+ New Question</Link>
      </div>
      <div className="space-y-3">
        {questions.map((q) => (
          <div key={q.id} className="bg-white p-4 rounded-lg shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <span className={`text-xs px-2 py-0.5 rounded ${q.type === 'mcq' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                  {q.type.toUpperCase()}
                </span>
                <p className="mt-2 text-gray-800">{q.content}</p>
                {q.type === 'mcq' && q.options && (
                  <div className="mt-2 text-sm text-gray-500">
                    Options: {(q.options as Array<{key: string, text: string}>).map(o => `${o.key}. ${o.text}`).join(' | ')}
                  </div>
                )}
                <div className="text-xs text-gray-400 mt-1">{q.exams?.title} · {q.points} pts</div>
              </div>
            </div>
          </div>
        ))}
        {questions.length === 0 && <p className="text-gray-500">No questions yet.</p>}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Update new question page**

Read `apps/admin-web/src/app/questions/new/page.tsx` first, then replace:

```typescript
import { QuestionEditor } from '@/components/ui/question-editor'

export default function NewQuestionPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">New Question</h1>
      <QuestionEditor />
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add apps/admin-web/src/components/ui/question-editor.tsx apps/admin-web/src/app/questions/page.tsx apps/admin-web/src/app/questions/new/page.tsx
git commit -m "phase2: add questions CRUD with Supabase"
```

---

## Task 5: Monitoring Pages

**Files:**
- Create: `apps/admin-web/src/components/ui/warning-send-button.tsx`
- Modify: `apps/admin-web/src/app/monitoring/page.tsx`
- Modify: `apps/admin-web/src/app/monitoring/student/[id]/page.tsx`

- [ ] **Step 1: Create warning send button component**

Create `apps/admin-web/src/components/ui/warning-send-button.tsx`:

```typescript
'use client'

import { useState } from 'react'

interface WarningSendButtonProps {
  sessionId: string
  onSent?: () => void
}

export function WarningSendButton({ sessionId, onSent }: WarningSendButtonProps) {
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function sendWarning() {
    setLoading(true)
    await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/warning-send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}` },
      body: JSON.stringify({ sessionId, message: 'Fokus ke ujian!', sentBy: 'admin' }),
    })
    setDone(true)
    setLoading(false)
    onSent?.()
    setTimeout(() => setDone(false), 3000)
  }

  return (
    <button
      onClick={sendWarning}
      disabled={loading || done}
      className={`px-3 py-1 rounded text-sm ${done ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'} disabled:opacity-50`}
    >
      {done ? '✓ Sent' : loading ? 'Sending...' : 'Send Warning'}
    </button>
  )
}
```

- [ ] **Step 2: Update monitoring list page**

Read `apps/admin-web/src/app/monitoring/page.tsx` first, then replace:

```typescript
import { supabase } from '@/lib/auth'
import Link from 'next/link'
import { WarningSendButton } from '@/components/ui/warning-send-button'

async function getActiveSessions() {
  const { data } = await supabase
    .from('exam_sessions')
    .select('*, exams(title), students:student_id')
    .eq('status', 'active')
    .order('started_at', { ascending: false })
  return data ?? []
}

export default async function MonitoringPage() {
  const sessions = await getActiveSessions()

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Live Monitoring</h1>
      <div className="space-y-3">
        {sessions.map((session) => (
          <div key={session.id} className="bg-white p-4 rounded-lg shadow flex items-center justify-between">
            <div>
              <div className="font-medium">{session.student_id}</div>
              <div className="text-sm text-gray-500">{session.exams?.title}</div>
              <div className="text-xs text-gray-400">Started: {new Date(session.started_at).toLocaleTimeString()}</div>
            </div>
            <div className="flex gap-2">
              <WarningSendButton sessionId={session.id} />
              <Link href={`/monitoring/student/${session.id}`} className="px-3 py-1 bg-gray-100 rounded text-sm hover:bg-gray-200">
                Detail
              </Link>
            </div>
          </div>
        ))}
        {sessions.length === 0 && <p className="text-gray-500">No active sessions.</p>}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Update student detail page**

Read `apps/admin-web/src/app/monitoring/student/[id]/page.tsx` first, then replace:

```typescript
import { supabase } from '@/lib/auth'
import { WarningSendButton } from '@/components/ui/warning-send-button'

async function getSessionDetail(id: string) {
  const { data: session } = await supabase.from('exam_sessions').select('*, exams(*)').eq('id', id).single()
  const { data: warnings } = await supabase.from('warnings').select('*').eq('session_id', id).order('created_at', { ascending: false })
  const { data: events } = await supabase.from('event_logs').select('*').eq('session_id', id).order('created_at', { ascending: false })
  return { session, warnings: warnings ?? [], events: events ?? [] }
}

export default async function StudentDetailPage({ params }: { params: { id: string } }) {
  const { session, warnings, events } = await getSessionDetail(params.id)

  if (!session) return <div className="p-6">Session not found</div>

  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-2">Student Detail</h1>
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-500">Student ID:</span> {session.student_id}</div>
          <div><span className="text-gray-500">Exam:</span> {session.exams?.title}</div>
          <div><span className="text-gray-500">Status:</span> {session.status}</div>
          <div><span className="text-gray-500">Started:</span> {new Date(session.started_at).toLocaleString()}</div>
        </div>
        <div className="mt-4">
          <WarningSendButton sessionId={session.id} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div>
          <h2 className="font-bold mb-3">Warnings Sent ({warnings.length})</h2>
          <div className="space-y-2">
            {warnings.map((w) => (
              <div key={w.id} className="bg-yellow-50 p-3 rounded text-sm">
                <div className="font-medium">{w.message}</div>
                <div className="text-xs text-gray-500">{new Date(w.created_at).toLocaleTimeString()}</div>
              </div>
            ))}
            {warnings.length === 0 && <p className="text-gray-400 text-sm">No warnings sent.</p>}
          </div>
        </div>
        <div>
          <h2 className="font-bold mb-3">Event Log ({events.length})</h2>
          <div className="space-y-2">
            {events.map((e) => (
              <div key={e.id} className="bg-gray-50 p-3 rounded text-sm">
                <div className="font-medium">{e.event_type}</div>
                <div className="text-xs text-gray-500">{new Date(e.created_at).toLocaleTimeString()}</div>
              </div>
            ))}
            {events.length === 0 && <p className="text-gray-400 text-sm">No events logged.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add apps/admin-web/src/components/ui/warning-send-button.tsx apps/admin-web/src/app/monitoring/page.tsx apps/admin-web/src/app/monitoring/student/[id]/page.tsx
git commit -m "phase2: add monitoring pages with warning send"
```

---

## Task 6: Phase 2 Verification Gate

- [ ] **Step 1: Run full verification**

```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" run lint
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run --exclude ".claude/worktrees/**"
```

Expected: lint clean, all tests pass.

- [ ] **Step 2: Verify pages load**

```bash
cd D:/Coding/ExamBro/apps/admin-web && npm run dev
# Visit http://localhost:3000/login, /dashboard, /exams, /questions, /monitoring
# Verify each page renders without errors
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "phase2: complete admin web core verification"
```

---

## Spec Coverage Check

- ✅ Supabase Auth login page with middleware protection
- ✅ Dashboard with live stats from Supabase
- ✅ Exams CRUD (list, create, with token generation)
- ✅ Questions CRUD (MCQ + essay editor)
- ✅ Monitoring pages (list active sessions, student detail)
- ✅ Warning send button connected to `warning-send` Edge Function
- ✅ All pages server-component with Supabase queries