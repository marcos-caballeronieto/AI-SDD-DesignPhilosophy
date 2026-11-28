# Reusable Workflow Tools Creation Spec

## Status and source

This document defines the creation requirements for portable, reusable agent workflow tools. It excludes the `sdd` CLI, MCP catalog and servers, hooks, and deterministic guardrails; those remain later tooling phases in [Repo_creation.md](./Repo_creation.md).

The repository blueprint is in [Repo_creation.md](./Repo_creation.md). Skill authoring and discovery are covered separately in [skills_spec.md](./skills_spec.md).

## Terminology and purpose

For this spec, a **workflow tool** is a reusable, user-invocable interaction or procedure (for example, a future `/grill-me` workflow for clarifying an idea). It describes a task to accomplish, not a local executable, external API, MCP server, or deterministic check.

Keep the workflow definition portable and separate from any invocation syntax. It may later be packaged as a skill or mapped to an agent-specific slash-command adapter. The workflow source remains canonical; adapters must not fork its substantive instructions.

## Scope and boundaries

- Plan reusable agent workflows that perform a focused user-facing task.
- Do not define, build, or install the CLI, MCPs, hooks, scripts, or guardrails in this spec.
- Do not assume slash-command syntax is portable or supported by every agent.
- Do not treat a workflow definition as deterministic enforcement or grant it unrequested permissions.
- A workflow may refer to a skill for specialized expertise, but should not duplicate that skill's detailed process.
- The example `/grill me` is an exploration lead only; its exact purpose, trigger, and expected interaction must be decided before authoring it.

## Workflow selection and design

Before creating a workflow:

1. Identify the user problem and outcome. Prefer a workflow only when a repeatable, user-invocable sequence provides value beyond `AGENTS.md`, a scoped rule, a skill, or an available deterministic check.
2. Define its intended user, activation condition, required inputs, expected output, and a clear completion condition.
3. Keep the workflow focused. State the steps and decision points in order, and specify how it handles missing information, user choices, failure, and handoff.
4. Separate advice from agent authority. Require confirmation for material unresolved decisions or actions with destructive, external, or privacy consequences.
5. Link to available skills and project references only. Do not claim unavailable integrations, commands, or checks exist.
6. Define evaluation scenarios that demonstrate successful use, ambiguous input handling, a relevant non-activation case, and safe stopping behavior.

## Proposed canonical workflow format

The eventual source should be portable Markdown and include:

- **Name and intent** — a stable, concise identifier and the user outcome.
- **Activation** — when to invoke it, and examples of when not to.
- **Inputs and preconditions** — information or approval needed to begin.
- **Workflow** — ordered steps, questions, decision points, and any handoff to a skill.
- **Output and completion** — expected artifact or response and a way to confirm completion.
- **Safety and limits** — permissions, non-goals, escalation, and stop conditions.
- **Evaluation examples** — representative invocation and non-activation scenarios.

The canonical identifier should use lowercase kebab-case. Invocation names such as `/grill-me` are optional adapters and may vary by agent. The canonical storage path and metadata schema are not yet selected; choose them before authoring the first workflow.

## Relationship to skills and other tools

- Use a **scoped rule** for standing instructions that activate based on task context, not a user-invoked procedure.
- Use a **skill** for a specialized, progressive-disclosure capability with detailed task guidance.
- Use a **workflow tool** for a reusable, user-facing sequence with explicit invocation, inputs, and outputs.
- Use a **script, hook, or test** for objective checks that must run deterministically.
- Use an **MCP or CLI** when the task needs a local executable or external/stateful integration; these are deferred from this spec.

A workflow tool may compose a skill, but one canonical source must own each procedure to avoid duplicated or conflicting instructions.

## Planned creation phases

1. **Inventory use cases.** Collect user-requested workflows and group them by outcome; treat examples such as `/grill me` as unapproved until their behavior is specified.
2. **Define schema and location.** Choose the canonical folder, metadata, naming, and how optional agent adapters reference the source.
3. **Specify and author a small pilot.** Pick one high-value workflow, document its trigger and user interaction, then review it against the acceptance criteria.
4. **Evaluate and expand.** Test against positive, ambiguous, negative-trigger, and safety scenarios before adding further workflows.
5. **Add adapters only as requested.** Keep adapters thin and verify that they preserve the canonical workflow behavior.

## Acceptance criteria for this spec

- [ ] Workflow tools are clearly distinguished from skills, scoped rules, scripts/hooks, CLI, and MCPs.
- [ ] The portable source and optional agent-specific invocation adapters are separated.
- [ ] Required workflow structure, boundaries, and evaluation scenarios are specified.
- [ ] `/grill me` is identified as an example requiring further definition, not as an approved command.
- [ ] Canonical storage path and metadata schema are explicitly left for decision before implementation.
- [ ] CLI, MCP, and deterministic guardrail implementation is explicitly deferred.

## Open decisions for implementation

- Select the canonical directory and metadata schema for portable workflow definitions.
- Define the exact purpose, trigger, interaction style, and outputs of each proposed workflow, including `/grill me`.
- Select target agents and adapter format only when an adapter is requested.
