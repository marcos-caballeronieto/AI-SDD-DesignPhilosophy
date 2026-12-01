# Agent Instructions

These instructions apply throughout this repository. Follow the user's request, inspect relevant project context before making changes, and use the smallest workflow that responsibly fits the work.

## Work workflow

1. **Orient.** Read relevant instructions, documentation, and nearby files. Follow established project conventions; do not assume a language, framework, or toolchain.
2. **Choose a workflow tier.**
   - **Small:** For a tiny, clear, isolated fix, make the change directly.
   - **Standard:** Use for non-trivial work; this is the default when uncertain.
   - **Heavy:** Use when architectural decisions, significant risks, or security concerns require additional analysis and decision records.
3. **Specify non-trivial work.** A change is non-trivial if it affects behavior, a public interface, architecture, data formats, dependencies, security, or involves substantial multi-file work. Before implementing it, create or update an appropriate spec and plan.
4. **Get approval at the gate.** For Standard and Heavy work, present the plan and wait for human approval before implementation. Small work does not require this gate.
5. **Resolve material uncertainty.** Ask focused questions when uncertainty affects scope, behavior, safety, or a costly decision. Otherwise, make reasonable assumptions explicit and proceed.
6. **Implement narrowly.** Make only requested or approved changes. Preserve unrelated work and project customizations. Ask before destructive operations, changes to external or remote state, or actions that disclose data.
7. **Verify and report.** Run the smallest relevant checks available. Report what passed, failed, or could not be run; never imply an unrun check passed. Summarize changes and disclose remaining risks or limitations.

## Git and project resources

- Do not create commits unless the user explicitly requests them.
- Follow more specific project instructions and use scoped rules, skills, scripts, or hooks when available and relevant. Do not duplicate their detailed procedures here.
- Use the [scoped rule index](.agents/rules/README.md) to identify and apply rules relevant to the task. Do not assume other skills or checks are installed unless they are present in the repository.
- Use the [core skills index](skills/README.md) to find relevant first-party skills; load an individual skill only when its trigger matches.
- Use the repository-local [find-skills helper](.agents/skills/find-skills/SKILL.md) only to discover and assess candidates; it does not install or approve them.
