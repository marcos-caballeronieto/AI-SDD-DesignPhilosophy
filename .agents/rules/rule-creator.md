# Rule Creator

## Activate when

The task explicitly creates, edits, reviews, or reorganizes scoped rules in `.agents/rules/`, or updates the scoped-rule activation index.

## Authoring workflow

1. **Choose the right layer.** Put universal, always-relevant invariants in `AGENTS.md`; task-specific, selectively activated guidance in a scoped rule; reusable multi-step capabilities in a skill; and objective enforcement in a script, hook, test, or CI check.
2. **Inspect before drafting.** Read the applicable project instructions, existing scoped rules, and [the activation index](README.md). Extend or link to existing guidance instead of creating duplicates. Identify conflicts and resolve them before proceeding.
3. **Define the rule's scope.** State the concrete problem, intended audience, and narrow activation trigger. Include enough detail to distinguish when the rule does and does not apply.
4. **Write focused guidance.** Use portable Markdown and a concise structure: purpose, activation trigger, actionable guidance, verification or escalation, and related resources when they exist. Keep agent-specific metadata optional and use it only when the target agent supports it.
5. **Preserve boundaries.** Distinguish requirements from recommendations and agent permissions. Do not present prose as deterministic enforcement, invent commands, or imply unavailable resources are installed.
6. **Update discovery.** When adding or renaming a rule, update the activation index with a matching trigger. Keep the index useful for selecting relevant rules without duplicating their detailed contents.
7. **Validate and report.** Check consistency with `AGENTS.md`, applicable rules, and project conventions; verify links and trigger clarity; report checks performed and any unresolved limitations.

Ask focused questions when ambiguity materially affects the rule's behavior, scope, or safety. Do not add a rule, adapter, generator, or unrelated project changes unless requested.
