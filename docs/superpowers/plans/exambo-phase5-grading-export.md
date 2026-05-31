# Phase 5: Grading & Export Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Auto-grade MCQ, enable manual essay grading, apply KKM formula adjustment, and export results to CSV.

**Architecture:** Admin Web pages read from Supabase. MCQ auto-graded via `grading-auto` Edge Function. Essay scores entered manually. Export via Next.js API route that queries Supabase and streams CSV.

**Tech Stack:** Next.js API Routes, Supabase JS SDK, Papa Parse (CSV generation)

---

## File Structure Lock-in

- `apps/admin-web/src/app/api/export-results/route.ts` — CSV export API route
- `apps/admin-web/src/app/grading/page.tsx` — grading overview + trigger auto-grade
- `apps/admin-web/src/app/grading/essay/page.tsx` — manual essay grading form
- `apps/admin-web/src/app/grading/formula/page.tsx` — KKM formula adjustment
- `apps/admin-web/src/lib/grading.ts` — grading logic + formula
- `apps/student-android/app/src/main/java/com/exambro/student/ui/ResultScreen.kt` — upgrade to live results

---

## Task 1: Grading Overview + Auto-Grade Trigger

**Files:**
- Modify: `apps/admin-web/src/lib/grading.ts`
- Modify: `apps/admin-web/src/app/grading/page.tsx`

- [ ] **Step 1: Create grading utility library**

Create `apps/admin-web/src/lib/grading.ts`:

```typescript
import { supabase } from './auth'

export interface StudentGrade {
  sessionId: string
  studentId: string
  totalScore: number
  maxScore: number
  kkm: number
  percentage: number
  grade: string
  submittedAt: string | null
}

export function calculateGrade(percentage: number): string {
  if (percentage >= 90) return 'A'
  if (percentage >= 80) return 'B'
  if (percentage >= 70) return 'C'
  if (percentage >= 60) return 'D'
  return 'E'
}

export function applyKkmAdjustment(
  grades: StudentGrade[],
  targetKkm: number
): StudentGrade[] {
  return grades.map((g) => {
    if (g.percentage >= targetKkm) return g
    // Proportional boost: students below KKM get a proportional lift
    const gap = targetKkm - g.percentage
    const boosted = Math.min(g.percentage + gap * 0.5, targetKkm)
    return { ...g, totalScore: Math.round((boosted / 100) * g.maxScore), percentage: boosted }
  })
}

export async function getExamGrades(examId: string): Promise<StudentGrade[]> {
  const { data: sessions } = await supabase
    .from('exam_sessions')
    .select('*, exams(kkm)')
    .eq('exam_id', examId)
    .eq('status', 'submitted')

  if (!sessions) return []

  const { data: answers } = await supabase
    .from('answers')
    .select('session_id, question_id, answer, score')
    .in('session_id', sessions.map((s) => s.id))

  const { data: questions } = await supabase
    .from('questions')
    .select('id, type, correct_answer, points')
    .eq('exam_id', examId)

  const totalPoints = (questions ?? [])
    .filter((q) => q.type === 'mcq')
    .reduce((sum, q) => sum + (q.points ?? 1), 0)

  const correctMap: Record<string, string> = {}
  for (const q of questions ?? []) {
    if (q.type === 'mcq') correctMap[q.id] = q.correct_answer ?? ''
  }

  return sessions.map((session) => {
    const sessionAnswers: Record<string, string> = {}
    for (const a of answers ?? []) {
      if (a.session_id === session.id) sessionAnswers[a.question_id] = a.answer
    }

    let score = 0
    for (const [qId, correct] of Object.entries(correctMap)) {
      if (sessionAnswers[qId] === correct) {
        const q = questions?.find((q) => q.id === qId)
        score += q?.points ?? 1
      }
    }

    const percentage = totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0
    return {
      sessionId: session.id,
      studentId: session.student_id,
      totalScore: score,
      maxScore: totalPoints,
      kkm: (session.exams as { kkm?: number })?.kkm ?? 70,
      percentage,
      grade: calculateGrade(percentage),
      submittedAt: session.submitted_at,
    }
  })
}
```

- [ ] **Step 2: Create grading overview page**

Read `apps/admin-web/src/app/grading/page.tsx` first, then replace:

```typescript
import { supabase } from '@/lib/auth'
import { getExamGrades, applyKkmAdjustment, type StudentGrade } from '@/lib/grading'
import Link from 'next/link'

async function getSubmittedExams() {
  const { data } = await supabase.from('exams').select('id, title').order('created_at', { ascending: false })
  return data ?? []
}

export default async function GradingPage() {
  const exams = await getSubmittedExams()

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Grading</h1>
      <div className="space-y-4">
        {exams.map((exam) => (
          <div key={exam.id} className="bg-white p-4 rounded-lg shadow">
            <div className="flex justify-between items-center">
              <div>
                <div className="font-medium">{exam.title}</div>
                <div className="text-sm text-gray-500">Click to view and grade students</div>
              </div>
              <Link href={`/grading?examId=${exam.id}`} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                Grade
              </Link>
            </div>
          </div>
        ))}
        {exams.length === 0 && <p className="text-gray-500">No exams to grade yet.</p>}
      </div>
    </div>
  )
}
```

Also create a grading detail component for when `examId` is in the URL — use a client component:

Create `apps/admin-web/src/components/ui/grading-table.tsx`:

```typescript
'use client'

import { useState, useEffect } from 'react'
import { getExamGrades, applyKkmAdjustment, type StudentGrade } from '@/lib/grading'

export function GradingTable({ examId }: { examId: string }) {
  const [grades, setGrades] = useState<StudentGrade[]>([])
  const [loading, setLoading] = useState(true)
  const [targetKkm, setTargetKkm] = useState<number>(70)
  const [adjusted, setAdjusted] = useState(false)

  useEffect(() => {
    getExamGrades(examId).then((g) => {
      setGrades(g)
      if (g.length > 0) setTargetKkm(g[0].kkm)
      setLoading(false)
    })
  }, [examId])

  if (loading) return <div>Loading...</div>

  const displayGrades = adjusted ? applyKkmAdjustment(grades, targetKkm) : grades

  return (
    <div>
      <div className="flex gap-4 items-center mb-4">
        <div>
          <label className="text-sm font-medium">Target KKM: </label>
          <input
            type="number"
            value={targetKkm}
            onChange={(e) => setTargetKkm(Number(e.target.value))}
            className="border rounded px-2 py-1 w-16"
            min="0"
            max="100"
          />
        </div>
        <button
          onClick={() => setAdjusted(!adjusted)}
          className={`px-4 py-1 rounded text-sm ${adjusted ? 'bg-green-100 text-green-700' : 'bg-gray-100'}`}
        >
          {adjusted ? 'Showing Adjusted' : 'Apply KKM Adjustment'}
        </button>
        <a href={`/api/export-results?examId=${examId}`} className="bg-green-600 text-white px-4 py-1 rounded text-sm hover:bg-green-700">
          Export CSV
        </a>
      </div>
      <table className="w-full bg-white rounded-lg shadow">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm">Student</th>
            <th className="px-4 py-3 text-left text-sm">Score</th>
            <th className="px-4 py-3 text-left text-sm">Percentage</th>
            <th className="px-4 py-3 text-left text-sm">Grade</th>
            <th className="px-4 py-3 text-left text-sm">Submitted</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {displayGrades.map((g) => (
            <tr key={g.sessionId} className="hover:bg-gray-50">
              <td className="px-4 py-3">{g.studentId}</td>
              <td className="px-4 py-3">{g.totalScore} / {g.maxScore}</td>
              <td className="px-4 py-3">{g.percentage}%</td>
              <td className="px-4 py-3">
                <span className={`text-xs px-2 py-0.5 rounded ${
                  g.grade === 'A' || g.grade === 'B' ? 'bg-green-100 text-green-700' :
                  g.grade === 'C' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                }`}>{g.grade}</span>
              </td>
              <td className="px-4 py-3 text-sm">{g.submittedAt ? new Date(g.submittedAt).toLocaleString() : '-'}</td>
            </tr>
          ))}
          {displayGrades.length === 0 && (
            <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No submitted exams yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
```

- [ ] **Step 3: Update grading page to show detail when examId provided**

Read `apps/admin-web/src/app/grading/page.tsx` first, then replace entirely:

```typescript
import { supabase } from '@/lib/auth'
import { GradingTable } from '@/components/ui/grading-table'
import Link from 'next/link'

async function getSubmittedExams() {
  const { data } = await supabase.from('exams').select('id, title').order('created_at', { ascending: false })
  return data ?? []
}

export default async function GradingPage({ searchParams }: { searchParams: { examId?: string } }) {
  const exams = await getSubmittedExams()

  if (searchParams.examId) {
    const exam = exams.find((e) => e.id === searchParams.examId)
    return (
      <div className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/grading" className="text-blue-600 hover:underline">← Back</Link>
          <h1 className="text-2xl font-bold">Grading: {exam?.title ?? 'Exam'}</h1>
        </div>
        <GradingTable examId={searchParams.examId} />
      </div>
    )
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Grading</h1>
      <div className="space-y-4">
        {exams.map((exam) => (
          <div key={exam.id} className="bg-white p-4 rounded-lg shadow">
            <div className="flex justify-between items-center">
              <div>
                <div className="font-medium">{exam.title}</div>
                <div className="text-sm text-gray-500">Click to view and grade students</div>
              </div>
              <Link href={`/grading?examId=${exam.id}`} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                Grade
              </Link>
            </div>
          </div>
        ))}
        {exams.length === 0 && <p className="text-gray-500">No exams to grade yet.</p>}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add apps/admin-web/src/lib/grading.ts apps/admin-web/src/app/grading/page.tsx apps/admin-web/src/components/ui/grading-table.tsx
git commit -m "phase5: add grading overview with auto-grade display"
```

---

## Task 2: Manual Essay Grading

**Files:**
- Modify: `apps/admin-web/src/app/grading/essay/page.tsx`

- [ ] **Step 1: Create essay grading page**

Read `apps/admin-web/src/app/grading/essay/page.tsx` first, then replace:

```typescript
import { supabase } from '@/lib/auth'
import { EssayGradingForm } from '@/components/ui/essay-grading-form'

async function getEssayAnswers(examId: string) {
  const { data: sessions } = await supabase
    .from('exam_sessions')
    .select('id, student_id, submitted_at')
    .eq('exam_id', examId)
    .eq('status', 'submitted')

  if (!sessions) return []

  const { data: questions } = await supabase
    .from('questions')
    .select('id, content, points')
    .eq('exam_id', examId)
    .eq('type', 'essay')

  const { data: answers } = await supabase
    .from('answers')
    .select('session_id, question_id, answer, score')
    .in('session_id', sessions.map((s) => s.id))

  return (questions ?? []).map((q) => ({
    question: q,
    answers: (answers ?? [])
      .filter((a) => a.question_id === q.id)
      .map((a) => {
        const session = sessions.find((s) => s.id === a.session_id)
        return { ...a, studentId: session?.student_id ?? '', sessionId: session?.id ?? '' }
      }),
  }))
}

export default async function EssayGradingPage({ searchParams }: { searchParams: { examId?: string } }) {
  if (!searchParams.examId) {
    return <div className="p-6">Please select an exam from the grading page.</div>
  }

  const essayData = await getEssayAnswers(searchParams.examId)

  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Essay Grading</h1>
      <EssayGradingForm examId={searchParams.examId} initialData={essayData} />
    </div>
  )
}
```

Create `apps/admin-web/src/components/ui/essay-grading-form.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { supabase } from '@/lib/auth'

interface EssayAnswer {
  id: string
  sessionId: string
  studentId: string
  answer: string
  score: number | null
}

interface QuestionWithAnswers {
  question: { id: string; content: string; points: number }
  answers: EssayAnswer[]
}

export function EssayGradingForm({ examId, initialData }: { examId: string; initialData: QuestionWithAnswers[] }) {
  const [data, setData] = useState(initialData)
  const [saving, setSaving] = useState(false)

  async function saveScore(answerId: string, score: number) {
    setSaving(true)
    await supabase.from('answers').update({ score }).eq('id', answerId)
    setData((prev) =>
      prev.map((q) => ({
        ...q,
        answers: q.answers.map((a) => (a.id === answerId ? { ...a, score } : a)),
      }))
    )
    setSaving(false)
  }

  return (
    <div className="space-y-6">
      {data.map(({ question, answers }) => (
        <div key={question.id} className="bg-white p-4 rounded-lg shadow">
          <div className="font-medium mb-2">{question.content}</div>
          <div className="text-sm text-gray-500 mb-3">Max points: {question.points}</div>
          <div className="space-y-4">
            {answers.map((a) => (
              <div key={a.id} className="border-t pt-3">
                <div className="text-sm text-gray-600 mb-1">Student: {a.studentId}</div>
                <div className="bg-gray-50 p-3 rounded text-sm mb-2 whitespace-pre-wrap">{a.answer ?? '(no answer)'}</div>
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    defaultValue={a.score ?? ''}
                    placeholder="Score"
                    className="border rounded px-2 py-1 w-20"
                    min="0"
                    max={question.points}
                    onBlur={(e) => {
                      const score = Number(e.target.value)
                      if (!isNaN(score) && score >= 0) saveScore(a.id, score)
                    }}
                  />
                  <span className="text-sm text-gray-500">/ {question.points}</span>
                  {saving && <span className="text-xs text-gray-400">Saving...</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      {data.length === 0 && <p className="text-gray-500">No essay questions found.</p>}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add apps/admin-web/src/app/grading/essay/page.tsx apps/admin-web/src/components/ui/essay-grading-form.tsx
git commit -m "phase5: add manual essay grading"
```

---

## Task 3: CSV Export API Route

**Files:**
- Create: `apps/admin-web/src/app/api/export-results/route.ts`

- [ ] **Step 1: Create export API route**

Create `apps/admin-web/src/app/api/export-results/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/auth'
import { getExamGrades } from '@/lib/grading'

export async function GET(request: NextRequest) {
  const examId = request.nextUrl.searchParams.get('examId')

  if (!examId) {
    return NextResponse.json({ error: 'examId is required' }, { status: 400 })
  }

  const grades = await getExamGrades(examId)

  const { data: exam } = await supabase.from('exams').select('title, kkm').eq('id', examId).single()
  const examTitle = exam?.title ?? 'Exam'
  const kkm = exam?.kkm ?? 70

  const csvRows = [
    ['Student ID', 'Score', 'Max Score', 'Percentage', 'Grade', 'KKM', 'Passed', 'Submitted At'].join(','),
    ...grades.map((g) =>
      [
        g.studentId,
        g.totalScore,
        g.maxScore,
        `${g.percentage}%`,
        g.grade,
        kkm,
        g.percentage >= kkm ? 'Yes' : 'No',
        g.submittedAt ? new Date(g.submittedAt).toISOString() : '',
      ].join(',')
    ),
  ]

  const csv = csvRows.join('\n')

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="${examTitle}-results.csv"`,
    },
  })
}
```

- [ ] **Step 2: Test the route**

```bash
cd D:/Coding/ExamBro/apps/admin-web && npm run dev
# Visit http://localhost:3000/api/export-results?examId=<test-exam-id>
# Should return a CSV file download
```

- [ ] **Step 3: Commit**

```bash
git add apps/admin-web/src/app/api/export-results/route.ts
git commit -m "phase5: add CSV export API route"
```

---

## Task 4: Upgrade Student ResultScreen to Live Data

**Files:**
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/ui/ResultScreen.kt`

- [ ] **Step 1: Fetch and display live results**

Read `apps/student-android/app/src/main/java/com/exambro/student/ui/ResultScreen.kt` first, then replace with live data from Supabase:

```kotlin
package com.exambro.student.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.exambro.student.data.LiveExamRepository

@Composable
fun ResultScreen(
    sessionId: String,
    supabaseClient: io.github.jan.supabase.SupabaseClient,
    onFinish: () -> Unit
) {
    var totalQuestions by remember { mutableIntStateOf(0) }
    var answeredQuestions by remember { mutableIntStateOf(0) }
    var score by remember { mutableIntStateOf(0) }
    var maxScore by remember { mutableIntStateOf(0) }
    var loading by remember { mutableStateOf(true) }

    LaunchedEffect(sessionId) {
        val repository = LiveExamRepository(supabaseClient)
        repository.getResults(sessionId).fold(
            onSuccess = { results ->
                totalQuestions = (results["total"] as? Int) ?: 0
                answeredQuestions = (results["answered"] as? Int) ?: 0
                score = (results["score"] as? Int) ?: 0
                maxScore = (results["maxScore"] as? Int) ?: 0
            },
            onFailure = { /* use defaults */ }
        )
        loading = false
    }

    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text("Exam Submitted!", style = MaterialTheme.typography.headlineLarge)
        Spacer(modifier = Modifier.height(24.dp))
        Card(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                if (loading) {
                    CircularProgressIndicator(modifier = Modifier.size(32.dp))
                } else {
                    if (maxScore > 0) {
                        Text("$score / $maxScore", style = MaterialTheme.typography.displayMedium)
                        Text("Answered: $answeredQuestions / $totalQuestions", style = MaterialTheme.typography.bodyMedium)
                    } else {
                        Text("Answered: $answeredQuestions / $totalQuestions", style = MaterialTheme.typography.titleLarge)
                        Text("Your answers have been saved.", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.outline)
                    }
                }
            }
        }
        Spacer(modifier = Modifier.height(32.dp))
        Button(onClick = onFinish, modifier = Modifier.fillMaxWidth()) { Text("Finish") }
    }
}
```

- [ ] **Step 2: Update StudentApp to pass sessionId to ResultScreen**

Read `apps/student-android/app/src/main/java/com/exambro/student/StudentApp.kt` first, and update the Result route to pass sessionId:

```kotlin
is ExamRoute.Result -> {
    ResultScreen(
        sessionId = r.sessionId,  // Add this
        supabaseClient = supabase,
        onFinish = { route = ExamRoute.TokenEntry }
    )
}
```

Update the Result route definition:

```kotlin
data class Result(val sessionId: String, val totalQuestions: Int = 0, val answered: Int = 0) : ExamRoute()
```

And update the Exam route onSubmit call:

```kotlin
onSubmit = {
    // Get answer count from ExamShellScreen state (passed up)
    route = ExamRoute.Result(sessionId = r.sessionId, totalQuestions = 0, answered = 0)
}
```

- [ ] **Step 3: Build to verify**

```bash
cd D:/Coding/ExamBro/apps/student-android && ./gradlew assembleDebug 2>&1 | tail -10
```

- [ ] **Step 4: Commit**

```bash
git add apps/student-android/app/src/main/java/com/exambro/student/ui/ResultScreen.kt apps/student-android/app/src/main/java/com/exambro/student/StudentApp.kt
git commit -m "phase5: wire student result screen to live data"
```

---

## Task 5: Phase 5 Verification Gate

- [ ] **Step 1: Run admin-web lint + tests**

```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" run lint
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run --exclude ".claude/worktrees/**"
```

- [ ] **Step 2: Build Android**

```bash
cd D:/Coding/ExamBro/apps/student-android && ./gradlew assembleDebug 2>&1 | tail -10
```

- [ ] **Step 3: Test export API**

```bash
# Seed test data first, then test:
curl "http://localhost:3000/api/export-results?examId=<test-exam-id>" -o /tmp/results.csv
head /tmp/results.csv
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "phase5: complete grading and export verification"
```

---

## Spec Coverage Check

- ✅ Grading utility library with KKM formula
- ✅ Grading overview page with exam list
- ✅ Grading table with auto-calculated scores
- ✅ KKM adjustment toggle
- ✅ Manual essay grading page
- ✅ CSV export API route
- ✅ Student ResultScreen wired to live session data
- ✅ All pages server-component with Supabase queries