# Optional Third-Party Skills

These are opt-in choices, separate from the seven first-party core skills. The machine-readable entries are in [skills.registry.json](./skills.registry.json) and [packs.registry.json](./packs.registry.json). Token estimates are rough byte-size/4 estimates for `SKILL.md` only; referenced resources may add context. `installByDefault: false` applies to target-project selections. The repository has one documented exception: an adapted Vercel `find-skills` helper is already installed locally at [`.agents/skills/find-skills/SKILL.md`](../.agents/skills/find-skills/SKILL.md).

The [schemas](./schemas/) define the skills, packs, and MCP registries and the target-project SDD manifest. Representative MCP-registry and manifest fixtures are in [examples/](./examples/); the production MCP catalog is in [mcps.registry.json](./mcps.registry.json). CLI-generated manifests and the custom MCP builder remain future deliverables.

## Choose an option

1. **UI/UX design** — select `anthropic.frontend-design` for a new interface or a visual redesign.
2. **React/Next.js performance** — select `vercel.react-best-practices` only for a React or Next.js project.
3. **AI-enabled CI security** — select `trailofbits.agentic-actions-auditor` only when auditing GitHub Actions workflows that run AI coding agents. Its CC BY-SA 4.0 terms must be preserved when copying or adapting it.
4. **Frontend web bundle** — select `frontend-web` for a React/Next.js project to include the UI/UX and React/Next.js entries together.
5. **Other** — describe the capability or project-specific need. The agent uses the installed [find-skills helper](../.agents/skills/find-skills/SKILL.md) to discover and assess candidates, then tailors a proposal to the request.

## Opt-in MCP catalog

The [MCP registry](./mcps.registry.json) currently lists one provider-operated option for each of the six specified categories. Catalog inclusion is not an installation or security certification; select an MCP only when its agent-facing capability is justified over a local CLI, skill, or documentation workflow. Each `source` links to the provider's canonical documentation or project, not to an immutable server version.

`accessLevel` reflects the entry's broad capability: read-write servers may mutate external state even when a read-only mode or narrower permissions are available. Review provider permissions before use, scope access to the intended project or organization, use read-only modes when practical, and isolate browser testing. `envVars` contains variable names only; an empty list means the catalog entry does not require environment variables, though authentication may still be handled through OAuth or a stored login. Never put credential values in this catalog.

### Search before adding or creating

When a project needs an MCP, search this registry first by capability; the category labels alone do not guarantee a match. If no entry adequately fits, search public MCP registries/directories and verify candidates against provider documentation or canonical upstream sources. Compare them with local CLI, API/client, skill, and documentation alternatives before recommending an MCP or creating a custom server. Search results and directory listings are leads, not verification.

Discovery does not authorize installation or configuration. Get the user's explicit approval before adding an external MCP to a project, changing this registry, or installing/configuring a candidate. For the custom-server discovery and creation workflow, see [the MCP creation specification](../creation-specs/mcp/mcp_creation.md) and [the build-custom-mcp skill](../skills/build-custom-mcp/SKILL.md).

## “Other” discovery and adaptation

The installed helper is an adapted copy of the pinned [Vercel `find-skills` source](https://github.com/vercel-labs/skills/tree/e7fd0e9e52f029fe87729d8185cb8caf7049f678/skills/find-skills). Its upstream version scored 19/25 with Safety 3/5, below the standard admission bar. It is included by explicit exception for this repository only; the local adaptation removes installation steps and is not selectable for target projects.

The agent must:

1. Clarify the task, project stack, and desired outcome. Search for candidates using the finder or public discovery sources, but treat listings, popularity, and install counts as leads—not quality or safety evidence.
2. Inspect each candidate's primary source and exact files at an immutable commit. Check format, maintenance, license, compatibility, instructions, scripts, and supporting resources; then apply the same 20/25 total and 4/5 minimum safety bar.
3. Present the candidate name, purpose, source and commit, license, relevant files, score, compatibility, risks, and whether adaptation is proposed.
4. Wait for the user's explicit choice before adding, copying, modifying, or installing a candidate. If adapting, preserve required attribution and license terms, document what changed, and keep the result project-scoped.
5. If no candidate passes, explain that and offer to author a project-specific skill instead.

Do not run `npx skills add`, `npx skills update`, `npx skills init`, or commands that skip confirmation such as `-g -y` as part of discovery. If search would download or execute an uninstalled package, ask first or use public search instead. A bundle selection is explicit consent to its listed, pinned entries only; it does not authorize extra dependencies or other skills.
