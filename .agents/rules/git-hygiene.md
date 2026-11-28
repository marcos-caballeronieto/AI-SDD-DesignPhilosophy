# Git Hygiene

## Activate when

The task involves Git status, staging, commits, branches, remotes, or repository history.

## Agent actions

- Inspect the worktree before Git operations and distinguish pre-existing changes from work done for the task.
- Keep staging limited to requested files. Review the staged diff before committing, and do not include unrelated user changes.
- Do not create commits, push, create or change branches, merge, or rewrite history unless the user explicitly requests that operation.
- Before a requested history or remote operation, clarify its intended scope if it is not clear.
- Follow an established commit-message convention in the repository. This repository's recent history uses Conventional Commit subjects; use:

  ```text
  <type>(<optional-scope>): <imperative summary>
  ```

  Common types include `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `build`, and `ci`. Keep the subject concise and specific. For example: `docs(git): clarify branch recommendations`. If the repository has no established convention, recommend this format rather than silently imposing it.
- If the user requests a commit but does not provide a message, choose a message that follows the repository convention and report it.
- Report relevant repository state and any Git operation that was not performed.

## Branch strategy recommendations

Offer these as recommendations to the human, not as permission to act:

- Prefer a short-lived, task-focused branch for substantial changes, parallel work, or changes that need review. Small isolated changes may follow the project's existing workflow.
- Base new work on the repository's designated default or integration branch; do not assume its name.
- Use a descriptive, lowercase, kebab-case name in this form:

  ```text
  <type>/<optional-issue-id>-<short-summary>
  ```

  Examples: `feat/123-sdd-sync` and `docs/git-hygiene-guide`.
- Keep branches focused and merge them using the team's established review and integration process. Avoid long-lived branches that accumulate unrelated work.
- Follow any documented team strategy instead of these defaults.

The agent may explain or recommend a branch strategy, but must not create, switch, merge, or delete branches without the user's explicit request. If authorized to change branches, first check for uncommitted work and preserve it.

See the repository-wide [AGENTS.md](../../AGENTS.md) for the general scope and preservation requirements.
