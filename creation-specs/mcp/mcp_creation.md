# Custom MCP Builder and Phase 3 Specification

## Scope

This document specifies the repository's custom MCP builder and the Phase 3 TypeScript and Python starter templates.

Phase 3 creates runnable templates only. The one-time SDD bootstrap CLI copies these local starters into a project but does not create, install, configure, or launch an MCP. Developers and their chosen agents may use the starters later, following this specification and the `build-custom-mcp` skill. The CLI does not implement external-MCP catalog selection or installation.

External MCP recommendations are maintained separately in `recommended_mcp_list.md`.

## Repository requirements

The custom MCP builder must:

- Search for a suitable existing MCP before proposing or creating a custom server.
- Scaffold a clean, runnable TypeScript or Python MCP server.
- Start with one example read-only tool.
- Use strict input and output schemas.
- Provide explicit error handling.
- Include focused unit tests.
- Document setup, test, and MCP Inspector commands.
- Keep secrets out of generated files and logs.
- Use placeholders and documented environment configuration when an integration needs credentials.

The companion `skills/build-custom-mcp/SKILL.md` is the canonical guidance skill for custom MCP creation.

## Discovery before custom creation

Treat custom MCP creation as the fallback when an existing MCP or local tool does not adequately meet the need. A request to create an MCP still starts with discovery; do not assume that custom code is preferable.

### Discovery workflow

1. **Clarify the need.** Establish the capability, users, project stack, required data and actions, whether external state may change, authentication needs, supported environment, and any constraints.
2. **Check simpler mechanisms.** Determine whether a local CLI, existing project API/client, skill, or documentation workflow meets the requirement. Prefer it when it does.
3. **Search the repository registry first.** Inspect `registry/mcps.registry.json` for candidates by capability and category. A category match alone does not establish suitability. Read the candidate's registry entry and follow its canonical `source` before recommending it.
4. **Search externally if needed.** If the registry has no adequate match, search public MCP registries/directories and the web using the required capability and relevant stack/service terms. Treat directory listings, search rankings, popularity, and install counts only as discovery leads.
5. **Verify candidates at their primary sources.** Prefer provider documentation and canonical upstream repositories. Confirm that the candidate actually provides the needed tools and determine its compatibility, transport/runtime requirements, maintenance/release status, license, authentication model, permissions, and relevant risks. Do not rely on a listing or a search-result summary as evidence.
6. **Compare before recommending.** Explain which requirements each plausible option meets or misses; compare it with local alternatives and the custom-server option. State source links and known limitations. If the evidence is insufficient, say so rather than asserting suitability or safety.
7. **Choose the next action.** If an existing MCP fits, recommend it instead of creating a duplicate and let the user choose whether to use it. If no suitable MCP exists, explain the gap. Proceed with custom implementation only when the user requested creation or confirms that they want it after reviewing the discovery result.

### Discovery boundaries

- Discovery does not authorize installing, downloading, configuring, enabling, or executing a candidate.
- Ask for explicit approval before adding an external MCP to a project, changing the maintained registry, or installing/configuring a candidate.
- Do not run an unreviewed server or package as part of discovery. Inspect primary-source documentation and code without executing it.
- If a new external candidate is approved for the repository catalog, add it to `registry/mcps.registry.json` only after verifying the required registry fields and schema. Update `creation-specs/mcp/recommended_mcp_list.md` when maintaining the human-readable recommendation list.
- The registry's `source` is provenance, not a version pin or security guarantee. Confirm the exact supported/recommended server version or revision separately before any approved use.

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
- Minimum runtime: Python 3.10; additionally test on Python 3.14
- Default development and validation runtime: Python 3.14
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

- `OBJ-10`: The builder workflow checks simpler local mechanisms and `registry/mcps.registry.json` before external discovery or custom creation, and it does not install or execute candidates without approval.
- `OBJ-01`: Both starter directories exist at `templates/mcp-starters/typescript/` and `templates/mcp-starters/python/`.
- `OBJ-02`: The TypeScript starter installs, build/typechecks, and passes unit tests using Node.js 20 LTS on Windows.
- `OBJ-03`: The Python starter declares Python 3.10 as its minimum, configures static checks for Python 3.10 compatibility, and installs, passes unit tests, and performs any documented typecheck/build step on Python 3.14 on Windows. The 3.10 runtime remains unverified unless separately tested.
- `OBJ-04`: Both starters implement `get_server_info` with no inputs and deterministic read-only output.
- `OBJ-05`: Both starters start over stdio and complete an MCP protocol smoke check.
- `OBJ-06`: Both starter READMEs contain setup, test, and startup commands verified against the templates, and document the current MCP Inspector invocation and its runtime requirements. Stdio protocol behavior is verified by an MCP client smoke test.
- `OBJ-07`: `skills/build-custom-mcp/SKILL.md` accurately names both supported starters and requires only verified tooling.
- `OBJ-08`: Clean-room Windows installation and launch verification is repeated for both templates, using Node.js 20 and Python 3.14. Python 3.10 remains the declared minimum, but runtime verification on that version is tracked separately.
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
7. Test the Python starter on Python 3.14; retain Python 3.10 as the declared minimum and mypy compatibility target, and report that runtime behavior on 3.10 remains unverified until tested.

Exact commands must be selected and documented after the starter manifests and source layouts exist.

No command or result may be described as passing unless it was run and the result was captured.
