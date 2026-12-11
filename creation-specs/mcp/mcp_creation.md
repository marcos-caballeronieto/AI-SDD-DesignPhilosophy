# Custom MCP Builder and Phase 3 Specification

## Scope

This document specifies the repository's custom MCP builder and the Phase 3 TypeScript and Python starter templates.

Phase 3 creates runnable templates only. It does not implement the later `sdd mcp new` CLI command, external-MCP catalog behavior, or MCP installation flow.

External MCP recommendations are maintained separately in `recommended_mcp_list.md`.

## Repository requirements

The custom MCP builder must:

- Scaffold a clean, runnable TypeScript or Python MCP server.
- Start with one example read-only tool.
- Use strict input and output schemas.
- Provide explicit error handling.
- Include focused unit tests.
- Document setup, test, and MCP Inspector commands.
- Keep secrets out of generated files and logs.
- Use placeholders and documented environment configuration when an integration needs credentials.

The companion `skills/build-custom-mcp/SKILL.md` is the canonical guidance skill for custom MCP creation.

## Accepted Phase 3 decisions

### TypeScript starter

- Package manager: npm
- Minimum runtime: Node.js 20 LTS
- MCP SDK: `@modelcontextprotocol/sdk`
- Schema library: Zod
- Unit test framework: Vitest
- Dependency strategy: exact versions in the manifest and lockfile
- Transport: stdio

The TypeScript starter must install on Windows, build/typecheck cleanly, pass unit tests, and start successfully as an MCP stdio server.

### Python starter

- Environment and package tooling: `pyproject.toml` plus `venv` and `pip`
- Minimum runtime: Python 3.10
- MCP framework: FastMCP
- Schema library: Pydantic
- Unit test framework: Pytest
- Dependency strategy: exact versions in `pyproject.toml` and, where generated, a lockfile
- Transport: stdio

The Python starter must install on Windows, pass unit tests, perform any documented typecheck/build step, and start successfully as an MCP stdio server.

### Shared example tool

Both starters must implement the same read-only example tool:

- Name: `get_server_info`
- Inputs: none
- Output: server name, version, and protocol summary
- Behavior: deterministic and read-only
- Error behavior: explicit and testable

Neither starter may perform external-state, network, filesystem-write, credential, or privileged operations by default.

### Documentation policy

The default Phase 3 starter includes a README with verified setup, run, test, and MCP Inspector instructions.

The following are opt-in extras and are not required in the initial starter:

- `.env.example`
- MCP Inspector launch configuration
- Dedicated smoke-check script
- Extra license metadata

No secrets or credential values belong in starter source or default configuration.

## Required TypeScript starter structure

The starter under `templates/mcp-starters/typescript/` must include:

- A Node package manifest
- A TypeScript configuration
- A lockfile produced with npm
- MCP server entrypoint
- Strict Zod input/output schemas
- The read-only `get_server_info` tool
- Explicit MCP error handling
- Focused unit tests
- README setup and verification commands

The source layout is an implementation choice, but the scaffold must remain small and self-contained.

## Required Python starter structure

The starter under `templates/mcp-starters/python/` must include:

- A `pyproject.toml`
- FastMCP server entrypoint
- Pydantic input/output schemas
- The read-only `get_server_info` tool
- Explicit MCP error handling
- Focused Pytest unit tests
- README setup and verification commands

The source layout is an implementation choice, but the scaffold must remain small and self-contained.

## Skill alignment

The existing `skills/build-custom-mcp/SKILL.md` must continue to require:

- Clarification of purpose, users, access, and trust boundaries.
- Least-privilege, read-only example behavior by default.
- Strict input and output schemas.
- Explicit error handling.
- Secrets kept out of source, logs, and generated configuration.
- Verified setup, test, and MCP Inspector instructions.
- A stop for unresolved authorization or destructive behavior.

The skill must not claim that a starter exists or is runnable until the corresponding template is implemented and verified.

## Acceptance objectives

Phase 3 is complete only when all of the following evidence exists:

- `OBJ-01`: Both starter directories exist at `templates/mcp-starters/typescript/` and `templates/mcp-starters/python/`.
- `OBJ-02`: The TypeScript starter installs, build/typechecks, and passes unit tests using Node.js 20 LTS on Windows.
- `OBJ-03`: The Python starter installs, passes unit tests, and performs any documented typecheck/build step using Python 3.10 on Windows.
- `OBJ-04`: Both starters implement `get_server_info` with no inputs and deterministic read-only output.
- `OBJ-05`: Both starters start over stdio and complete an MCP protocol smoke check.
- `OBJ-06`: Both starter READMEs contain setup, test, startup, and MCP Inspector commands that were actually used and verified.
- `OBJ-07`: `skills/build-custom-mcp/SKILL.md` accurately names both supported starters and requires only verified tooling.
- `OBJ-08`: Clean-room Windows installation and launch verification is repeated for both templates.
- `OBJ-09`: Neither starter contains plaintext secrets or requires a credential for its default behavior.

Passing unit tests alone is not sufficient evidence that a server starts or responds over MCP.

## Verification scope

The full Windows verification pass must cover:

1. Clean-room dependency installation.
2. Build or typecheck.
3. Focused unit tests.
4. Server startup over stdio.
5. MCP Inspector or equivalent protocol smoke check.
6. Repeated Windows launch verification for both templates.

Exact commands must be selected and documented after the starter manifests and source layouts exist.

No command or result may be described as passing unless it was run and the result was captured.
