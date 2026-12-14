## 1. Vision & Core Design Philosophy

Build a personal-first, open-source-ready Spec-Driven Development (SDD) starter ecosystem for AI-assisted software engineering: a Git repository acting as the curated source of truth plus a lightweight TypeScript CLI (`sdd`) that bootstraps a project with portable SDD instructions and resources for use by the developer's chosen AI agents.

### The 4-Layer Architecture Rule

Every capability in a scaffolded project is placed in the lowest-overhead layer that fits:

1. **Always-on Rules (`AGENTS.md`, strictly <150 lines)** — Universal invariants, SDD workflow rules, definition of done, and pointers to skills/checks. Zero stack bloat.
2. **Scoped Rules & Progressive-Disclosure Skills (`.agents/rules/*.md`, `.agents/skills/<name>/SKILL.md`)** — Loaded only when relevant. Authored in portable standards (`AGENTS.md` + `SKILL.md`), natively discovered by Antigravity, with optional thin adapters (e.g., `CLAUDE.md` / `.cursor/rules`) when requested.
3. **Deterministic Guardrails (Hooks + Scripts)** — Hard checks (lint, tests, typecheck, secret scanning, objective validation) enforced via scripts/hooks rather than relying on LLM compliance.
4. **MCPs (Curated Catalog + Custom Builder)** — Used only when justified over a local CLI + skill (external SaaS/OAuth, stateful browser/DB/design integrations, or custom project APIs).

## 2. Target Repository Architecture

```text
AI-SDD-DesingPhilosophy/            # Docs/metadata use "DesignPhilosophy" (folder rename optional)
├── README.md                       # Overview, quickstart, 4-layer summary
├── docs/
│   ├── philosophy.md               # SDD principles & the 4-layer architecture
│   ├── cli-vs-skill-vs-mcp.md      # Decision matrix for choosing the right tool layer
│   ├── evaluation-rubric.md        # Objective criteria for admitting skills & MCPs
│   └── agent-adapters.md           # Antigravity-native setup + optional cross-agent adapters
├── templates/
│   ├── sdd/
│   │   ├── project/                # FEATURES.md (MVP, planned & candidate/possible feature catalog)
│   │   ├── small/                  # BRIEF.md (reusable for MVP or per-feature folder)
│   │   ├── standard/               # 01-SPEC.md, 02-PLAN.md, 03-TASKS.md, VERIFICATION.md
│   │   └── heavy/                  # + ADRS/000-template.md, 04-RISKS-AND-SECURITY.md
│   ├── rules/
│   │   ├── core/AGENTS.md.tmpl     # <150-line universal AGENTS.md with managed markers
│   │   └── scoped/rule-template.md # Blank fill-in structure; authored rules stay in .agents/rules/
│   ├── hooks/                      # Antigravity hooks.json template + AGENTS line-budget check
│   └── mcp-starters/
│       ├── typescript/             # @modelcontextprotocol/sdk + Zod + Vitest + Inspector config
│       └── python/                 # FastMCP + Pydantic + Pytest + Inspector config
├── skills/                         # First-party core skills (universal v1 core)
│   ├── sdd-interview-and-spec/SKILL.md
│   ├── sdd-plan-and-tasks/SKILL.md
│   ├── sdd-verify-objectives/SKILL.md
│   ├── code-review-and-audit/SKILL.md
│   ├── systematic-debugging/SKILL.md
│   ├── security-baseline/SKILL.md
│   └── build-custom-mcp/SKILL.md
├── registry/                       # Machine-readable curated catalogs + schemas
│   ├── schemas/                    # Schemas for skills, mcps, packs, and sdd.manifest.json
│   ├── skills.registry.json        # Reviewed, pinned, opt-in third-party skills
│   ├── mcps.registry.json          # Categorized MCPs (trust tier, risk level, env vars, CLI alt)
│   └── packs.registry.json         # universal-core + opt-in third-party skill bundles; stack packs later
├── cli/                            # One-time TypeScript/Node.js project bootstrapper (`sdd init`)
│   ├── package.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── index.ts                # CLI entrypoint
│   │   ├── commands/               # init
│   │   ├── core/                   # resources, manifest, templates, safe file operations
│   │   └── ui/                     # Interactive prompts
│   └── test/                       # Unit + end-to-end scaffolding tests (fresh & existing repos)
└── .github/workflows/ci.yml        # Schema, frontmatter, line-budget, CLI, and MCP template CI
```

Markdown scaffolding templates use `{{UPPER_SNAKE_CASE}}` tokens as fill-in fields. These tokens are authoring placeholders, not a claim that a template renderer or CLI is implemented.

## 3. Detailed Component Specifications

### A. Tiered SDD Workflow (Spec-First Gated Loop)

Default loop in scaffolded projects: `Spec → Plan → [Human Approval Gate] → Tasks → Implement + Self-Verify → Review`

#### Two Spec-Planning Options (Scopes)

The initial project setup supports two modes, selected during `sdd init`. After setup, the `sdd-interview-and-spec` / `sdd-plan-and-tasks` skills guide the agents and users through later project or feature planning:

1. **Option 1 — Project MVP + Feature Inventory (`mvp` mode):**
   - Defines the initial **MVP** spec and plan inside `sdd/mvp/` (scoped strictly to what ships first).
   - Produces and maintains `sdd/FEATURES.md`, a structured master catalog of **all features the project will have (MVP & planned) and may possibly have (candidate/future ideas)** — capturing feature IDs (`FEAT-01..N`), classification (`mvp` | `planned` | `possible` | `deferred`), status (`idea` | `speccing` | `in-progress` | `done`), dependencies, target tier, and a link to each feature's folder.
2. **Option 2 — Per-Feature Spec & Plan (`feature` mode):**
   - Runs the full spec-planning loop for an individual feature (picked from `sdd/FEATURES.md` or newly proposed) inside its own dedicated folder: `sdd/features/<feature-slug>/` (e.g., `sdd/features/001-user-auth/`).
   - Keeps that feature's spec, plan, tasks, `OBJ-xx` objectives, and verification isolated from the rest of the project, while updating its status and folder link in `sdd/FEATURES.md`.

Target project SDD folder layout:

```text
sdd/
├── FEATURES.md                     # Master catalog: MVP, planned, and possible/candidate features
├── mvp/                            # Option 1: MVP spec, plan, tasks & verification
└── features/
    └── <feature-slug>/             # Option 2: Isolated per-feature spec, plan, tasks & verification
```

#### Document Tiers (Selectable Independently for MVP & Each Feature)

`sdd/mvp/` and every `sdd/features/<feature-slug>/` independently select the tier matching its complexity:

- **Small tier:** Collapses Spec + Plan into a single `BRIEF.md` with a concise acceptance checklist.
- **Standard tier (default):** Separate `01-SPEC.md` (with numbered objectives `OBJ-01..N`), `02-PLAN.md` (architecture, file map, verification commands), human approval checkpoint, `03-TASKS.md`, and `VERIFICATION.md`.
- **Heavy tier:** Adds Architecture Decision Records (`ADRS/`), `04-RISKS-AND-SECURITY.md` (threat model, rollback strategy), and milestone gates.

### B. Skills Management & Evaluation Rubric

- **In-repo core skills (7 in v1):** Own the SDD lifecycle (both **Option 1: MVP + `FEATURES.md` inventory** and **Option 2: per-feature folder** workflows in `sdd-interview-and-spec` and `sdd-plan-and-tasks`), objective verification, debugging, review, security baseline, and custom MCP creation.
- **Curated third-party skill catalog (`registry/skills.registry.json`):** The initial reviewed choices are UI/UX design (`anthropic.frontend-design`), React/Next.js performance (`vercel.react-best-practices`), and AI-enabled GitHub Actions security (`trailofbits.agentic-actions-auditor`). They are pinned, include license and compatibility notes plus rubric scores, and are not installed into target projects by default.
- **Optional third-party skill bundle (`registry/packs.registry.json`):** `frontend-web` combines the UI/UX and React/Next.js skills and is compatible only with React/Next.js projects. The security skill remains a separate choice. Bundles contain only third-party catalog entries; the first-party `universal-core` remains separate and its default behavior is unchanged.
- **“Other” discovery choice (`registry/README.md`):** The repository-local Vercel `find-skills` adaptation is installed at `.agents/skills/find-skills/`. Its upstream score is below the admission bar, so it is a documented user-approved exception, restricted to discovery and assessment, and not selectable for target projects. Review candidates against the same source, license, compatibility, pin, and safety requirements, and wait for explicit user approval before adding, adapting, or installing them.
- **Admission Rubric (1–5 per criterion):**
  1. Signal-to-token efficiency (concise, progressive-disclosure friendly).
  2. Trigger clarity (narrow, accurate description; no false activations).
  3. Measurable lift (prevents concrete failure modes rather than stating defaults).
  4. Maintenance & portability (standard `SKILL.md`, pinned version).
  5. Safety (audited for prompt injection and unsafe commands).

### C. Curated MCP Catalog & Custom MCP Builder

- **Catalog (`registry/mcps.registry.json`):** Categorized (Docs/Context, Git/Issues, Browser/E2E, Databases, Design, Observability). Every entry specifies:
  - `source`: canonical HTTPS documentation or upstream project URL for provenance; it is not an immutable version pin.
  - `trustTier`: `official` | `partner` | `community`
  - `accessLevel`: `read-only` | `read-write`, reflecting broad capability even when a server offers a read-only mode
  - `cliAlternative`: notes when a local CLI is preferable
  - `envVars`: environment-variable names used by the documented setup (empty when none are needed); project owners configure them through their chosen agent or MCP tooling and must never put plaintext secrets in generated configuration.
- Presence in the catalog does not install or activate an MCP. A project owner and their chosen agent evaluate and configure one only after explicit selection and approval.
- **Custom MCP Builder:** Runnable TypeScript and Python starter templates are provided for developers and agents. The `build-custom-mcp` skill guides their use. The project bootstrap CLI does not create, install, configure, or launch MCP servers.

### D. Project Bootstrap CLI (`sdd`)

- `sdd init` is the only project command. It runs once to copy the portable `AGENTS.md`, first-party core skills and rules, SDD templates, local MCP starter templates, and `sdd.manifest.json` into a target project. The interactive flow offers an explicit opt-in for reviewed, pinned third-party skills or bundles; none are installed by default.
- It supports initial `mvp` or `feature` mode and Small, Standard, or Heavy tier selection. MVP mode is the default; feature mode creates the first feature folder.
- Initialization uses packaged local resources by default. It fetches third-party skill/bundle content only after explicit selection and confirmation of its immutable source and license details. It never invokes an AI agent, runs project commands, installs packages, configures MCPs, or adds agent-specific configuration.
- It refuses conflicting files rather than overwriting them and supports a dry run.
- After initialization, developers use their chosen coding agents and the generated instructions/skills for SDD work. The CLI is not used for feature planning, implementation, synchronization, checking, catalog browsing, or MCP creation. Third-party resources skipped during initialization may be added later manually or by a chosen agent under the same registry approval policy; no post-init CLI installer is included.
- The full CLI contract and acceptance criteria are in [the CLI bootstrap specification](cli/cli_creation.md).

### E. Two-Level Verification & Objectives System

- **Target-Project Verification Contract:**
  - Every spec (in `sdd/mvp/` or any `sdd/features/<feature-slug>/`) defines measurable `OBJ-xx` acceptance objectives paired with explicit proof (unit/integration test, command output, or manual check).
  - `sdd-verify-objectives` skill guides evidence review; project tests/scripts, CI, and optional hooks provide deterministic checks. The bootstrap CLI does not run target-project verification.
- **Starter-Repo CI:**
  - Validates all `registry/*.json` against schemas.
  - Validates `SKILL.md` frontmatter and `AGENTS.md.tmpl` line budget.
  - Runs end-to-end bootstrap tests for fresh and existing repositories, all SDD modes/tiers, conflict safety, dry-run, manifest validity, and packaged-resource availability.
  - Smoke-tests both TypeScript and Python custom MCP starter templates.

### F. Phase 2 Antigravity Hook Template

- The hook config template is intended to be copied to `.agents/hooks.json`.
- It contains an opt-in, disabled `PostToolUse` hook for file writes/edits that invokes a Node.js helper to check the workspace `AGENTS.md` line budget (<150 lines).
- The helper reports a failed check after the edit; this post-tool hook is diagnostic, not a blocking policy. Hard enforcement belongs in deterministic project checks and CI, not the bootstrap CLI.

### G. Registry and Manifest Schema Contracts

- Use JSON Schema Draft 2020-12 for repository registry and manifest contracts.
- The MCP registry uses a versioned root with `schemaVersion`, `updatedAt`, and `mcps`. Each MCP entry records its ID, name, description, canonical HTTPS `source`, category (`docs-context`, `git-issues`, `browser-e2e`, `databases`, `design`, or `observability`), `trustTier`, `accessLevel`, `cliAlternative`, and `envVars`. Environment-variable entries are names only; catalog data must not contain secret values. A source URL establishes provenance, not a pinned version or security guarantee.
- The `sdd.manifest.json` v1 contract records `schemaVersion`, initialization `mode` and `tier`, optional `agent`, selected component IDs grouped as `skills`, `rules`, and `mcps`, and `managedFiles`. Each managed-file record contains a source reference, a project-relative target path, and a kind (`agent-instructions`, `sdd-document`, `skill`, `rule`, `hook`, `mcp-config`, or `agent-adapter`).
- Phase 1 defines and validates the JSON Schemas against representative samples, including the existing skills and packs registries and examples of an MCP registry and SDD manifest. CLI runtime validation is implemented with the Phase 4 CLI using the runtime/schema library selected for that implementation; Phase 5 automates repository-wide schema validation in CI.

## 4. Phased Implementation Roadmap

| Phase | Deliverable | Done Criteria |
| :--- | :--- | :--- |
| Phase 1: Foundation & Schemas | Updated `README.md`, `docs/` (philosophy, CLI vs Skill vs MCP matrix, rubric, adapters), `registry/schemas/` | All core docs complete; Draft 2020-12 JSON Schemas parse and validate representative manifest and registry samples |
| Phase 2: SDD Templates, Rules & Core Skills | `templates/sdd/` (`project/FEATURES.md` + Small/Standard/Heavy tier templates for MVP & per-feature folders), `templates/rules/core/AGENTS.md.tmpl`, `templates/rules/scoped/rule-template.md`, `templates/hooks/hooks.json.tmpl`, `templates/hooks/check-agents-line-budget.mjs`, 7 core `skills/`, initial `registry/*.json` including `registry/mcps.registry.json` | Deliverables and initial registries are present; targeted checks pass, and comprehensive template/skill validation is completed by Phase 5 CI |
| Phase 3: Custom MCP Starters | Runnable TypeScript and Python templates in `templates/mcp-starters/` + `build-custom-mcp` skill | TypeScript passes install/build/tests on Node.js 20; Python declares a 3.10 minimum, targets 3.10 in static checks, and passes install/typecheck/tests on its default Python 3.14 runtime; both pass stdio MCP smoke checks |
| Phase 4: Project Bootstrap CLI (`sdd init`) | `cli/` implementing one-time initialization of portable SDD instructions, selected tier/mode templates, first-party core skills/rules, opt-in pinned third-party skills/bundles, MCP starter templates, and manifest tracking | Automated bootstrap tests pass on fresh and pre-existing temporary projects on Windows with Node.js 20 (Windows-safe file copies, no symlink assumptions); optional content is fetched only after explicit opt-in; generated projects work without the CLI. Linux/macOS runs are optional portability checks. |
| Phase 5: CI & Dogfooding | `.github/workflows/ci.yml` + deterministic repository checks and bootstrap smoke test | All CI jobs green locally and ready for GitHub Actions |
| v2+ (Post-MVP) | Stack packs (Web, Python, AI/Agents, CLI), optional LLM-judge skill eval harness, Antigravity plugin packaging | Plugs directly into `packs.registry.json` without changing core architecture |

## 5. Key Engineering Guardrails to Watch During Build

- **Windows compatibility:** Prefer managed file copies tracked via `sdd.manifest.json` over symlinks (symlinks often fail without Developer Mode/admin rights on Windows).
- **Supply-chain safety for external skills:** Require pinned commit SHAs or immutable tags in `skills.registry.json` and print the source URL/ref before downloading.
- **No context bloat by construction:** Enforce the <150-line limit on generated `AGENTS.md` in bootstrap tests and repository CI.

## Phase 1 and 2 completion

Status checked on 2026-12-03:

### Phase 1 — Foundation & Schemas (complete)

- **README:** Updated with the project overview, design principles, planned architecture, and roadmap.
- **Dedicated docs:** The four Phase 1 documents now exist under `docs/`: `philosophy.md`, `cli-vs-skill-vs-mcp.md`, `evaluation-rubric.md`, and `agent-adapters.md`. The root `README.md` links to each document.
- **Schemas:** Draft 2020-12 JSON Schemas exist for the skills registry, packs registry, MCP registry (including canonical HTTPS source URLs), and `sdd.manifest.json`. The manifest v1 contract is defined above; CLI runtime validation remains part of Phase 4.
- **Validation:** All four schemas pass meta-schema checks. The skills and packs registries and representative MCP-registry and manifest examples validate against their schemas. Negative checks confirm that MCP env-var values and manifest parent-traversal targets are rejected. Automated CI enforcement remains a Phase 5 deliverable.

### Phase 2 — SDD Templates, Rules & Core Skills (almost complete; comprehensive checks pending Phase 5)

- **Core skills:** All seven first-party skills exist. Their frontmatter delimiters are present, and each file is under 150 lines; automated frontmatter/schema and line-budget checks have not been demonstrated.
- **Scoped rules:** The canonical rules and rule-authoring meta-rule remain under `.agents/rules/`. `templates/rules/scoped/rule-template.md` provides only a blank fill-in structure; implemented rules are not copied into `templates/`.
- **Templates:** Reusable SDD templates, `templates/rules/core/AGENTS.md.tmpl`, the blank scoped-rule template, and Antigravity hook templates are present. The hook config is disabled by default; its line-budget helper was tested at 149/150 lines and for missing/invalid workspace inputs. No implemented scoped rules are copied into `templates/`.
- **Initial registries:** The skills, packs, and production MCP registries exist. The MCP catalog has one source-linked provider-operated entry per specified category; its access levels, CLI alternatives, and environment-variable names are recorded without credential values.
- **Validation:** Template JSON, placeholder syntax, local links, and the 32-line core `AGENTS.md` template were checked. The production MCP catalog and its example validate against the MCP schema. Full Phase 2 template/skill schema, frontmatter, and line-budget validation has not been demonstrated and remains pending Phase 5 CI; Phase 2 stays almost complete until those comprehensive checks are available.

## Phase 3 status

Status checked on 2026-12-13 — **complete; Python 3.10 runtime compatibility remains unverified**.

- **Starters:** Runnable TypeScript and Python stdio servers provide a read-only `get_server_info` tool. Both include deterministic unit tests and subprocess-based MCP client tests that list tools and call the tool over stdio.
- **TypeScript:** On Node.js 20, build, typecheck, and both tests pass. `npm audit` reports zero vulnerabilities.
- **Python:** Python 3.14 is the default development and validation runtime. On Python 3.14.5, mypy passes, all three tests pass (including stdio protocol smoke coverage), and an isolated wheel build succeeds. Python 3.10 remains the declared minimum and mypy target. The selected FastMCP release declares Python `>=3.10`; its classifiers do not list 3.14, so the 3.14 result is local validation rather than an upstream compatibility claim.
- **Known limitation:** Python 3.10 runtime tests were not run because Python 3.10 is not installed. The declared 3.10 floor is therefore not runtime-verified. This limitation is recorded separately and does not block Phase 3 completion under the updated acceptance criteria. The README documents optional Inspector commands and their supported newer Node.js runtime requirements; MCP protocol behavior is tested directly with stdio clients.

## Phase 4 status

**Complete — all nine revised acceptance objectives have Windows evidence.** Detailed results are recorded in the [CLI completion evidence](cli/cli_creation.md#phase-4-completion-evidence).

- **Platform scope:** Windows with Node.js 20 is the required verification platform. Linux and macOS runs are optional portability checks and do not block completion.
- **Behavior:** The CLI implements only the one-time `sdd init` bootstrap, safely handles optional pinned third-party resources, and hands the initialized project to the user's chosen agent.
- **Verification:** Clean install, typecheck, unit/integration and E2E suites, build, help/version, package dry-run, packaged invocation outside the repository, and README examples passed on Windows with Node.js 20.20.2.
- **Optional checks:** Linux/macOS runs and live GitHub fetches were not run; neither is required for Phase 4 completion.
- **Dependency note:** `npm ci` reported three audit findings (one moderate, two critical); dependency changes were outside this acceptance work.
