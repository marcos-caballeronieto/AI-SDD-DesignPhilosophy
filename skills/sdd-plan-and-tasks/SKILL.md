---
name: sdd-plan-and-tasks
description: Turn an agreed SDD brief or specification into an actionable implementation plan, ordered tasks, and verification approach. Use after scope and acceptance criteria have been agreed.
---

# SDD Plan and Tasks

Create an implementation path that traces back to the agreed scope and acceptance evidence. Do not silently change requirements while planning.

## Inputs

- The approved or otherwise agreed brief/specification and selected tier.
- The relevant project structure, conventions, available tooling, and feature catalog.
- Existing decisions, dependencies, and constraints.

## Workflow

1. Read the applicable brief/spec and inspect the relevant codebase and project instructions. Confirm whether the scope is MVP mode (`sdd/mvp/`) or feature mode (`sdd/features/<feature-slug>/`).
2. Check that objectives or the Small-tier acceptance checklist are specific enough to plan and verify. Surface gaps instead of inventing requirements.
3. Identify the smallest suitable architecture, affected files/components, dependencies, ordered implementation steps, risks, and any decisions requiring approval.
4. Define verification evidence for every `OBJ-xx` or checklist item. Prefer documented project commands and tests; distinguish automated checks from manual proof. Do not invent unavailable tooling.
5. Match artifacts to the tier:
   - Small: keep the plan and acceptance checklist in `BRIEF.md`.
   - Standard: create `02-PLAN.md` with approach, file map, verification, and approval checkpoint, then `03-TASKS.md` with ordered, actionable tasks.
   - Heavy: include Standard artifacts and relevant ADRs and risk/security planning.
6. Keep tasks independently verifiable where practical and make their dependencies explicit. Avoid turning the plan into implementation.

## Approval gate

Present the Standard or Heavy plan, tasks, and verification approach for human approval before implementation. Do not treat silence, document creation, or a previous unrelated approval as approval. Small work does not require this gate unless project instructions say otherwise.

## Output and verification

Summarize the artifacts, sequencing, dependencies, objective-to-evidence mapping, unresolved decisions, and approval status. Verify that every objective/checklist item has evidence, tasks cover the in-scope work, and the plan does not exceed the agreed scope.

If the source specification is missing, unagreed, or materially ambiguous, stop and request clarification or specification work instead of planning against guesses.
