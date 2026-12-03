# Optional Third-Party Skills

These are opt-in choices, separate from the seven first-party core skills. The machine-readable entries are in [skills.registry.json](./skills.registry.json) and [packs.registry.json](./packs.registry.json). Token estimates are rough byte-size/4 estimates for `SKILL.md` only; referenced resources may add context. `installByDefault: false` applies to target-project selections. The repository has one documented exception: an adapted Vercel `find-skills` helper is already installed locally at [`.agents/skills/find-skills/SKILL.md`](../.agents/skills/find-skills/SKILL.md).

The [schemas](./schemas/) define the skills and packs registries, the future MCP registry, and the target-project SDD manifest. Representative MCP-registry and manifest fixtures are in [examples/](./examples/); the production MCP catalog and CLI-generated manifests remain future deliverables.

## Choose an option

1. **UI/UX design** — select `anthropic.frontend-design` for a new interface or a visual redesign.
2. **React/Next.js performance** — select `vercel.react-best-practices` only for a React or Next.js project.
3. **AI-enabled CI security** — select `trailofbits.agentic-actions-auditor` only when auditing GitHub Actions workflows that run AI coding agents. Its CC BY-SA 4.0 terms must be preserved when copying or adapting it.
4. **Frontend web bundle** — select `frontend-web` for a React/Next.js project to include the UI/UX and React/Next.js entries together.
5. **Other** — describe the capability or project-specific need. The agent uses the installed [find-skills helper](../.agents/skills/find-skills/SKILL.md) to discover and assess candidates, then tailors a proposal to the request.

## “Other” discovery and adaptation

The installed helper is an adapted copy of the pinned [Vercel `find-skills` source](https://github.com/vercel-labs/skills/tree/e7fd0e9e52f029fe87729d8185cb8caf7049f678/skills/find-skills). Its upstream version scored 19/25 with Safety 3/5, below the standard admission bar. It is included by explicit exception for this repository only; the local adaptation removes installation steps and is not selectable for target projects.

The agent must:

1. Clarify the task, project stack, and desired outcome. Search for candidates using the finder or public discovery sources, but treat listings, popularity, and install counts as leads—not quality or safety evidence.
2. Inspect each candidate's primary source and exact files at an immutable commit. Check format, maintenance, license, compatibility, instructions, scripts, and supporting resources; then apply the same 20/25 total and 4/5 minimum safety bar.
3. Present the candidate name, purpose, source and commit, license, relevant files, score, compatibility, risks, and whether adaptation is proposed.
4. Wait for the user's explicit choice before adding, copying, modifying, or installing a candidate. If adapting, preserve required attribution and license terms, document what changed, and keep the result project-scoped.
5. If no candidate passes, explain that and offer to author a project-specific skill instead.

Do not run `npx skills add`, `npx skills update`, `npx skills init`, or commands that skip confirmation such as `-g -y` as part of discovery. If search would download or execute an uninstalled package, ask first or use public search instead. A bundle selection is explicit consent to its listed, pinned entries only; it does not authorize extra dependencies or other skills.
