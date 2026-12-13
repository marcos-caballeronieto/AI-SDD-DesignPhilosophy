# Always-on Rules (`AGENTS.md`) — Planning Spec

## Status and source

This document defines the requirements and proposed structure for the always-on agent instructions generated for a project. It is a planning spec, not the final `AGENTS.md` template.

The source architecture and workflow are in [Repo_creation.md](../Repo_creation.md), especially the four-layer architecture, tiered SDD workflow, one-time CLI bootstrap behavior, and engineering guardrails.

## Purpose

Provide a compact, portable set of universal instructions that steer an AI coding agent toward scoped, spec-driven, verifiable work. Keep frequently loaded context lean; put detailed or situational guidance in scoped rules, skills, scripts, or hooks.

## Scope and constraints

- The canonical output is a portable `AGENTS.md`.
- Optimize for broad agent compatibility. Antigravity is expected to discover the portable files natively; create thin adapters for other agents only when requested.
- Keep guidance stack- and language-neutral. Defer to the target repository's own documentation, configuration, and established conventions for implementation details.
- The final `AGENTS.md` must remain strictly under 150 lines, including managed markers and pointers.
- Use concise, actionable requirements. Link to relevant scoped rules, skills, and deterministic checks instead of duplicating their details.
- Instructions guide agent behavior but do not replace deterministic enforcement by scripts, hooks, tests, or CI.

## Confirmed behavior decisions

| Topic | Decision |
| --- | --- |
| Spec-first threshold | Require a spec/plan for behavior, API, architecture, data, dependency, or security changes, and for substantial multi-file work. Tiny, clear, isolated fixes may proceed directly. |
| Approval gate | Pause for human approval at the plan gate for Standard and Heavy work. Small work does not require that gate. |
| Clarification | Ask when uncertainty affects scope, behavior, safety, or a costly decision. Otherwise proceed with reasonable assumptions and state them. |
| Verification | Run relevant checks when possible; report results and explicitly name checks that could not be run. |
| Editing and safety | Keep changes within the requested scope, preserve existing user changes, and obtain confirmation before destructive or external side effects. |
| Git | Do not create commits unless explicitly requested. Preserve user changes and report relevant repository state. |

## Required guidance

The final always-on instructions must tell the agent to:

1. **Orient to the project.** Read relevant instructions and nearby code before changing files; follow project conventions and avoid unrelated edits.
2. **Choose the right workflow.** Use the Small, Standard, or Heavy SDD tier appropriate to the work. For a tiny, clear, isolated change, work directly. For non-trivial work, create or update the appropriate spec and plan before implementation.
3. **Respect the approval gate.** For Standard and Heavy work, present the plan and wait for human approval before implementation. Do not treat a plan as approved merely because it was written.
4. **Resolve material uncertainty.** Ask focused questions when ambiguity changes scope, behavior, safety, or a costly decision. Otherwise state assumptions and continue.
5. **Make focused changes.** Implement only the approved/requested scope, preserve unrelated user work, and do not overwrite project customizations. Ask before destructive or external side effects.
6. **Verify the result.** Run the smallest relevant checks available. Never imply a check passed if it was not run; explain failures and limitations.
7. **Close the loop.** Summarize the changes, verification evidence, and any remaining risks or unverified items. Do not commit unless asked.
8. **Use progressive disclosure.** Follow pointers to scoped rules, skills, and deterministic checks when relevant; do not copy their detailed procedures into the always-on file.

## Proposed content outline

1. **Purpose and authority** — concise statement of role, project-local instruction precedence, and stack-neutrality.
2. **Work loop** — inspect context, decide whether a spec is needed, clarify material uncertainty, plan, implement, verify, and report.
3. **Approval and safety gates** — Standard/Heavy plan approval, scope control, preservation of user changes, and confirmation for destructive or external effects.
4. **Definition of done** — requested outcomes addressed, relevant checks run and reported, and remaining gaps disclosed.
5. **Pointers** — locations of SDD templates, scoped rules/skills, hooks/scripts, and project verification commands, if installed.

The outline is a content guide, not a requirement to use these exact headings in the final template.

## Out of scope

- Stack-specific coding, build, or test instructions.
- Detailed SDD templates, interview prompts, planning methods, or review checklists owned by skills and templates.
- Rules that claim to guarantee test, security, or policy enforcement without deterministic checks.
- Agent-specific configuration beyond optional adapters explicitly requested by the project owner.
- Automatic commits or unrequested repository-history changes.

## Acceptance criteria

- [x] A generated `AGENTS.md` is fewer than 150 lines, counting managed markers.
- [x] Guidance is portable and does not assume a language, framework, or agent-specific feature.
- [x] The distinction between tiny isolated fixes and non-trivial changes is actionable and includes the agreed impact-based triggers.
- [x] Standard and Heavy work pause for human plan approval; Small work does not require that gate.
- [x] Material ambiguity triggers a focused question; non-material ambiguity can proceed with stated assumptions.
- [x] Verification reporting distinguishes checks run, checks failed, and checks not run.
- [x] Scope preservation, confirmation before destructive/external side effects, and no-commit-without-request behavior are explicit.
- [x] Detailed procedures are linked to the appropriate scoped resource rather than duplicated.
- [x] The Always-on guidance has corresponding pointers to available rules, skills, and deterministic checks, without presenting planned-but-unavailable resources as installed.

Verification note: The repository's `AGENTS.md` is 22 lines and links to the scoped-rule index. First-party skills and canonical scoped rules exist in this repository; generated-project pointers must still reflect only resources selected or installed in that target project. The reusable `AGENTS.md` template and deterministic hook configuration are separate Phase 2 deliverables.

## Open decisions

No blocking decisions remain for drafting the initial `AGENTS.md` template. The exact wording, heading order, and concrete pointer paths can be finalized when the template and related resources are implemented.