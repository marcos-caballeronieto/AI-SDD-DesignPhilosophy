# Skills Creation Spec

## Status and source

This document defines requirements for the seven first-party core skills and the curated third-party catalog. The authored skills are indexed in [skills/README.md](../../skills/README.md).

The source architecture is in [Repo_creation.md](../Repo_creation.md). The official third-party catalog and bundle are in [registry/](../../registry/); categorized research and deferred candidates are in [skill-list.md](../skill-list.md). Scoped-rule requirements are in [rules_spec.md](./rules_spec.md).

## Purpose

Create a small, portable collection of progressive-disclosure `SKILL.md` resources that measurably help agents perform recurring SDD, engineering-quality, and MCP-authoring work. Load a skill only when its trigger matches the task; keep general invariants in `AGENTS.md` and scoped rules.

## Scope and boundaries

- The first-party v1 core contains exactly seven skills:
  1. `sdd-interview-and-spec`
  2. `sdd-plan-and-tasks`
  3. `sdd-verify-objectives`
  4. `code-review-and-audit`
  5. `systematic-debugging`
  6. `security-baseline`
  7. `build-custom-mcp`
- Canonical skill content uses the portable `SKILL.md` format. Agent-specific adapters are optional and created only when requested.
- First-party sources in this repository live under `skills/<skill-id>/SKILL.md`; when copied into a target project, they belong under `.agents/skills/<skill-id>/SKILL.md`.
- Skills contain task-specific procedures and expertise; they do not replace universal rules or deterministic enforcement.
- First-party core handling remains governed by the existing `universal-core` design; this change does not alter its default behavior.
- Optional third-party skills and bundles are listed in `registry/skills.registry.json` and `registry/packs.registry.json`, with their contracts in `registry/schemas/`. Catalog inclusion does not install or enable a skill.
- No third-party skill or third-party bundle is installed into a target project by default. Installation requires explicit user selection of individual catalog entries or an opt-in bundle. The only repository-local exception is the guarded finder described below.
- Optional bundles contain third-party catalog entries only; first-party core skills remain separate. The current `frontend-web` bundle is limited to React/Next.js projects.
- The menu's final “Other” option uses a skill finder for discovery only. Candidates must be source-reviewed, pinned, meet the same admission bar, and be explicitly approved before they are added, adapted, or installed. The Vercel finder is included in this repository under a documented, user-approved exception; it is not selectable for target projects.
- Do not fetch, install, or execute external skill content while documenting catalog policies. Any future selection must follow the review and approval process below.

## Shared authoring requirements

Each first-party skill must:

- Have a narrow, accurate name and description that explains the task trigger and avoids false activation.
- State its purpose, activation conditions, prerequisites or inputs, ordered workflow, expected outputs, verification approach, and escalation or stopping conditions.
- Give concrete, task-specific guidance without repeating `AGENTS.md`, scoped rules, or adjacent skills.
- Prefer evidence and project-specific conventions over assumptions; do not invent commands, capabilities, or installed resources.
- Make safety constraints and any human approval points explicit. Never imply that prose by itself enforces a check.
- Stay concise and progressive-disclosure friendly; include additional references only when they materially help the task.
- Be portable Markdown and avoid requiring an agent-specific command or integration in its canonical form.

## First-party skill briefs

### `sdd-interview-and-spec`

**Purpose:** Elicit requirements and produce a scoped SDD brief or specification for either an MVP or an individual feature.

**Required capabilities:**

- Support both project MVP + feature-inventory mode and per-feature mode.
- In MVP mode, scope the initial MVP separately and create or maintain `sdd/FEATURES.md` with feature IDs, classification, status, dependencies, target tier, and folder links.
- In feature mode, work in `sdd/features/<feature-slug>/` and update the feature catalog.
- Select Small, Standard, or Heavy document tier independently for the MVP or each feature.
- Ask focused questions when material decisions are unresolved; distinguish confirmed requirements from assumptions.

**Expected outputs:** A Small `BRIEF.md`, or the appropriate tier's specification artifacts, plus any required `FEATURES.md` update.

### `sdd-plan-and-tasks`

**Purpose:** Turn an agreed brief or specification into an actionable implementation plan, task breakdown, and verification approach.

**Required capabilities:**

- Support the MVP and per-feature modes and their separate folders.
- Match the selected tier: Small stays in the brief; Standard defines architecture, file map, verification commands, approval checkpoint, tasks, and verification; Heavy adds ADRs and risk/security artifacts as needed.
- Identify dependencies, ordered work, and objective-to-evidence mapping.
- Present the Standard/Heavy plan for human approval before implementation; do not treat silence or plan generation as approval.

**Expected outputs:** `02-PLAN.md`, `03-TASKS.md`, verification details, and any Heavy-tier artifacts, in the relevant scope.

### `sdd-verify-objectives`

**Purpose:** Verify each specified acceptance objective against explicit evidence.

**Required capabilities:**

- Locate the applicable MVP or feature specification and enumerate its `OBJ-xx` objectives, or the Small-tier acceptance checklist.
- Map each objective to its stated test, command output, or manual proof.
- Run only relevant, available checks; report objective-by-objective as verified, failed, or not verified, with evidence.
- Never infer success from implementation claims or mark an objective complete when its proof is absent.

**Expected outputs:** A verification record linked to the applicable spec and the evidence observed.

### `code-review-and-audit`

**Purpose:** Review a change or code area for correctness, regressions, maintainability concerns, and relevant security issues.

**Required capabilities:**

- Establish review scope and relevant requirements before evaluating changes.
- Prioritize actionable findings by severity and support each finding with concrete evidence and a location.
- Distinguish confirmed defects from questions or risks; report when no findings were identified without claiming exhaustive assurance.
- Do not modify code as part of a review unless the user separately requests fixes.

**Expected outputs:** Ordered findings, or a concise no-findings result with review scope and limitations.

### `systematic-debugging`

**Purpose:** Diagnose and resolve failures using observable evidence rather than speculative patches.

**Required capabilities:**

- Reproduce or characterize the failure, inspect relevant context, and gather diagnostic evidence.
- Form and test hypotheses, identify the root cause, then make the smallest in-scope correction.
- Add or update a regression test when practical and run the narrowest relevant verification.
- Report the cause, evidence, fix, and any unresolved limitations.

**Expected outputs:** A root-cause explanation, focused fix when requested, regression protection where practical, and verification evidence.

### `security-baseline`

**Purpose:** Apply a concise security baseline to security-relevant changes and identify when deeper analysis is warranted.

**Required capabilities:**

- Identify relevant assets, trust boundaries, inputs, access controls, sensitive-data flows, and dependency/configuration risks.
- Recommend safe, least-privilege handling and protect secrets from source, logs, examples, and generated configuration.
- Tie findings to evidence; distinguish concerns from confirmed vulnerabilities and disclose analysis limitations.
- Escalate substantial threat-modeling or rollback needs to Heavy-tier artifacts or a separately requested security review.

**Expected outputs:** Relevant security findings, mitigations or questions, and explicit limits; never a guarantee of security.

### `build-custom-mcp`

**Purpose:** Guide creation of a small, safe, testable custom MCP server using the project's supported starter patterns.

**Required capabilities:**

- Support TypeScript with `@modelcontextprotocol/sdk`, Zod, and Vitest, and Python with FastMCP, Pydantic, and Pytest.
- Guide a focused server with one example read-only tool, strict input/output schemas, error handling, a unit test, and an MCP Inspector command.
- Prefer safe defaults, clear tool descriptions, narrow capabilities, and explicit failure behavior.
- Keep secrets out of generated files and use placeholders plus documented environment configuration.
- Verify generated code using the starter's documented setup and tests; do not claim a starter is available until it exists.

**Expected outputs:** A runnable server scaffold and test/inspection instructions consistent with the selected language starter.

## Third-party skill catalog and optional bundles

The catalog is a selection surface, not an installation manifest. It may list reviewed third-party skills and opt-in bundles, but catalog visibility alone must never download, install, or enable them.

- Support selection of a single third-party catalog skill or an explicitly selected bundle.
- Keep third-party entries separate from the first-party `universal-core`; do not add third-party skills to the core baseline.
- Before applying a selection, show the selected skill IDs, pinned sources/versions, and bundle contents. A bundle selection is an explicit opt-in to its listed skills; do not silently add unlisted dependencies.
- Define bundles as curated sets of third-party catalog IDs. Record the bundle's purpose, included IDs and pinned refs, compatibility notes, and selection rationale in the pack registry.
- The current `frontend-web` bundle combines `anthropic.frontend-design` and `vercel.react-best-practices` and is valid only for React/Next.js projects. The AI-enabled CI security skill is a separate individual choice.
- Do not install any bundle by default. A bundle selection opts in only to its listed, pinned entries and does not authorize unlisted dependencies.
- The final menu choice is “Other”: use the finder to discover, not to install. Treat its output as leads, independently review candidates, present the exact proposal, and wait for explicit user approval before adding, adapting, or installing.

## Third-party skill discovery and evaluation

The initial source-verified search is recorded in [skill-list.md](../skill-list.md). Continue to refresh candidates and source pins before any catalog change across these categories:

- SDD planning and interviewing
- Testing, review, and debugging
- Security
- Agent workflow and productivity
- Context and token efficiency
- UI/UX and design
- Integrations and MCP

Use [skill-list.md](../skill-list.md) for unvetted search leads, the source-reviewed comparison, and candidate dispositions. Verify each candidate's actual source, author/project, supported format, maintenance state, immutable version, license/usage terms, and safety again before considering it for the catalog. Do not select solely by name.

### Admission rubric

Score each candidate from 1 to 5 on:

1. **Signal-to-token efficiency** — useful guidance for its context cost.
2. **Trigger clarity** — narrow activation with few false positives.
3. **Measurable lift** — prevents concrete failure modes or improves outcomes.
4. **Maintenance and portability** — maintained source, standard `SKILL.md`, and a pin-able version.
5. **Safety** — reviewed for prompt injection, risky instructions, and unsafe commands.

Record source trust, trigger scope, estimated token footprint, pinned commit/tag, rubric scores, and the decision rationale. The adopted admission bar is at least 20/25 overall and at least 4/5 for safety, with no unresolved critical safety or licensing concern. Add or install a third-party skill only after explicit selection and only from a pinned, reviewed source; never depend on floating `main`.

The initial comparison and accept/reject/defer decisions are recorded in `skill-list.md`; re-verify sources and pins before catalog updates. Accepted entries may be offered individually or in opt-in bundles, but acceptance into the catalog does not mean installation. The Vercel `find-skills` source is adapted and installed at `.agents/skills/find-skills/` for the “Other” discovery flow only. Its upstream score is below the admission bar; the local copy is an explicit exception, strips installation actions, and is not selectable for target projects.

## Acceptance criteria for this spec

- [x] The seven first-party skills and their distinct purposes, triggers, capabilities, and outputs are specified and authored.
- [x] Both MVP + feature-inventory and per-feature workflows are covered by the SDD skills.
- [x] Skill format, progressive disclosure, portability, safety, and evidence expectations are defined and applied.
- [x] Third-party skills are cataloged for explicit selection; neither individual third-party skills nor bundles are installed by default.
- [x] Optional bundles contain third-party skills only; first-party `universal-core` behavior remains separate and unchanged.
- [x] The `frontend-web` bundle has a defined composition and React/Next.js compatibility constraint; AI-enabled CI security remains a separate individual choice.
- [x] The “Other” discovery flow requires source review, the adopted admission threshold, and explicit approval before adding, adapting, or installing a candidate.
- [x] The below-threshold Vercel finder is included only as a documented, repository-local helper exception and cannot install or approve candidates.
- [x] External research covers the agreed categories and rubric, and distinguishes unvetted leads from source-reviewed candidates and dispositions in `skill-list.md`.
- [x] External research uses primary-source verification and immutable commit references for catalog entries; no external skills were installed.
- [x] The numeric external-skill admission cutoff is approved and recorded; the machine-readable registry and schemas are defined.

## CLI boundary

The planned CLI initializes a project with portable first-party instructions and resources, and offers an explicit opt-in to install reviewed, pinned third-party skills or bundles during initialization. It does not provide post-init skill selection or installation commands. If a user skips optional content during initialization, a chosen agent or the user may add it manually by following the review, pin, license, attribution, manifest, and approval policies in this specification and the registry README. The repository-local `find-skills` helper remains discovery-only and cannot install skills.

Verify commands and starter templates against the repository state when the skills are authored; this spec does not assert that they already exist.
