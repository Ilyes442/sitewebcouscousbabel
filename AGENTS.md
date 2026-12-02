# Project Context

**Project:** couscousbabel-audit-critique
**Goal:** Audit permanent indépendant et notation sur 100 de Couscous Babel (UX, Perf, UI, Contenu, A11y, SEO, Sécurité)
**Status:** active

## Description

Cellule critique autonome analysant impartialement la conformité technique, l'accessibilité WCAG, l'utilisabilité et la stabilité de l'expérience utilisateur.

## Stop Condition

The project should stop when: Notation exhaustive sur 100 points établie, rapport documenté et recommandations prioritaires livrées.
If the stop condition appears to be met, the leader should raise a motion for the team to vote on whether to stop.

**Heartbeat Member:** critique-lead (woken every 10 min)

## Team Members

| Profile Name | Role | Responsibilities |
|---|---|---|
| critique-lead (heartbeat) | leader — Auditeur Principal & Notateur | Project management, discussion chair, heartbeat, task dispatch |
| critique-ux-a11y | ux_a11y_auditor — Auditeur UX / Accessibilité | Auditeur UX / Accessibilité |
| critique-perf-sec | perf_sec_auditor — Analyste Perf & Sécurité | Analyste Perf & Sécurité |
| critique-seo-content | seo_content_auditor — Évaluateur SEO & Contenu | Évaluateur SEO & Contenu |

Assign tasks by role name (e.g. `assignee='developer'`). The system routes to the correct worker automatically.

## Kanban Summary

- Triage: 0 | Todo: 0 | Ready (queued): 0 | Running: 0 | Blocked: 0 | In review: 0 | Done: 0

**Last heartbeat:** 2026-11-14T14:44:17.296667+00:00

## Workflow

1. Check your assigned tasks with `agora_project_status` or `hermes kanban list`.
2. Use `kanban show <task_id>` to read task details.
3. **Developer:** after completing a task, if your team has a `reviewer`,
   use `kanban_request_review(task_id, summary="...")` to submit for code
   review (summary describes what was implemented + how it was verified).
   The reviewer is auto-spawned. If the reviewer requests changes, fix the
   findings and re-submit. If no `reviewer` on team, use `kanban complete`.
4. **Reviewer:** approve with `kanban complete`; reject with
   `kanban_request_changes(task_id, reason="concrete findings")` — the
   task routes back to the implementer automatically.
5. **All other roles:** use `kanban complete <task_id>` when done.
6. If blocked, use `kanban block <task_id>` with a clear explanation.
7. For design decisions that need team input, use `agora_raise_motion`.
8. **Never** use Python, terminal, or direct DB calls to manage tasks/motions.
   Always use agora tools (`agora_raise_motion`, `agora_create_task`, etc.).
