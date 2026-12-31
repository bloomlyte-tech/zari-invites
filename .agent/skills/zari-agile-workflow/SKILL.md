---
name: zari-agile-workflow
description: Credit-optimized Agile delivery workflow for Zari covering doc boot sequence, bounded file searches, single-pass edits, verification gates without unrequested E2E runs, tracker updates, and Conventional Commits.
---

# Zari Agile Workflow

Follow this workflow for every `US-XX`, `CR-XX`, or `BUG-XX` task in Zari.

## 1. Boot Sequence & Scoped Context
- Start every task by reading `docs/README.md` and `docs/AGILE_TRACKER.md`.
- Bound all searches and reads to exact target folders (`src/`, `docs/`, `.agent/skills/`). Never run broad recursive dumps across `node_modules/`, `.next/`, or build output.
- Load only the 1–2 skills directly relevant to the task.

## 2. Credit-Optimized Single-Pass Execution
- Plan the minimal file set before editing.
- Batch independent file reads, edits, and writes in parallel.
- Deliver complete, concise, zero-filler code and docs on the first pass — avoid speculative stubs or unrelated refactors.
- Classify new scope explicitly in `docs/AGILE_TRACKER.md` (`US-XX` feature, `CR-XX` change request, `BUG-XX` defect).

## 3. Verification Gates (No Unrequested E2E)
- Do **not** run Playwright/E2E test suites unless the user explicitly requests them.
- Verify every code-changing task with the applicable checks:
  1. `npx tsc --noEmit`
  2. `npm run lint`
  3. `npm run build`
  4. `npm audit --audit-level=high` (whenever `package.json` or lockfiles change)
- Fix every error reported before re-running.

## 4. Living Docs & Tracker Sync
- Update `docs/AGILE_TRACKER.md` status (`In Progress` → `Done`) and append a concise row to the **Delivery Log**.
- Keep `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, or `docs/PRICING_AND_PAYMENTS.md` accurate whenever schemas, themes, routes, or pricing flags change.

## 5. Git Commit Discipline
- Commit **only** when all required verification gates pass and changes match the active task scope.
- Use Conventional Commit prefixes aligned to the tracker ID:
  - `feat(US-XX): <imperative summary>`
  - `fix(BUG-XX): <imperative summary>`
  - `refactor(CR-XX): <imperative summary>`
  - `docs(US-XX): <imperative summary>`
- Push only when a remote is configured and explicitly requested or standard for the task.
