# Core Skills

This directory contains the repository's seven first-party, portable skills. Read a skill's `SKILL.md` only when its trigger matches the current task; do not load the full collection by default.

These files are the curated source in this repository. When copied into a target project, skills belong under `.agents/skills/<skill-id>/SKILL.md`. Agent-specific adapters are separate and should be added only when requested.

## First-party core

| Skill | Activate when |
| --- | --- |
| [sdd-interview-and-spec](sdd-interview-and-spec/SKILL.md) | Eliciting requirements or creating an SDD brief/spec for an MVP or feature. |
| [sdd-plan-and-tasks](sdd-plan-and-tasks/SKILL.md) | Turning an agreed brief/spec into a plan, tasks, and verification approach. |
| [sdd-verify-objectives](sdd-verify-objectives/SKILL.md) | Checking acceptance objectives against actual test or manual evidence. |
| [code-review-and-audit](code-review-and-audit/SKILL.md) | Reviewing a change or code area without making edits. |
| [systematic-debugging](systematic-debugging/SKILL.md) | Diagnosing and fixing a reported failure using evidence. |
| [security-baseline](security-baseline/SKILL.md) | Making or assessing a security-relevant change. |
| [build-custom-mcp](build-custom-mcp/SKILL.md) | Creating a small custom MCP server with a supported language stack. |

## Third-party skills

The [optional third-party catalog](../registry/README.md) lists the reviewed individual skills, the `frontend-web` bundle, and the guarded “Other” discovery path. The repository-local, adapted [find-skills helper](../.agents/skills/find-skills/SKILL.md) is installed as a documented exception; it is not part of the first-party core or selectable for target projects. Other third-party choices remain opt-in. Machine-readable entries and their schemas are in [registry/](../registry/). See the [research notes](../creation-specs/skill-list.md) for candidate comparisons and deferred leads.
