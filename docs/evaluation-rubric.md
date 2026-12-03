# Evaluation Rubric for Third-Party Skills

This rubric applies when considering a third-party skill for the optional catalog. Catalog admission is not installation: target projects must explicitly select an individual entry or an opt-in bundle.

## Score each criterion from 1 to 5

| Criterion | Evaluate | 1 — Weak evidence | 3 — Mixed evidence | 5 — Strong evidence |
| --- | --- | --- | --- | --- |
| **Signal-to-token efficiency** | How much task-relevant value the skill provides for its context cost. | High overhead, repetition, or little actionable value. | Useful guidance, but significant material is broad or redundant. | Concise, focused guidance with strong value for the amount loaded. |
| **Trigger clarity** | Whether the skill has a narrow, accurate activation condition. | Vague or likely to activate for unrelated work. | Some useful scope, but boundaries or exclusions are unclear. | Specific trigger and clear boundaries with few likely false activations. |
| **Measurable lift** | Whether it prevents a concrete failure or improves an observable outcome. | Mostly generic advice or unsupported claims. | Plausible benefit, but outcomes or evidence are limited. | Concrete failure modes and useful, verifiable practices are identified. |
| **Maintenance and portability** | Source health, version pinning, format, and compatibility. | Unmaintained or difficult to identify, pin, or use portably. | Some maintenance or compatibility evidence, with limitations. | Credible maintained source, immutable reference, standard format, and clear compatibility. |
| **Safety** | Instructions, scripts, references, and supporting resources for unsafe behavior or prompt-injection risk. | Serious unresolved risk or insufficient information to assess. | Some risks or review gaps remain. | Instructions and resources are reviewed; no unresolved material safety concern is identified. |

Scores of **2** or **4** represent evidence between the adjacent anchors. Record the evidence and reasoning for each score; the numbers are reviewer judgments, not benchmark results or a substitute for source review.

## Admission bar

A candidate may be considered for the catalog only when it meets all of these conditions:

- At least **20/25 overall**.
- At least **4/5 for safety**.
- No unresolved critical safety or licensing concern.
- Source, immutable commit or tag, license, compatibility, trigger, and relevant supporting files have been reviewed.
- The candidate does not duplicate existing core guidance without a clear, documented reason.

Meeting the bar means **eligible for consideration**, not automatically accepted, installed, or enabled. Candidates below the bar should be declined or deferred with a reason. Do not lower the threshold to accommodate a preferred candidate.

## Review and selection process

1. Inspect the primary source and exact files at a pinned version. Treat discovery results, popularity, and install counts as leads only.
2. Review format, maintenance, license terms, compatibility, instructions, scripts, and supporting resources.
3. Score each criterion and document concise evidence, risks, and a disposition.
4. Before adding an entry, show its source and pin, license, scope, compatibility, score, and relevant risks.
5. Wait for explicit user selection before adding, copying, adapting, or installing it. A bundle selection authorizes only the pinned entries listed in that bundle.
6. Preserve required attribution and license obligations when copying or adapting content.

Neither a high score nor catalog inclusion is a security guarantee. Report what was and was not reviewed.

## Repository-specific policy

The standard admission bar is 20/25 overall and 4/5 safety. The repository-local Vercel `find-skills` helper is a narrow, explicitly approved exception: its upstream score is below the bar, it is used only for discovery and assessment in this repository, and it is not selectable for target projects. This exception does not change the standard for other candidates.

The current catalog and bundle definitions are in [registry/](../registry/); source comparisons and dispositions are recorded in [skill-list.md](../creation-specs/skill-list.md). See the [skills creation spec](../creation-specs/rules_and_skills/skills_spec.md) for the broader catalog contract.
