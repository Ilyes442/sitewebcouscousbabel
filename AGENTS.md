# Project Context

**Project:** couscousbabel-seo
**Goal:** Optimisation SEO globale approfondie et harmonisation visuelle / UX complète du site Couscous Babel
**Status:** active

## Stop Condition

The project should stop when: Balises meta/openGraph/schema.org déployées, sitemap et robots optimisés, maillage et mots-clés enrichis, et finitions visuelles validées par QA.
If the stop condition appears to be met, the leader should raise a motion for the team to vote on whether to stop.

## Team Members

| Profile Name | Role | Responsibilities |
|---|---|---|
| web-lead | leader — Team Leader | Project management, discussion chair, heartbeat, task dispatch |
| web-architect | architect — Architect | System design, API contracts, technology selection, trade-off analysis |
| web-dev | developer — Developer | Implementation, bug fixes, refactoring, dependency management |
| web-reviewer | reviewer — Reviewer | Code review, security review, spec conformance, edge cases |
| web-tester | tester — Tester | Test strategy, automated tests, bug verification, regression coverage |
| web-devops | devops — DevOps | CI/CD, containerization, deployment, monitoring, infrastructure |

Assign tasks by role name (e.g. `assignee='developer'`). The system routes to the correct worker automatically.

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
