# AI-SDD-DesignPhilosophy

A starting point for AI-assisted, Spec-Driven Development (SDD). The project aims to provide a curated source of reusable agent instructions, skills, templates, deterministic checks, and Model Context Protocol (MCP) resources, so each project can adopt only the support it needs.

> **Project status:** The first-party core skills are available in [skills/](./skills/), the repository-local `find-skills` helper is installed in [.agents/skills/](./.agents/skills/), reviewed opt-in third-party choices and the `frontend-web` bundle are listed in [registry/](./registry/), and the SDD templates and core resources are available under [templates/](./templates/). Phase 4 acceptance is complete. The Phase 5 CI workflow includes registry, resource, CLI, MCP starter, and packaged bootstrap checks; its GitHub Actions run remains pending. Windows/Node.js 20 is the required verification platform; Linux/macOS checks are optional. The architecture and status are described in [Repo_creation.md](./creation-specs/Repo_creation.md).

## Design principles

- **Write the spec before the code.** Use explicit acceptance objectives and verification evidence to guide implementation.
- **Keep project context lean.** Put universal guidance in a short always-on instruction file and load specialized rules and skills only when relevant.
- **Use the simplest suitable layer.** Prefer local rules or scripts over an MCP integration when they can do the job.
- **Make important checks deterministic.** Use scripts and hooks for requirements such as tests, linting, type checks, and secret checks instead of relying only on agent instructions.
- **Preserve project ownership.** Scaffolding and updates should avoid overwriting existing files or project-specific customizations.
- **Treat integrations as supply-chain dependencies.** Pin external skill versions and use placeholders, not secrets, in generated configuration.

## Planned architecture

The project is organized around four layers:

1. **Always-on rules**: concise universal instructions, SDD workflow guidance, and pointers to relevant checks.
2. **Scoped rules and skills**: progressive-disclosure guidance for tasks or technologies that need it. The [core skills index](./skills/README.md) lists the available first-party skills.
3. **Deterministic guardrails**: scripts and hooks that enforce objective checks.
4. **MCP integrations**: a curated catalog and custom-server starters for cases that need external services or stateful integrations.

The `sdd init` CLI is a one-time project bootstrapper. It copies portable SDD instructions, skills, rules, and templates into a project so the developer can continue with their chosen coding agents. It also offers an explicit opt-in for reviewed, pinned third-party skills or bundles; none are included by default. The CLI is not intended for ongoing SDD work.

## Documentation

- [SDD design philosophy](./docs/philosophy.md) — principles, workflow, and four-layer architecture.
- [CLI vs. Skill vs. MCP](./docs/cli-vs-skill-vs-mcp.md) — decision matrix for choosing the least costly suitable tool.
- [Third-party skill evaluation rubric](./docs/evaluation-rubric.md) — review criteria, admission bar, and selection process.
- [Agent adapters](./docs/agent-adapters.md) — portable canonical guidance and optional agent-specific compatibility.

## Intended SDD workflow

The default workflow is:

**Spec -> Plan -> human approval -> Tasks -> Implement and self-verify -> Review**

The design proposes three levels of ceremony:

- **Small:** A concise `BRIEF.md` with scope and an acceptance checklist.
- **Standard:** Separate specification, plan, tasks, and verification documents.
- **Heavy:** The standard documents plus architecture decision records and risk/security planning.

Each specification should define measurable `OBJ-xx` acceptance objectives and state how each objective will be verified.

## Getting started

Build and run the one-time bootstrapper from [cli/](./cli/):

```powershell
cd cli
npm ci
npm run build
node .\dist\index.js init --yes
```

To review the available core skills and optional third-party choices, start with [skills/README.md](./skills/README.md) and [registry/README.md](./registry/README.md). CLI usage is documented in [cli/README.md](./cli/README.md).

## Roadmap

The design document outlines these implementation phases:

1. Foundation documentation and schemas.
2. SDD templates, rules, and core skills.
3. TypeScript and Python MCP starter projects.
4. The one-time `sdd init` project bootstrapper.
5. CI and validation of the bootstrap package and generated resources.

The architecture and detailed completion criteria are in [Repo_creation.md](./creation-specs/Repo_creation.md).
