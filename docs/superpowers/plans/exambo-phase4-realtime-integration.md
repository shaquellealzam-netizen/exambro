# Phase 4: Realtime Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect admin and student app with realtime events — admin sends warnings that appear instantly on student device, student app-switch events are logged and visible to admin.

**Architecture:** Supabase Realtime (Postgres Changes) for warnings subscription on student side. Supabase JS Realtime for session monitoring on admin side. LiveKit for camera streaming (optional, can be stubbed for Phase 4).

**Tech Stack:** Supabase Realtime, Supabase JS SDK (admin), Supabase Kotlin SDK (student), LiveKit (camera streaming, stubbed)

---

## File Structure Lock-in

- `apps/admin-web/src/lib/realtime.ts` — upgrade mock → live Supabase realtime subscription
- `apps/admin-web/src/lib/live/realtime-client.ts` — live session monitoring
- `apps/admin-web/src/lib/live/admin-core-services.ts` — live admin core services
- `apps/admin-web/src/lib/live/streaming-view.ts` — camera grid view
- `apps/admin-web/src/app/monitoring/stream/page.tsx` — streaming monitoring page
- `apps/admin-web/src/app/rbac/page.tsx` — RBAC management page
- `apps/student-android/app/src/main/java/com/exambro/student/security/SecureExamController.kt` — add warning subscription
- `apps/student-android/app/src/main/java/com/exambro/student/ui/WarningOverlayScreen.kt` — full-screen warning overlay

---

## Task 1: Admin Realtime — Session Monitoring

**Files:**
- Modify: `apps/admin-web/src/lib/realtime.ts`
- Modify: `apps/admin-web/src/lib/live/realtime-client.ts`
- Modify: `apps/admin-web/src/lib/live/admin-core-services.ts`

- [ ] **Step 1: Upgrade realtime.ts to live Supabase Realtime**

Read `apps/admin-web/src/lib/realtime.ts` first, then replace:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type RealtimeWarning = {
  id: string
  session_id: string
  message: string
  sent_by: string
  created_at: string
}

export type RealtimeSession = {
  id: string
  exam_id: string
  student_id: string
  status: 'active' | 'submitted' | 'expired'
  started_at: string
}

export function subscribeToWarnings(sessionId: string, onWarning: (w: RealtimeWarning) => void) {
  return supabase
    .channel(`warnings-${sessionId}`)
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'warnings',
      filter: `session_id=eq.${sessionId}`,
    }, (payload) => {
      onWarning(payload.new as RealtimeWarning)
    })
    .subscribe()
}

export function subscribeToSessionChanges(examId: string, onChange: (s: RealtimeSession) => void) {
  return supabase
    .channel(`sessions-${examId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'exam_sessions',
      filter: `exam_id=eq.${examId}`,
    }, (payload) => {
      onChange(payload.new as RealtimeSession)
    })
    .subscribe()
}

export function unsubscribe(channel: ReturnType<typeof supabase.channel>) {
  supabase.removeChannel(channel)
}
```

- [ ] **Step 2: Upgrade realtime-client.ts**

Read `apps/admin-web/src/lib/live/realtime-client.ts` first, then replace:

```typescript
import { subscribeToSessionChanges, subscribeToWarnings, unsubscribe, type RealtimeSession, type RealtimeWarning } from '../realtime'

export class LiveSessionMonitor {
  private channels: ReturnType<typeof import('../realtime').subscribeToSessionChanges>[] = []

  startMonitoring(examId: string, onUpdate: (sessions: RealtimeSession[]) => void) {
    const channel = subscribeToSessionChanges(examId, (session) => {
      onUpdate([session])
    })
    this.channels.push(channel)
    return channel
  }

  stopAll() {
    this.channels.forEach((ch) => unsubscribe(ch))
    this.channels = []
  }
}

export class LiveWarningBroadcaster {
  private channels: ReturnType<typeof import('../realtime').subscribeToWarnings>[] = []

  startListening(sessionId: string, onWarning: (w: RealtimeWarning) => void) {
    const channel = subscribeToWarnings(sessionId, onWarning)
    this.channels.push(channel)
    return channel
  }

  stopAll() {
    this.channels.forEach((ch) => unsubscribe(ch))
    this.channels = []
  }
}
```

- [ ] **Step 3: Upgrade admin-core-services.ts**

Read `apps/admin-web/src/lib/live/admin-core-services.ts` first, then replace:

```typescript
import { supabase } from '../realtime'
import { LiveSessionMonitor, LiveWarningBroadcaster } from './realtime-client'

export class AdminCoreServices {
  sessionMonitor = new LiveSessionMonitor()
  warningBroadcaster = new LiveWarningBroadcaster()

  async fetchActiveSessions(examId: string) {
    const { data } = await supabase
      .from('exam_sessions')
      .select('*')
      .eq('exam_id', examId)
      .eq('status', 'active')
    return data ?? []
  }

  async sendWarning(sessionId: string, message: string) {
    const { data, error } = await supabase.functions.invoke('warning-send', {
      body: { sessionId, message, sentBy: 'admin' },
    })
    if (error) throw error
    return data
  }

  async logEvent(sessionId: string, eventType: string, payload?: object) {
    await supabase.from('event_logs').insert({
      session_id: sessionId,
      event_type: eventType,
      payload: payload ?? {},
    })
  }

  dispose() {
    this.sessionMonitor.stopAll()
    this.warningBroadcaster.stopAll()
  }
}
```

- [ ] **Step 4: Run lint**

```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" run lint
```

Expected: No errors.

- [ ] **Step 5: Commit**

```bash
git add apps/admin-web/src/lib/realtime.ts apps/admin-web/src/lib/live/realtime-client.ts apps/admin-web/src/lib/live/admin-core-services.ts
git commit -m "phase4: wire admin web to live Supabase realtime"
```

---

## Task 2: Admin Streaming View + RBAC

**Files:**
- Create: `apps/admin-web/src/lib/live/streaming-view.ts`
- Modify: `apps/admin-web/src/app/monitoring/stream/page.tsx`
- Modify: `apps/admin-web/src/app/rbac/page.tsx`

- [ ] **Step 1: Create streaming-view.ts**

Create `apps/admin-web/src/lib/live/streaming-view.ts`:

```typescript
// Camera grid view for live monitoring
// Stub: LiveKit integration can be added later
// For Phase 4, show placeholder tiles per active session

export interface CameraTile {
  sessionId: string
  studentId: string
  status: 'active' | 'warning' | 'inactive'
  lastSeen: string
}

export function CameraGridView({ tiles }: { tiles: CameraTile[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {tiles.map((tile) => (
        <div key={tile.sessionId} className="bg-gray-900 rounded aspect-video flex items-center justify-center relative">
          <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900" />
          <div className="absolute bottom-2 left-2 text-white text-xs">
            {tile.studentId}
          </div>
          <div className={`absolute top-2 right-2 w-3 h-3 rounded-full ${
            tile.status === 'active' ? 'bg-green-500' :
            tile.status === 'warning' ? 'bg-yellow-500' : 'bg-gray-500'
          }`} />
          <div className="relative z-10 text-gray-500 text-sm">Camera Stream</div>
        </div>
      ))}
      {tiles.length === 0 && (
        <div className="col-span-full text-center text-gray-400 py-12">
          No active sessions to display
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create streaming monitoring page**

Create `apps/admin-web/src/app/monitoring/stream/page.tsx` (if not exists):

```typescript
import { supabase } from '@/lib/realtime'
import { CameraGridView, type CameraTile } from '@/lib/live/streaming-view'
import { useEffect, useState } from 'react'

export default function StreamPage() {
  const [tiles, setTiles] = useState<CameraTile[]>([])

  useEffect(() => {
    async function loadActiveSessions() {
      const { data } = await supabase
        .from('exam_sessions')
        .select('id, student_id, status, started_at')
        .eq('status', 'active')
      if (data) {
        setTiles(data.map((s) => ({
          sessionId: s.id,
          studentId: s.student_id,
          status: 'active',
          lastSeen: s.started_at,
        })))
      }
    }
    loadActiveSessions()

    // Subscribe to new sessions
    const channel = supabase
      .channel('stream-sessions')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'exam_sessions',
        filter: 'status=eq.active',
      }, (payload) => {
        const s = payload.new as { id: string; student_id: string; started_at: string }
        setTiles((prev) => [...prev, { sessionId: s.id, studentId: s.student_id, status: 'active', lastSeen: s.started_at }])
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Live Camera Monitoring</h1>
      <CameraGridView tiles={tiles} />
    </div>
  )
}
```

- [ ] **Step 3: Create RBAC page**

Create `apps/admin-web/src/app/rbac/page.tsx` (if not exists):

```typescript
import { supabase } from '@/lib/auth'
import { redirect } from 'next/navigation'

async function getUsers() {
  const { data } = await supabase.auth.admin.listUsers()
  return data.users ?? []
}

export default async function RbacPage() {
  const users = await getUsers()

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">User Management</h1>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Email</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Role</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">{user.email}</td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded">admin</span>
                </td>
                <td className="px-4 py-3 text-sm">{new Date(user.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add apps/admin-web/src/lib/live/streaming-view.ts apps/admin-web/src/app/monitoring/stream/page.tsx apps/admin-web/src/app/rbac/page.tsx
git commit -m "phase4: add camera streaming view and RBAC page"
```

---

## Task 3: Student Realtime Warning Receive

**Files:**
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/security/SecureExamController.kt`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/ui/WarningOverlayScreen.kt`
- Modify: `apps/student-android/app/src/main/java/com/exambro/student/StudentApp.kt`

- [ ] **Step 1: Read SecureExamController and add warning subscription**

Read `apps/student-android/app/src/main/java/com/exambro/student/security/SecureExamController.kt` first, then replace:

```kotlin
package com.exambro.student.security

import android.app.Activity
import android.app.ActivityManager
import android.content.Context
import android.view.WindowManager
import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.realtime.RealtimeChannel
import io.github.jan.supabase.realtime.postgresChangeFlow
import io.github.jan.supabase.realtime.realtime
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.collect

data class ExamWarning(val id: String, val message: String, val createdAt: String)

class SecureExamController(private val context: Context) {

    private var warningChannel: RealtimeChannel? = null
    private var onWarningReceived: ((ExamWarning) -> Unit)? = null

    fun setWarningListener(supabase: SupabaseClient, sessionId: String, onWarning: (ExamWarning) -> Unit) {
        this.onWarningReceived = onWarning
        warningChannel = supabase.realtime.channel("warnings-$sessionId")
        warningChannel?.on("postgres_changes", "warnings", mapOf("session_id" to "eq.$sessionId")) { payload ->
            val newWarning = payload.newAsJsonElement
            val id = newWarning.asJsonObject.get("id")?.asString ?: ""
            val message = newWarning.asJsonObject.get("message")?.asString ?: ""
            val createdAt = newWarning.asJsonObject.get("created_at")?.asString ?: ""
            onWarning(ExamWarning(id, message, createdAt))
        }
        warningChannel?.subscribe()
    }

    fun removeWarningListener() {
        warningChannel?.unsubscribe()
        warningChannel = null
    }

    companion object {
        fun init(activity: Activity) {
            activity.window.setFlags(
                WindowManager.LayoutParams.FLAG_SECURE,
                WindowManager.LayoutParams.FLAG_SECURE
            )
        }

        fun isAppInForeground(context: Context): Boolean {
            val activityManager = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val tasks = activityManager.getRunningTasks(1)
            return tasks.isNotEmpty() && tasks[0].topActivity?.packageName == context.packageName
        }

        private var instance: SecureExamController? = null
        fun getInstance(context: Context): SecureExamController {
            if (instance == null) instance = SecureExamController(context)
            return instance!!
        }
    }
}
```

- [ ] **Step 2: Update WarningOverlayScreen**

Read `apps/student-android/app/src/main/java/com/exambro/student/ui/WarningOverlayScreen.kt` first, then replace:

```kotlin
package com.exambro.student.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp

@Composable
fun WarningOverlayScreen(
    message: String,
    onDismiss: () -> Unit
) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Red.copy(alpha = 0.9f)),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(32.dp)
        ) {
            Text("⚠️ WARNING", style = MaterialTheme.typography.headlineLarge, color = Color.White)
            Spacer(modifier = Modifier.height(24.dp))
            Text(
                message,
                style = MaterialTheme.typography.titleLarge,
                color = Color.White,
                textAlign = TextAlign.Center
            )
            Spacer(modifier = Modifier.height(32.dp))
            Button(
                onClick = onDismiss,
                colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = Color.Red)
            ) {
                Text("I Understand — Back to Exam")
            }
        }
    }
}
```

- [ ] **Step 3: Update StudentApp to wire warning subscription**

Read `apps/student-android/app/src/main/java/com/exambro/student/StudentApp.kt` first, then add warning state and subscription to the Exam route:

```kotlin
// In ExamBroApp composable, add:
var currentWarning by remember { mutableStateOf<ExamWarning?>(null) }

// In the Exam route's ExamShellScreen, after onSubmit:
// Also wire warning subscription here (passed down from parent)
```

Update the ExamShellScreen call in StudentApp to pass a warning callback:

```kotlin
// Add to ExamShellScreen call:
onWarningReceived = { warning -> currentWarning = warning }

// Add warning overlay after ExamShellScreen:
currentWarning?.let { warning ->
    WarningOverlayScreen(
        message = warning.message,
        onDismiss = { currentWarning = null }
    )
}
```

- [ ] **Step 4: Build to verify**

```bash
cd D:/Coding/ExamBro/apps/student-android && ./gradlew compileDebugKotlin 2>&1 | tail -20
```

- [ ] **Step 5: Commit**

```bash
git add apps/student-android/app/src/main/java/com/exambro/student/security/SecureExamController.kt apps/student-android/app/src/main/java/com/exambro/student/ui/WarningOverlayScreen.kt apps/student-android/app/src/main/java/com/exambro/student/StudentApp.kt
git commit -m "phase4: wire student realtime warning subscription"
```

---

## Task 4: Phase 4 Verification Gate

- [ ] **Step 1: Run admin-web lint + tests**

```bash
npm --prefix "D:/Coding/ExamBro/apps/admin-web" run lint
npm --prefix "D:/Coding/ExamBro/apps/admin-web" exec -- vitest run --exclude ".claude/worktrees/**"
```

- [ ] **Step 2: Build Android**

```bash
cd D:/Coding/ExamBro/apps/student-android && ./gradlew assembleDebug 2>&1 | tail -10
```

- [ ] **Step 3: Manual realtime test**

```bash
# 1. Start admin-web dev server
cd apps/admin-web && npm run dev

# 2. Open http://localhost:3000/monitoring/stream
# 3. Start student app on emulator
# 4. Enter token and start exam
# 5. Send warning from admin monitoring page
# 6. Verify warning overlay appears on student app
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "phase4: complete realtime integration verification"
```

---

## Spec Coverage Check

- ✅ Admin realtime subscription to session changes
- ✅ Admin realtime subscription to warnings
- ✅ Admin Core Services wired to live Supabase
- ✅ Camera grid view (stubbed, ready for LiveKit)
- ✅ Student warning subscription via Supabase Realtime
- ✅ WarningOverlayScreen full-screen display
- ✅ SecureExamController with app-switch detect
- ✅ RBAC management page