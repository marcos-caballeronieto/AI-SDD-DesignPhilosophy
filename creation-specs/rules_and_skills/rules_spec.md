# Scoped Rules — Planning Spec

## Status and source

This document specifies the initial set of scoped rules. Skills are explicitly out of scope and will be planned separately.

The architectural source is [Repo_creation.md](../Repo_creation.md). The repository's always-on policy is in [AGENTS.md](../../AGENTS.md).

## Purpose

Define concise, stack-neutral instructions for recurring work that should be loaded only when relevant. Scoped rules complement the universal `AGENTS.md`; they do not replace it or duplicate detailed procedures owned by templates, skills, scripts, or hooks.

## Scope and constraints

- Canonical rule files live under `.agents/rules/` as portable Markdown.
- The v1 rule set is `sdd-gates.md`, `testing.md`, `git-hygiene.md`, and `security.md`.
- Activate a rule only when its topic is relevant. Use metadata supported by the target agent where available, without making agent-specific syntax a requirement of the canonical rule body.
- Create thin agent-specific adapters only when requested.
- Keep v1 universal-core and stack-neutral. Defer language/framework-specific conventions to future stack packs.
- Keep rules focused, actionable, and economical in context. No fixed per-file line budget is set.
- Rules guide agent behavior; scripts, hooks, tests, and CI provide deterministic enforcement where required. Do not claim a rule alone enforces a check.
- Follow project documentation and commands; never invent stack-specific commands or assume tools are installed.

## Rule specifications

### `sdd-gates.md`

**When to activate:** Work that needs an SDD brief, specification, plan, task breakdown, approval gate, or objective verification.

**Required guidance:**

- Follow the Small, Standard, and Heavy tiers defined by the project. Small work uses a concise brief and acceptance checklist; Standard is the default for non-trivial work; Heavy adds decision and risk/security artifacts where warranted.
- Reinforce the human approval gate for Standard and Heavy work before implementation; do not require that gate for Small work.
- Require objectives to be measurable and paired with explicit evidence. Standard and Heavy specifications use `OBJ-xx` identifiers; Small briefs use a concise acceptance checklist.
- Keep document structures and detailed authoring procedures in the corresponding SDD templates or skills, rather than duplicating them in this rule.
- Point to deterministic objective checks when they exist; distinguish guidance from actual enforcement.

### `testing.md`

**When to activate:** Behavior changes, bug fixes, refactoring with regression risk, or work that touches existing tests or verification configuration.

**Required guidance:**

- Add or update relevant tests for behavior changes where practical; follow the project's established test patterns.
- Choose the smallest relevant test and verification commands documented by the project. Do not invent commands or require tests for documentation-only edits.
- Run relevant checks when available and report what passed, failed, or could not be run.
- Do not hide, bypass, or weaken failing checks to make a change appear successful. Keep unrelated test and configuration changes out of scope.

### `git-hygiene.md`

**When to activate:** Any task involving Git status, staging, commits, branches, remotes, or history.

**Required guidance:**

- Inspect the worktree before and after changes where useful; preserve and distinguish pre-existing user changes.
- Keep staging and other local changes limited to the requested work. Do not discard, overwrite, or rewrite unrelated user work.
- Do not create commits, push, create or change branches, merge, or rewrite history unless the user explicitly requests that action.
- Follow an established commit-message convention. Where none exists, recommend Conventional Commits (`<type>(<optional-scope>): <imperative summary>`) with concise, specific subjects.
- When a requested commit has no user-provided message, choose a message consistent with the repository convention and report it.
- Recommend short-lived, task-focused branches for substantial, parallel, or reviewable work; do not treat recommendations as permission to create or switch branches.
- Recommend descriptive lowercase kebab-case branch names (`<type>/<optional-issue-id>-<short-summary>`), based on the repository's designated default/integration branch and team workflow.
- Before an authorized branch change, check for uncommitted work and preserve it.
- Report relevant repository state and any Git operation not performed.

### `security.md`

**When to activate:** Changes involving authentication, authorization, input handling, secrets, sensitive data, trust boundaries, external integrations, or security-relevant dependencies and configuration.

**Required guidance:**

- Consider trust boundaries, input validation, access control, and sensitive-data handling that are directly relevant to the change.
- Never put plaintext credentials or secrets into source, logs, examples, or generated configuration; use documented secret-management patterns and placeholders.
- Prefer safe, least-privilege defaults. Ask before actions that expose data or modify external/remote state.
- Surface security concerns and unresolved assumptions. Do not claim security guarantees based solely on agent review.
- Reserve comprehensive threat modeling and rollback analysis for Heavy-tier artifacts or a separately invoked security skill.

## Shared rule format

Each rule should be short and self-contained, and make these items clear:

1. **Purpose and trigger** — which work activates the rule.
2. **Required practices** — concrete, actionable expectations for that topic.
3. **Verification and escalation** — checks or project references to use, and when to report uncertainty or ask for approval.
4. **Related resources** — links to templates, skills, scripts, hooks, or project documentation only when those resources exist.

Use portable Markdown for the canonical content. Any supported metadata should make the trigger narrow and accurate, avoiding false activations. Do not include an unavailable resource as though it were installed.

## Out of scope

- Skills, including skill inventory, authoring, evaluation, and progressive-disclosure `SKILL.md` content.
- Always-on universal instructions already covered by `AGENTS.md`.
- Stack-specific rules and commands; those belong in future stack packs.
- Detailed SDD document templates or comprehensive security threat modeling.
- Deterministic enforcement implemented only as prose.
- Agent-specific adapters unless requested.

## Acceptance criteria

- [ ] The v1 set contains exactly the four agreed rules: SDD gates, testing, Git hygiene, and security.
- [ ] Each rule has a narrow activation trigger and is not intended to load for unrelated tasks.
- [ ] Canonical rule bodies are portable Markdown, stack-neutral, and do not require agent-specific syntax.
- [ ] SDD gate guidance aligns with the tier and approval policies in `AGENTS.md`; objective guidance specifies measurable acceptance and evidence.
- [ ] Testing guidance requires relevant tests for behavior changes where practical, follows project commands, and does not require tests for docs-only edits.
- [ ] Git guidance preserves pre-existing changes; documents commit-message conventions and branch recommendations; and disallows unrequested commits, pushes, branch changes, merges, and history rewrites.
- [ ] Security guidance is a relevant-change baseline; deeper threat modeling stays in Heavy-tier artifacts or a separate skill.
- [ ] Rules do not duplicate Always-on content or detailed template/skill procedures.
- [ ] Verification, enforcement, and unavailable resources are represented accurately; no prose-only rule is described as deterministic enforcement.
- [ ] No skills are designed or drafted as part of this rules spec.

## Open decisions

No blocking decisions remain for drafting the four initial rule files. Exact trigger metadata and links to templates, skills, and checks can be finalized as those resources are implemented.