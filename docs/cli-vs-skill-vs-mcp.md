# Choosing Between a CLI, Skill, and MCP

Choose a tool based on what the task needs to do, not on which integration is newest or most visible. Prefer the least complex option that can meet the requirement safely and reliably.

## Decision matrix

| Choose | When the need is… | Typical strengths | Costs and limits |
| --- | --- | --- | --- |
| **CLI or local script** | A local, repeatable operation on files, repositories, or installed developer tools. | Direct access to local workflows; easy to compose with existing commands; deterministic behavior is possible. | Requires an installed executable and documented invocation; may need project-specific configuration. |
| **Skill** | Task-specific expertise or a repeatable procedure that benefits from instructions, reasoning, or interaction. | Progressive disclosure; can explain decisions and adapt to project context; portable Markdown can be reused across agents. | Guidance is not deterministic enforcement; it cannot by itself provide access to an external service or guarantee a check ran. |
| **MCP** | The agent needs a structured interface to an external service, stateful system, or integration not adequately served by local tools. | Exposes service capabilities as agent-usable tools with defined inputs and outputs. | Adds a server, dependency, permissions, credentials, and operational or supply-chain risk; tool calls may affect external state. |

## Quick decision sequence

1. **Is the requirement a check that must have a repeatable, objectively verifiable result?** Use a test, script, hook, or CI check. A skill may explain how to invoke it, but should not stand in for the check.
2. **Is the requirement mainly specialized instructions or a procedure?** Use a skill when the guidance is task-specific and worth loading only when relevant. Use a scoped rule for standing instructions that activate based on the task context.
3. **Can a local command or existing CLI safely complete the operation?** Prefer it over adding an MCP server.
4. **Does the agent need an external service, stateful integration, or custom project API?** Consider an MCP only when its structured interface provides a concrete benefit that a local CLI plus skill cannot.
5. **Does the operation change external state or handle sensitive data?** Review permissions, confirmation requirements, credential handling, and failure behavior before adoption.

## Examples from this project

- Use the proposed **`sdd init` CLI** once to bootstrap portable SDD instructions and templates into a project. Use the project's chosen coding agents and installed skills for ongoing SDD and software-development work. The CLI is planned, not available yet.
- Use an **SDD skill** to guide an agent through interviewing, writing a specification, planning tasks, or checking objectives against evidence.
- Use a **test, script, hook, or CI job** to enforce a measurable condition such as schema validity or an `AGENTS.md` line limit.
- Consider a **custom MCP** when a project needs a focused, structured connection to an external or stateful system and local commands are not an adequate fit.

These are distinct responsibilities and can be combined. For example, the bootstrap CLI can copy a skill into a project, after which an agent uses it while project tests or CI verify results. Do not treat the presence of instructions as proof that a check ran.

## Adoption checklist

Before introducing a tool:

- State the user problem and the expected outcome.
- Identify the simplest existing mechanism that could meet the need.
- Check whether a rule, skill, CLI, test, or MCP already covers it.
- For an MCP, document its source, access level, permissions, configuration, secret handling, and local alternative.
- For third-party skills, review the source, immutable version, license, compatibility, safety, and rubric score.
- Keep optional integrations opt-in. Do not install a tool merely because it appears in a catalog.

See the [design philosophy](philosophy.md), [evaluation rubric](evaluation-rubric.md), and [agent adapter guidance](agent-adapters.md) for related principles.
