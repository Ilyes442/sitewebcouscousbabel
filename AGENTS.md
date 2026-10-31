# Project Context

**Project:** couscousbabel-refonte
**Goal:** Refonte complète et moderne du site Couscous Babel avec les meilleures technologies web et audit d'agrément utilisateur
**Status:** active

## Description

Refonte complète du site Couscous Babel : design haut de gamme, stack moderne (Next.js 15, React 19, Tailwind, Lucide, Framer Motion), module de réservation instantanée avec feedback festif, menu interactif avec filtres et recherche, audit UX complet et vérification de la fluidité utilisateur.

## Stop Condition

The project should stop when: Le site est entièrement refondu, interactif, responsive, sans friction utilisateur et déployé avec succès.
If the stop condition appears to be met, the leader should raise a motion for the team to vote on whether to stop.

**Heartbeat Member:** web-lead (woken every 10 min)

## Team Members

| Profile Name | Role | Responsibilities |
|---|---|---|
| web-lead (heartbeat) | leader — Team Leader | Project management, discussion chair, heartbeat, task dispatch |
| web-architect | architect — Architect | System design, API contracts, technology selection, trade-off analysis |
| web-dev | developer — Developer | Implementation, bug fixes, refactoring, dependency management |
| web-reviewer | reviewer — Reviewer | Code review, security review, spec conformance, edge cases |
| web-tester | tester — Tester | Test strategy, automated tests, bug verification, regression coverage |
| web-devops | devops — DevOps | CI/CD, containerization, deployment, monitoring, infrastructure |

Assign tasks by role name (e.g. `assignee='developer'`). The system routes to the correct worker automatically.

## Active Discussions

- `[t_32e4b17f]` Clôture définitive du projet couscousbabel-refonte suite à l (steps 0/30, discussing)

## Kanban Summary

- Triage: 0 | Todo: 3 | Ready (queued): 0 | Running: 3 | Blocked: 0 | In review: 0 | Done: 50

**Todo tasks:**
- `t_241b08b2` assignee=web-devops — Vérifier l'intégrité du build de production Next.js et assur
- `t_ba5ad712` assignee=web-reviewer — Revoir la conformité des livrables et attester que la stop c
- `t_32e4b17f` assignee=web-lead — [Motion] Clôture définitive du projet couscousbabel-refonte 

**Running tasks:**
- `t_d91c19b2` assignee=web-dev — Créer un commit atomique propre scellant les 94 fichiers de 
- `t_8921fb30` assignee=web-lead — Constater la résolution des 3 écarts (Git propre, prod align
- `t_fe9174b6` assignee=web-devops — Effectuer une dernière vérification de supervision et pérenn

**Last heartbeat:** 2026-10-31T06:34:35.209378+00:00

## Recent Decisions

- `[t_4d3ebf2b]` ✅ Clôture couscousbabel-refonte : audit UX formel et commit re
- `[t_5bd23107]` ✅ Phase finale couscousbabel : combler les écarts (audit UX, c
- `[t_76e84a7c]` ✅ Validation de l'atteinte de la stop condition et clôture du 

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
