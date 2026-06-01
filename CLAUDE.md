# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository state

This repository is currently specification-first. At the time this file was written, the main source artifact in the repo is `PRD.md`, plus local Claude settings in `.claude/settings.json`.

Do not assume build, lint, or test commands exist yet. Before suggesting or running implementation commands, inspect the repository for actual project files such as `package.json`, `build.gradle`, `go.mod`, `Cargo.toml`, or similar.

## Current commands

No application build, lint, or test commands are defined in the repository yet.

Useful current commands depend on the harness rather than the app:
- Claude plugin configuration lives in `.claude/settings.json`
- The product requirements and architecture source of truth currently live in `PRD.md`

When implementation files are added later, update this file with concrete commands for:
- project setup
- app run commands
- lint/typecheck commands
- test commands, including single-test invocation

## Product architecture from `PRD.md`

The planned system is a secure computer-based testing platform with two primary clients:
- Android student app
- Web admin panel

### Major product capabilities

Student app responsibilities:
- authenticate students with Supabase Auth
- accept an exam token before exam start
- enforce secure exam behavior such as fullscreen, screenshot blocking, split-screen blocking, and app-switch detection
- run timed exams with autosave and automatic submission
- require camera access and stream video during the exam
- receive proctor warnings in real time

Admin web responsibilities:
- authenticate admins/guru with Supabase Auth
- manage exams, schedules, questions, KKM, grading, exports, and RBAC
- monitor student activity and camera feeds in real time
- send warnings to students during the exam

### Planned backend architecture

The PRD defines the backend stack as:
- Supabase Auth for authentication and session handling
- Supabase Edge Functions (Deno/TypeScript) for backend logic
- Supabase Database (PostgreSQL) for data storage
- Supabase Realtime for realtime events
- WebRTC SFU cluster plus a media server such as LiveKit, Janus, or mediasoup for video streaming

The high-level flow described in `PRD.md` is:
- student app -> Supabase Auth -> Supabase Edge Functions -> Supabase Database
- admin web dashboard -> Supabase Auth -> Supabase Edge Functions -> Supabase Database
- realtime monitoring -> Supabase Realtime -> WebRTC SFU cluster -> admin web dashboard

### Functional areas likely to become code boundaries

Based on the PRD, future code will likely separate into these domains:
- authentication and session policy
- exam delivery and answer persistence
- secure-browser/device restriction handling on Android
- realtime monitoring and warning delivery
- camera/video streaming integration
- grading and formula adjustment
- RBAC and school/admin management
- analytics and audit logging

### Security-sensitive requirements

The PRD makes these behaviors core requirements, so treat them as first-class constraints in future implementation work:
- anti multi-login / session control through Supabase Auth policies
- exam-token validation before exam start
- required camera permission during exams
- detection of app backgrounding / app switching
- activity logging and auditability, especially for score adjustment
- HTTPS and secure WebRTC transport

### Important product constraints from the PRD

- Student app target: Android 8+
- Admin users are non-technical and need a simple dashboard
- Student devices may be low- to mid-range with unstable internet
- Out of scope: offline sync, AI face detection, AI proctoring, iOS app
- Success targets include 1000+ concurrent users, warning latency under 2 seconds, and camera delay under 3 seconds

## Source of truth

When repository code does not yet exist or is incomplete, prefer `PRD.md` as the source of truth for:
- product scope
- planned architecture
- functional requirements
- non-functional requirements
- rollout assumptions

If implementation diverges from the PRD in the future, update both this file and the PRD or document which one is authoritative for the changed area.

## Roadmap execution and commits

For each roadmap plan execution, create a Git commit after completing the scoped changes for that plan item.

Commit expectations:
- One commit per completed roadmap plan item (do not batch unrelated plan items into one commit).
- Commit message should reference the roadmap item or phase being executed.
- Commit only files relevant to that specific plan item.
- Run relevant checks/tests available in the repository before committing.

Roadmap checklist expectations:
- For every phase/task execution from `docs/superpowers/plans/2026-05-25-frontend-first-master-plan.md`, update the corresponding checklist item in `roadmap.md`.
- Mark checklist progress in `roadmap.md` immediately after completing each task (and before moving to the next task).
- Keep commit-log entries in `roadmap.md` aligned with the actual commit created for that task.

Source-of-truth split:
- `roadmap.md` is the single source of truth for execution progress and checklist status.
- `docs/superpowers/plans/2026-05-25-frontend-first-master-plan.md` is the single source of truth for implementation detail and task instructions.
- If there is any mismatch, update `roadmap.md` for progress tracking and update the master plan for implementation detail, then keep both files consistent.

If the repository is not yet initialized with Git/GitHub, initialize Git first and set up the remote before applying this workflow.
