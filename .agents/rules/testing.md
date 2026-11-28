# Testing

## Activate when

The task changes behavior, fixes a bug, refactors code with regression risk, or changes tests or verification configuration.

## Guidance

- Add or update relevant tests for behavior changes where practical, following the project's existing test patterns.
- Select the smallest relevant test and verification commands documented by the project. Do not invent commands or assume tools are installed.
- Run relevant checks when available. Report what passed, failed, or could not be run; do not imply an unrun check passed.
- Do not hide, bypass, or weaken a failing check to make work appear successful. Fix failures caused by the change when they are in scope.
- Documentation-only edits do not require tests unless the project has a relevant documentation check.
- Keep unrelated test and configuration changes out of scope.
