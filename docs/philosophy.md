# SDD Design Philosophy

This project treats specifications, reusable agent guidance, and deterministic checks as complementary parts of AI-assisted software development. The aim is to make the intended behavior explicit, keep agent context focused, and verify important outcomes with evidence.

## Core principles

### Specify outcomes before implementation

For non-trivial work, agree on the problem, scope, constraints, and measurable acceptance objectives before implementation. Plans should identify the approach, affected files or components, and how the objectives will be verified. Small, clear, isolated work can use a brief and acceptance checklist instead of a full document set.

### Use the least costly effective layer

Place guidance and tooling in the lowest-overhead layer that can satisfy the need:

1. **Always-on instructions** contain only universal project guidance and pointers.
2. **Scoped rules and skills** provide relevant, progressive-disclosure instructions.
3. **Deterministic guardrails** run checks that must produce repeatable results.
4. **MCP integrations** connect agents to external or stateful services when local tools are insufficient.

Keep detailed procedures out of always-on context. Prefer a local script or CLI over an MCP when it can perform the task without an external or stateful integration.

### Preserve project ownership

Agent guidance supports the project; it does not replace project documentation, established conventions, or human decisions. Changes should be scoped, existing customizations preserved, and material unresolved choices brought to the project owner.

### Verify claims with evidence

Pair each acceptance objective with a relevant test, command result, or manual check. Run the smallest useful checks available and report what passed, failed, or could not be run. Instructions and skills guide behavior; they do not enforce outcomes by themselves.

### Treat integrations as dependencies

External skills and integrations need review for source, version, license, compatibility, and safety. Pin external skill sources, require explicit selection before installation, and use placeholders rather than secrets in examples or generated configuration.

## SDD workflow

The default workflow is:

**Spec -> Plan -> Human approval -> Tasks -> Implement and self-verify -> Review**

Use the tier that fits the work:

- **Small:** A concise `BRIEF.md` with scope and an acceptance checklist.
- **Standard:** Separate specification, plan, tasks, and verification artifacts. Pause for approval of the plan before implementation.
- **Heavy:** Standard artifacts plus architecture decisions and risk/security planning where warranted; pause at the approval gates.

MVP work and individual feature work are separate scopes. The project feature catalog tracks MVP, planned, and possible features, while each feature can have its own spec and selected document tier. See the [repository blueprint](../creation-specs/Repo_creation.md) for the proposed directory structure and detailed workflow.

## How to apply the philosophy

When deciding how to support a task, first identify the user outcome and the evidence that would demonstrate it. Then choose the simplest suitable guidance or tool, ask about material uncertainty, and avoid presenting proposed or unavailable tooling as if it were implemented. The [tool-layer decision matrix](cli-vs-skill-vs-mcp.md) and [evaluation rubric](evaluation-rubric.md) expand on these decisions.

## Project status

This document describes design principles, not a claim that the full planned toolchain is available. Check the [project README](../README.md) and [roadmap](../creation-specs/Repo_creation.md) for current implementation status.
