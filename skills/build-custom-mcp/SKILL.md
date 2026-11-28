---
name: build-custom-mcp
description: Guide creation of a small, safe, testable custom MCP server using the project's supported starter patterns. Use when asked to scaffold or implement a custom MCP server.
---

# Build a Custom MCP Server

Create the smallest server that satisfies the requested integration. Follow a repository starter if one exists; the skill does not imply a starter is available.

## Supported patterns

- TypeScript: `@modelcontextprotocol/sdk`, Zod, and Vitest.
- Python: FastMCP, Pydantic, and Pytest.

Confirm actual versions, starter files, and setup commands from the repository before relying on them. If a requested stack or starter is not present, state that and ask whether to proceed with a documented alternative.

## Workflow

1. Clarify the integration's purpose, users, data access, trust boundaries, and whether any operation needs to modify external state.
2. Inspect project conventions and choose one supported language pattern. Keep the tool surface focused; begin with one read-only example tool unless the requirements justify otherwise.
3. Define strict input and output schemas, useful tool descriptions, validation, and explicit error behavior. Do not expose broad capabilities or silently convert failures into success-shaped responses.
4. Use least privilege and safe defaults. Keep secrets out of generated files and logs; use placeholders and documented environment configuration.
5. Add a focused unit test and document setup, test, and MCP Inspector commands using commands verified against the actual starter/project.
6. Run available tests and inspections. Report unavailable tooling or unverified behavior accurately.

## Output

Provide the runnable scaffold or change, the tool/schema summary, environment variables as placeholders, and verified setup/test/inspection instructions. Do not claim the server is runnable or secure unless the relevant checks were performed.

Stop and clarify before implementing destructive or externally stateful tools, or when access scope and authorization requirements are unresolved.
