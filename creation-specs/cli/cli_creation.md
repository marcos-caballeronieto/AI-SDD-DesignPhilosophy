# `sdd` CLI — Project Bootstrap Specification

## Status and authority

This is the single build specification for the Phase 4 `sdd` CLI. The CLI's purpose is to initialize a project with portable SDD instructions and resources so the project owner can then use their chosen AI coding agents. The CLI is a one-time bootstrapper, not an interface for doing day-to-day SDD or software development work.

This document narrows the CLI scope in [Repo_creation.md](../Repo_creation.md). The generated project is used through its installed instructions, skills, templates, and the user's chosen agents; the CLI is not required after initialization.

## 1. Product intent

The repository is the curated source for portable SDD instructions, skills, rules, templates, and optional starter resources. A new project currently has to locate, copy, and connect these resources manually. That creates inconsistent setup and can leave an agent without the instructions or templates needed to follow the intended SDD process.

The CLI solves only the project-startup problem:

1. The developer runs `sdd init` once in a project.
2. The CLI copies and configures the selected SDD instructions and resources.
3. The developer opens the project with a coding agent of their choice.
4. That agent reads the generated `AGENTS.md` and relevant skills, and performs specification, planning, implementation, and verification work.

The CLI does not interview the user about a feature, write feature specifications, plan implementation, edit application code, run project checks, or mediate agent use.

## 2. Goals and non-goals

### Goals

- Initialize an SDD-ready project in MVP or per-feature mode.
- Let the project owner choose Small, Standard, or Heavy SDD document structure.
- Install the portable always-on guidance, first-party core skills, scoped rules, and reusable templates needed by agents.
- Offer an explicit opt-in to install reviewed, pinned third-party skills or bundles during initialization.
- Produce a manifest documenting what was initially installed and where each resource came from.
- Work safely in an empty or existing project and preserve project-owned files.
- Leave a complete, usable project behind when the CLI is no longer installed or available.

### Non-goals

- Provide commands for ongoing project work, feature creation, resource management, synchronization, checks, catalog browsing, or MCP generation.
- Replace or invoke Copilot, Claude, Antigravity, or another coding agent.
- Execute project commands, hooks, scripts, MCPs, or downloaded content.
- Install third-party skills or bundles without a specific user opt-in.
- Install third-party MCPs or packages.
- Install agent applications or configure user-level agent settings.
- Generate agent-specific adapters whose formats are not documented and verified.
- Publish or automate releases as part of Phase 4.
- Change existing registry or manifest schemas.

## 3. Product boundary

### The only project command

```text
sdd init [--mode mvp|feature]
         [--tier small|standard|heavy]
         [--feature <slug>]
         [--name <project-name>]
         [--skill <id>]... [--bundle <id>]...
         [--fetch-third-party]
         [--dry-run]
         [--yes]
```

The executable may also provide root-level `--help` and `--version`. Phase 4 does not provide `feature new`, `add`, `sync`, `check`, `list`, or `mcp new`.

The CLI may validate its own inputs and generated outputs as part of `init`. These checks are internal safeguards for the bootstrap operation; they are not a target-project check command and never run project-defined commands.

### Handoff to coding agents

- `AGENTS.md` is the portable entry point and the canonical always-on project guidance.
- Skills and scoped rules are copied in portable Markdown formats and referenced from `AGENTS.md`.
- Templates are copied into the target project so an agent can use them to create SDD artifacts.
- The CLI does not start or control an agent, add agent extensions, or require an agent-specific runtime.
- The generated project remains useful if the CLI is removed.
- Agent-specific adapters are not generated in the initial CLI unless a separately documented and verified adapter is added to the source repository and explicitly selected in a later approved scope.

## 4. Confirmed design decisions

| Area | Decision |
| --- | --- |
| Runtime | Node.js 20 LTS minimum; TypeScript; npm; ESM. |
| Dependencies | Commander for argument parsing, `@inquirer/prompts` for interactive selection, Ajv with Draft 2020-12 support for validating the generated manifest, and Vitest for CLI tests. Pin exact direct dependency versions and commit the npm lockfile. |
| Default setup | MVP mode and Standard tier. Install the first-party universal core. Third-party skills and bundles are opt-in and omitted by default. |
| Feature mode | Initialize the feature workflow and create its first feature. Non-interactive use requires `--feature <slug>`. |
| Agent support | Generate portable `AGENTS.md`, `.agents/rules/`, and `.agents/skills/` resources. Do not configure or invoke an agent. |
| Network/processes | `sdd init` makes no network requests unless the user selects third-party skills/bundles and explicitly authorizes fetching them. It never starts subprocesses. |
| File ownership | Preview changes; never silently overwrite existing content. `--yes` does not bypass conflicts. |
| Continuing work | The user uses their selected coding agent and the generated SDD resources. The CLI is not part of that workflow. |

## 5. Package and resource layout

The package lives under `cli/` and exposes the `sdd` executable.

```text
cli/
├── package.json
├── package-lock.json
├── tsconfig.json
├── README.md
├── scripts/
│   └── copy-resources.mjs
├── src/
│   ├── index.ts
│   ├── commands/
│   │   └── init.ts
│   ├── core/
│   │   ├── resources.ts
│   │   ├── manifest.ts
│   │   ├── paths.ts
│   │   ├── file-operations.ts
│   │   └── diagnostics.ts
│   └── ui/
│       ├── prompts.ts
│       └── change-summary.ts
└── test/
    ├── unit/
    ├── integration/
    └── e2e/
```

The implementation may make small structural adjustments while retaining one `init` command, shared safe-file helpers, and testable behavior.

### Resources bundled into the package

The built package must contain the local resources needed to initialize a project without repository-relative paths:

- `templates/sdd/`
- `templates/rules/core/AGENTS.md.tmpl`
- `templates/mcp-starters/`
- `.agents/rules/`
- `skills/`
- `registry/skills.registry.json`
- `registry/packs.registry.json`
- `registry/schemas/skills-registry.schema.json`
- `registry/schemas/packs-registry.schema.json`
- `registry/schemas/sdd-manifest.schema.json`
- `docs/agent-adapters.md` for accurately describing the portable-only support

Do not copy the repository-only `.agents/skills/find-skills/` helper into a target project. The resource-copy script builds package assets from canonical sources; copied assets are generated build output, not a second hand-maintained source. Verify packaged resources with the build and `npm pack --dry-run`.

## 6. What `init` installs

### Always-on instructions

- Render `templates/rules/core/AGENTS.md.tmpl` as the target project's root `AGENTS.md`.
- Set the project name and links to resources actually installed.
- Keep the generated file strictly under 150 lines, including managed markers and pointers.
- Keep all generated guidance portable and stack-neutral.
- Do not emit links to resources that were not copied.
- Use only the template's managed markers for generated resource pointers. The rest of the file remains the canonical always-on instruction content.

### First-party core rules and skills

Install the five first-party scoped rules into `.agents/rules/`:

- `sdd-gates.md`
- `testing.md`
- `git-hygiene.md`
- `security.md`
- `rule-creator.md`

Install the seven first-party core skills into `.agents/skills/<skill-id>/SKILL.md`:

- `sdd-interview-and-spec`
- `sdd-plan-and-tasks`
- `sdd-verify-objectives`
- `code-review-and-audit`
- `systematic-debugging`
- `security-baseline`
- `build-custom-mcp`

These are the repository's portable first-party universal core. Do not install the adapted repository-only finder. Third-party skills are handled only by the explicit opt-in flow below.

### Optional third-party skills and bundles

- Interactive initialization offers an optional selection step for individual catalog skills, curated bundles, or no third-party content. The default is no third-party content.
- The list comes from the packaged skills and packs registries. Show each item's purpose, compatibility, license, publisher, immutable source commit, and included files before installation.
- The supported catalog choices are only entries in `skills.registry.json` marked `targetProjectSelectable: true` and bundles in `packs.registry.json`. The repository-only `find-skills` helper and uncatalogued “Other” candidates are not installable by this flow.
- Selecting a bundle installs exactly the pinned skills it lists. The CLI does not infer extra dependencies or claim that a compatibility note has been independently detected in the project.
- In interactive mode, installing selected third-party content requires a final confirmation after displaying the full selection and source details. Declining skips the optional content and continues with the first-party bootstrap.
- In non-interactive mode, use repeatable `--skill <id>` and `--bundle <id>` options together with `--fetch-third-party`. The latter is the explicit authorization for network access; `--yes` alone is never sufficient. `--fetch-third-party` without a selected skill/bundle is an error.
- Fetch only the exact GitHub repository commit and directory recorded in the catalog. Require a 40-character commit SHA. Do not follow branches, tags, redirects to other hosts, submodules, or symbolic links. Reject the operation if the repository or pin cannot be verified.
- Limit each selected skill or bundle to 200 regular files, 2 MiB per file, and 10 MiB total. Validate the complete file list before writing. Preserve supporting files, attribution, and license requirements; include an externally located declared license file inside the installed skill directory as `LICENSE`.
- Copy skills to `.agents/skills/<skill-id>/`. Record selected skill IDs and every installed file with the exact source pin in the manifest.
- No downloaded content is executed. Do not install packages or run scripts from the skill.
- If fetching, validation, or copying fails, do not leave a partial project. Roll back files created by the current initialization and report the failure.
- `--dry-run` never makes a network request. It displays selected IDs, pins, and destinations and explains that remote file contents/counts are not inspected during dry-run.
- Third-party skills skipped during init can still be added later manually or by a chosen agent, using a supplied catalog pin and following the documented [manual/agent-led procedure](../../registry/README.md#adding-an-optional-skill-after-project-bootstrap). There is no post-init CLI installer in this scope; registries and schemas are not copied into initialized projects, and the local `find-skills` helper is discovery-only.

### SDD templates

Copy the `templates/sdd/` tree into the target project so the selected agent can use the same canonical templates.

For `sdd/mvp/` and the initial feature folder independently:

- **Small:** `BRIEF.md`
- **Standard:** `01-SPEC.md`, `02-PLAN.md`, `03-TASKS.md`, and `VERIFICATION.md`
- **Heavy:** Standard files plus `04-RISKS-AND-SECURITY.md` and `ADRS/000-template.md`

Also create `sdd/FEATURES.md` from the feature inventory template. The initialized inventory has its header and field definitions but no fake/example feature row.

The CLI fills only known project/scope values. It leaves authoring placeholders such as `{{PROBLEM_AND_OUTCOME}}`, `{{OBSERVABLE_RESULT}}`, and `{{DOCUMENTED_COMMAND_OR_CHECK}}` intact for the user and chosen agent. It must not invent requirements or acceptance objectives.

### MCP starter templates

Copy the maintained TypeScript and Python MCP starters into the target project's `templates/mcp-starters/` directory. They are passive files for an agent or developer to use later; the CLI does not run them, install their dependencies, or generate MCP configuration. This keeps the `build-custom-mcp` skill useful after handoff without making MCP development part of the bootstrap command.

### Manifest

Create `<project-root>/sdd.manifest.json` using the existing schema at `registry/schemas/sdd-manifest.schema.json`, schema version 1. It records:

- Initialization `mode` and `tier`.
- No agent selection is recorded in this version; the output is portable and no adapter is configured.
- Installed first-party and explicitly selected third-party skill IDs, plus installed rule IDs.
- One `managedFiles` entry per copied/generated file, including its source, project-relative target, and allowed kind.

The manifest is an inventory/provenance record for the project and its agents. The CLI does not read it after `init`, and its continued presence does not imply a continuing CLI workflow. Do not add schema properties.

## 7. Initialization flow

1. Resolve the project root as the current working directory.
2. Parse flags and determine whether the process is interactive.
3. Collect the project name, mode, tier, and feature slug when needed. Use safe defaults only where specified.
4. Resolve local packaged resources, validate required templates/registries/schemas, and collect any optional skill/bundle selections.
5. If third-party resources are selected, display their full source/licensing details and obtain explicit authorization before connecting to a remote source.
6. Render a complete list of output paths and a schema-valid manifest in memory.
7. Validate all paths and check the destination for conflicts before writing any file.
8. Fetch only explicitly authorized pinned content, validate the complete file set, and stage all resources.
9. Display the complete plan. In interactive mode, require confirmation before applying it. `--yes` accepts this confirmation only when no conflicts exist and does not replace third-party authorization.
10. Apply files using safe staged writes. If a write fails, remove only files created by this invocation and report any incomplete rollback.
11. Report the created SDD structure and explicitly hand off to the user's chosen coding agent.

No phase of this flow calls an AI model, executes a project command, installs a package, starts a hook, or launches an agent. Network access is allowed only for explicitly selected and authorized third-party skills/bundles.

## 8. `sdd init` behavior

### Defaults and options

- Default mode: `mvp`.
- Default tier: `standard`.
- `--mode mvp|feature`: choose the initial SDD workflow.
- `--tier small|standard|heavy`: choose the initial document tier.
- `--feature <slug>`: set the first feature slug for feature mode; required in non-interactive feature mode.
- `--name <project-name>`: set the project name; otherwise derive it from the project-root directory name. Interactive mode may confirm the derived name.
- Interactive mode offers third-party skill/bundle selection; the default is none. For non-interactive selection, pass one or more `--skill <id>` or `--bundle <id>` values.
- `--fetch-third-party`: required in non-interactive mode when third-party selections are supplied; authorizes fetching only those selected registry pins. In interactive mode, a separate confirmation is required after source details are displayed.
- `--dry-run`: display the full output plan and write nothing.
- `--yes`: accept normal defaults and the final local-write confirmation only when no conflicts are present. It never selects third-party content, authorizes a fetch, or authorizes overwrite.
- Root and command `--help` and root `--version` are supported.

### MVP mode

Create:

- `AGENTS.md`
- `sdd/FEATURES.md`
- `sdd/mvp/` containing the selected tier's files
- `.agents/rules/` and `.agents/skills/` with the first-party core
- `templates/sdd/`
- `templates/mcp-starters/`
- Any explicitly selected third-party skills or bundle members
- `sdd.manifest.json`

### Feature mode

Create the same core resources, plus `sdd/features/<slug>/` using the selected tier and add the initial feature to `sdd/FEATURES.md`.

- Feature IDs start at `FEAT-01` and use the next unused sequential number.
- Initial classification is `planned`; status is `speccing`.
- The display name is derived from the slug (hyphens become spaces and words are title-cased); the user may provide `--name` for the overall project, not the feature display name.
- Reject invalid names, separators, dot segments, absolute paths, and duplicate feature paths before any write.

### Existing project behavior

- Do not overwrite or merge with pre-existing target files during initialization.
- If any planned output path already exists, report all conflicting paths and abort before writing anything.
- `--dry-run` reports conflicts and intended actions without writes.
- A second invocation with an already initialized project reports that it is initialized and makes no changes. It does not repair or update resources; the user and agent decide how to proceed.
- A malformed existing `sdd.manifest.json` is a conflict, not permission to replace it.

## 9. Agent handoff contract

After initialization, the CLI prints a concise handoff summary:

- The path to `AGENTS.md`.
- The selected SDD mode and tier.
- The installed skills and rules directories.
- The templates and MCP starter locations.
- A reminder to open/use the project with the coding agent of the user's choice.
- A reminder that Standard and Heavy plans require human approval before implementation, as stated in the generated instructions.

The CLI must not prescribe one agent for ongoing work or imply that it will keep the agent configuration synchronized. Agent compatibility is based on the portable resources and verified adapters actually present; the CLI must not claim universal discovery by every agent.

## 10. Safety and reliability requirements

- Resolve and validate every destination against the project root. Reject absolute paths, parent traversal, and existing symlink paths that escape the project.
- Use regular file copies, not symlinks; do not require administrator privileges or Windows Developer Mode.
- Validate all resources and all destination conflicts before the first write.
- Stage writes and keep a list of files created by the current invocation. On failure, roll back only those files; never remove a file that existed before `init`.
- Fetch third-party skill/bundle files only through the opt-in flow, from exact pinned sources in the packaged registries. Do not fetch MCPs or install packages.
- Do not execute shell commands, package managers, hooks, skills, templates, MCPs, or agent processes.
- Do not write credentials or secret values. Templates and configuration examples must use placeholders only.
- Cancellation, Ctrl+C, and validation failure must not leave partial output.
- Do not stage, commit, push, switch branches, or alter Git history.

## 11. Error and output contract

- Success returns exit code 0; usage errors, invalid resources, conflicts, and write failures return non-zero.
- Errors identify the affected option or path and provide a corrective action.
- Do not print stack traces by default.
- Dry-run output lists every target path and whether it would be created or blocked by a conflict.
- Successful output summarizes the generated tree and handoff information.
- Do not claim that a coding agent has read the instructions or that the project has passed any project-level checks.

## 12. Implementation sequence

1. Add the npm package, Node.js 20 engine floor, TypeScript ESM build, `sdd` bin, Commander argument parsing, prompt wrapper, Ajv validation, and resource-copy script.
2. Implement packaged resource resolution, template rendering of known fields, manifest generation, project-root path checks, conflict detection, dry-run, and staged writes.
3. Implement interactive and non-interactive `sdd init` for MVP and feature modes.
4. Implement package-level help/version, clear diagnostics, cancellation handling, and handoff summary.
5. Add unit and end-to-end tests, package-resource verification, and verified `cli/README.md`.
6. Run the required acceptance matrix on Windows with Node.js 20. Linux and macOS runs are optional portability checks and are not release blockers.

Do not add post-initialization commands as a convenience. Any future request for ongoing CLI management is a separate product decision and requires a new specification and approval.

## 13. Acceptance objectives

### OBJ-01 — One-time bootstrap boundary

- **Outcome:** The CLI initializes an agent-ready project and is not required for ongoing work.
- **Acceptance measure:** The public project command surface contains only `sdd init`, plus help/version. No agent invocation, feature workflow, add, sync, check, list, or MCP-generation command exists.
- **Evidence:** Automated help/command-tree assertions and an initialization test that checks generated resources remain usable as files without invoking the CLI again.

### OBJ-02 — Complete SDD initialization

- **Outcome:** MVP and feature modes create the selected tier's SDD docs, inventory, core skills, rules, templates, starters, and manifest.
- **Acceptance measure:** Expected paths and content are present; every manifest entry points to an existing path and the manifest validates against schema version 1.
- **Evidence:** Automated MVP and feature E2E cases for Small, Standard, and Heavy; assert expected paths, manifest targets, and schema validity.

### OBJ-03 — Agent-neutral handoff

- **Outcome:** A developer can hand the initialized project to a coding agent without running the CLI again.
- **Acceptance measure:** `AGENTS.md` links only to installed resources, remains under 150 lines, and the package does not require the CLI at runtime.
- **Evidence:** Automated generated-file assertions verify pointer targets exist and the line count is below 150; packaged-resource tests verify all required assets are included.

### OBJ-04 — Safe initialization

- **Outcome:** Initialization preserves existing project work and stays within the project root.
- **Acceptance measure:** Any conflict is detected before writes; path traversal and symlink escapes are rejected; dry-run and cancellation leave the filesystem unchanged.
- **Evidence:** Automated tests cover conflicting files and malformed manifests, traversal and symlink escapes, unchanged files after dry-run/cancellation, and rollback after an injected write failure. No symlink-creation privilege is required on Windows; where symlink creation is unavailable, test the path-validation helper and document that platform limitation.

### OBJ-05 — Correct SDD modes and tiers

- **Outcome:** MVP and first-feature initialization render the appropriate template set.
- **Acceptance measure:** Small, Standard, and Heavy layouts match this specification; authoring placeholders remain; feature IDs and inventory links are valid.
- **Evidence:** Automated parameterized E2E tests cover all six mode/tier combinations and assert document sets, retained authoring placeholders, feature ID, and inventory link.

### OBJ-06 — Explicit third-party opt-in

- **Outcome:** Optional third-party skills and bundles can be installed during initialization only by explicit selection and authorization.
- **Acceptance measure:** The default installs none; interactive selection requires a final confirmation and declining continues with first-party setup only; non-interactive selection requires `--fetch-third-party`; requests are restricted to immutable catalog pins and validated regular files; skipped items remain available through the documented manual/agent-led route.
- **Evidence:** Automated tests with mocked GitHub API responses prove no request by default or on decline, exact pinned requests after authorization, bundle composition, license/source reporting and license-file handling, file limits, rejection of redirects/unpinned or invalid content, rollback on failure, and accurate manifest entries. A live GitHub fetch is an optional manual smoke test, not a completion requirement.

### OBJ-07 — No agent or project execution

- **Outcome:** The initializer never performs project work or invokes an agent.
- **Acceptance measure:** Tests prove no project commands, package-manager calls, hooks, agent launches, MCP launches, or execution of downloaded content.
- **Evidence:** Automated subprocess spies confirm no child process is started on successful initialization and representative validation, conflict, fetch, and write-failure paths.

### OBJ-08 — Windows package support

- **Outcome:** The CLI package installs and initializes projects on the required Windows platform.
- **Acceptance measure:** Clean install, typecheck, unit tests, E2E tests, build, and resource packaging pass on Windows with Node.js 20. Linux and macOS checks may be run as optional portability checks but are not required for completion.
- **Evidence:** Windows/Node.js 20 results for `npm ci`, the required test commands, build, help/version, `npm pack --dry-run`, and packaged invocation from outside the repository. Linux/macOS runs and live network fetching are optional.

### OBJ-09 — Accurate handoff documentation

- **Outcome:** `cli/README.md` explains one-time setup and how to continue with the generated resources and a chosen agent.
- **Acceptance measure:** Documented init commands and output paths match behavior; README does not present the CLI as an agent workflow tool.
- **Evidence:** Execute documented commands and verify the README against CLI help and E2E results.

## 14. Verification commands and test scenarios

The package must expose:

```text
npm run build
npm run typecheck
npm test
npm run test:e2e
```

Run from `cli/`:

```powershell
npm ci
npm run typecheck
npm test
npm run test:e2e
npm run build
node .\dist\index.js --help
node .\dist\index.js --version
npm pack --dry-run
```

Required end-to-end scenarios:

1. MVP and feature modes at each of Small, Standard, and Heavy; assert the exact selected documents, inventory, and feature metadata.
2. Interactive prompt flow for missing values, non-interactive feature-mode missing-argument errors, help/version, and generated-resource handoff.
3. Conflicts, malformed manifest, repeat initialization, dry-run, cancellation, invalid names/slugs, traversal, symlink escape, and injected write failure/rollback.
4. Generated `AGENTS.md` line limit and installed-resource pointers, core resource set, retained template placeholders, and schema-valid manifest whose targets exist.
5. Third-party default-none and decline behavior, selected skill and bundle expansion, authorization requirements, exact pinned requests, licensing files, size limits, redirect/revision rejection, failure rollback, and manifest provenance using mocked HTTP responses.
6. Subprocess spies on successful and failing paths to prove the CLI does not run project commands, package managers, hooks, agents, MCPs, or downloaded content.
7. Windows path behavior without requiring symlink privileges.
8. Clean Node.js 20 install, typecheck, unit/E2E suites, build, help/version, `npm pack --dry-run`, and invocation from outside the repository directory.
9. Execute documented README commands and confirm examples and output paths match behavior.

Run the required suite on Windows using Node.js 20. Linux/macOS runs and live network fetching are optional portability/manual checks and do not block completion. The CLI is complete only when all nine objectives have the automated or documented Windows evidence above. Project-level SDD checks and agent work are deliberately outside the CLI's acceptance criteria.

## 15. Phase 4 completion evidence

All nine acceptance objectives are complete. Verification was performed on Windows with Node.js 20.20.2 and npm 10.8.2:

- `npm ci` completed from the lockfile.
- `npm run check` passed: typecheck, 9 unit/integration tests across 5 files, and 26 E2E tests.
- `npm run build` passed; the generated CLI returned the expected help and version output.
- `npm pack --dry-run` included 64 files, including the required executable and packaged resources.
- The packed tarball installed in a temporary directory and initialized a feature/Small project while invoked from outside the repository.
- README MVP/Small, feature/Heavy, and dry-run examples were executed in temporary folders; generated paths matched the documentation and dry-runs wrote nothing. The third-party example was exercised in dry-run mode; live fetching remains optional.
- Automated tests cover all six mode/tier combinations, conflict/traversal/symlink/rollback protections, mocked third-party authorization and pinned-source validation, and absence of subprocess execution on success and representative failure paths.

Linux/macOS and live GitHub fetch checks were not run because they are optional. `npm ci` reported three dependency audit findings (one moderate and two critical); they were not changed as part of this acceptance work.
