# External MCP Recommendations

## Scope

This document lists the external MCP recommendations considered for this repository. It is a human-readable research and adoption reference, not an install manifest.

Catalog inclusion or a recommendation in this document does not install or enable an MCP in a project. After project bootstrap, the project owner and their chosen agent must evaluate and explicitly approve any MCP setup; the `sdd` bootstrap CLI does not install or configure MCPs.

## Existing inventory check

The repository already has a machine-readable MCP catalog:

- `registry/mcps.registry.json` contains one source-linked, provider-operated entry for each initial category:
  Context7 for documentation/context, GitHub MCP Server for Git/issues/pull requests, Playwright MCP for browser/E2E, Supabase MCP for databases, Figma MCP for design, and Sentry MCP for observability.
- `registry/schemas/mcps-registry.schema.json` defines the MCP registry contract.
- `registry/examples/mcps.registry.example.json` provides a representative registry entry.
- `registry/README.md` documents opt-in selection and the CLI-before-MCP adoption rule.
- `creation-specs/Repo_creation.md` defines the catalog and custom MCP builder; the bootstrap CLI does not integrate or install MCPs.

Before this document was created, no separate external-MCP recommendation list existed. This file supplements the machine-readable catalog with a concise disposition and adoption guidance; `registry/mcps.registry.json` remains the source of truth for machine-readable catalog data.

## Recommendation policy

Recommend or add an external MCP only when all of the following are true:

- A local CLI, skill, script, or existing documentation workflow is insufficient.
- The MCP provides a concrete external or stateful integration benefit.
- The source is a canonical HTTPS project or documentation URL.
- The entry includes trust tier, access level, CLI alternative, and environment-variable names.
- The entry contains no secret values.
- The user explicitly selects the entry for a target project.

Prefer read-only access or the narrowest available permissions. Catalog inclusion is neither installation nor security certification.

## Recommended external MCP inventory

| Category | Recommended entry | Registry ID | Access level | CLI or local alternative | Disposition |
| --- | --- | --- | --- | --- | --- |
| Documentation/context | Context7 | `upstash.context7` | Read-only | Context7 CLI or local project documentation | Recommend for documentation lookup gaps; not a default installation. |
| Git/issues/pull requests | GitHub MCP Server | `github.mcp-server` | Read-write | GitHub CLI (`gh`) | Recommend when agent-native repository context is materially useful; use least-privilege permissions and read-only mode when no writes are needed. |
| Browser/E2E | Playwright MCP | `microsoft.playwright-mcp` | Read-write | Playwright CLI or Playwright tests | Recommend for stateful browser inspection and agent-driven browser work; isolate test environments. |
| Databases | Supabase MCP | `supabase.mcp-server` | Read-write | Supabase CLI | Recommend only for a Supabase project with narrowly scoped permissions; use read-only mode or a local CLI where sufficient. |
| Design | Figma MCP | `figma.mcp-server` | Read-write | Figma app or REST API | Recommend only when agent-native design context or canvas operations provide a concrete benefit. |
| Observability | Sentry MCP | `getsentry.mcp-server` | Read-write | Sentry CLI | Recommend for conversational debugging context; restrict organization and operation scopes. |

Keep these recommendations synchronized with `registry/mcps.registry.json`. Any update must preserve the registry schema and must not add plaintext credentials.

## Additional recommendation categories

New external MCP recommendations may be evaluated for custom project APIs or other named integration needs, but they must satisfy the policy above and the MCP registry schema.

Do not add an external MCP merely because it is popular or newly available. A third-party MCP-builder skill is reference material rather than a catalog entry unless it fills a named gap beyond the repository's first-party custom-MCP builder.

## Deferred review

The following may be evaluated later when a project has a concrete need:

- MCPs for source-control providers outside GitHub
- MCPs for relational or document databases outside Supabase
- MCPs for additional observability, design, browser, or documentation services
- MCPs for organization-specific APIs

Each candidate requires source review, trust/access assessment, CLI-alternative comparison, credential handling, license/maintenance review, and explicit user approval before catalog inclusion.
