# Agent Adapters

Keep reusable agent guidance portable first. Agent-specific configuration is an optional compatibility layer, not a second source of truth.

## Canonical resources

The project uses portable Markdown as its canonical content:

- `AGENTS.md` for concise, always-on project instructions.
- `.agents/rules/*.md` for task-scoped rules.
- `.agents/skills/<skill-id>/SKILL.md` for progressive-disclosure skills in a consuming project. In this repository, first-party skill sources live under `skills/`.

The architecture expects Antigravity to discover the portable files natively. Preserve those files as the source of truth; an adapter should not be required for the canonical guidance to make sense.

## When to add an adapter

Add an agent-specific adapter only when the project owner requests support for a particular agent or when a concrete compatibility requirement is established. Potential examples include a `CLAUDE.md` file or files under `.cursor/rules/`; their exact format and behavior must be confirmed against the target agent and version before use.

Do not add adapters merely because a format exists. If portable files already work for the target agent, avoid redundant configuration.

## Adapter requirements

An adapter should:

1. Point to or minimally map the canonical guidance using mechanisms supported by the target agent.
2. Stay thin; do not copy and independently maintain the full rule or skill text.
3. Preserve the canonical scope, activation conditions, and approval/safety requirements.
4. Avoid introducing conflicting instructions or claiming that the target agent enforces behavior deterministically.
5. Be clearly optional and documented with any compatibility assumptions.
6. Be updated alongside the canonical source when its references or structure change.

If the target agent cannot reference the canonical resource and duplication is unavoidable, document which file is authoritative and how divergence will be detected or reconciled.

## Verification

Before delivering an adapter, confirm that its links or references resolve and that its content does not contradict the canonical files. Where practical, verify discovery and behavior in the named agent; report when that could not be tested. Do not claim compatibility based only on a filename or an assumed convention.

## Scope and implementation status

This guidance does not specify exact adapter schemas, discovery mechanics, or synchronization behavior for any agent. Those details depend on the target agent and should be confirmed before implementation. The planned one-time `sdd init` bootstrap emits portable resources; it does not configure or synchronize agent-specific adapters. Optional adapters require a separate documented and verified decision.

See the [design philosophy](philosophy.md) and [repository blueprint](../creation-specs/Repo_creation.md) for the portable-first architecture.
