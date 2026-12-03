# Scoped Rule Activation

These rules provide focused guidance beyond the repository-wide [AGENTS.md](../../AGENTS.md). At the start of a task, check the triggers below and read each matching rule. If the task changes scope, reassess which rules apply. Multiple rules may apply to one task; do not load or follow unrelated rules.

For a blank authoring structure, use the [scoped rule template](../../templates/rules/scoped/rule-template.md). Keep authored rules in this directory; the template is not a second copy of any implemented rule.

| Rule | Activate when the task involves |
| --- | --- |
| [SDD gates](sdd-gates.md) | Creating or changing a brief, specification, plan, task breakdown, approval gate, or acceptance objective; verifying objective completion. |
| [Testing](testing.md) | Changing behavior, fixing a bug, refactoring with regression risk, or modifying tests or verification configuration. |
| [Git hygiene](git-hygiene.md) | Inspecting or changing the worktree, staging, branches, commits, remotes, or repository history. |
| [Security](security.md) | Authentication, authorization, input handling, secrets, sensitive data, trust boundaries, external integrations, or security-relevant dependencies/configuration. |
| [Rule creator](rule-creator.md) | Creating, editing, reviewing, or reorganizing scoped rules, or updating this activation index. |

## Applying rules

- Read and apply every rule whose trigger matches the work; the rules are complementary.
- Use the rule's project-specific guidance only where applicable, and follow more specific project instructions.
- These canonical rules use portable Markdown. If an agent supports scoped-rule metadata, a project may use it to improve discovery, but do not assume support or require an adapter.
- Rules are instructions, not deterministic enforcement. Use project tests, scripts, hooks, and CI when available; do not claim a check exists unless it does.
- Keep the rules stack-neutral. Follow the target project's documented tools and commands rather than assuming a particular stack.
