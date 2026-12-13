---
name: build-custom-mcp
description: Discover and evaluate suitable existing MCPs before creating a small, safe, testable custom server using the project's supported starter patterns. Use when asked to find, evaluate, scaffold, or implement an MCP integration.
---

# Build a Custom MCP Server

Create the smallest server that satisfies the requested integration. Follow a repository starter if one exists; the skill does not imply a starter is available.

## Supported patterns

- TypeScript: `@modelcontextprotocol/sdk`, Zod, and Vitest.
- Python: FastMCP, Pydantic, and Pytest.

Confirm actual versions, starter files, and setup commands from the repository before relying on them. If a requested stack or starter is not present, state that and ask whether to proceed with a documented alternative.

## Workflow

1. Clarify the integration's purpose, users, data access, trust boundaries, and whether any operation needs to modify external state.
2. Check whether a local CLI, project API/client, skill, or documentation workflow already meets the need. Prefer a suitable local mechanism over adding an MCP.
3. Search `registry/mcps.registry.json` for existing candidates by capability and category. Inspect each plausible entry's canonical source; do not treat a category match as proof that it fits.
4. If the registry has no adequate match, search public MCP registries/directories and the web. Use directories and search results only to find candidates, then verify capability, compatibility, maintenance, license, transport/runtime, authentication, permissions, and risks against provider documentation or the canonical upstream repository. Do not install, download, configure, enable, or execute candidates during discovery.
5. Present plausible existing options, their source links, fit and gaps, access/credential requirements, risks, and local alternatives. If an existing MCP meets the need, recommend it instead of creating a duplicate. If none does, state what is missing; proceed with custom creation only if the user requested creation or confirms after seeing the search result.
6. Ask for explicit approval before adding an external MCP to a project, changing the maintained registry, or installing/configuring a candidate. Registry source URLs establish provenance, not version pins or security guarantees.
7. After discovery, inspect project conventions and choose one supported language pattern. Keep the tool surface focused; begin with one read-only example tool unless the requirements justify otherwise.
8. Define strict input and output schemas, useful tool descriptions, validation, and explicit error behavior. Do not expose broad capabilities or silently convert failures into success-shaped responses.
9. Use least privilege and safe defaults. Keep secrets out of generated files and logs; use placeholders and documented environment configuration.
10. Add a focused unit test and document setup, test, and MCP Inspector commands using commands verified against the actual starter/project.
11. Run available tests and inspections. Report unavailable tooling or unverified behavior accurately.

## Output

Provide the runnable scaffold or change, the tool/schema summary, environment variables as placeholders, and verified setup/test/inspection instructions. Do not claim the server is runnable or secure unless the relevant checks were performed.

Stop and clarify before implementing destructive or externally stateful tools, or when access scope and authorization requirements are unresolved.
