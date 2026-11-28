---
name: sdd-interview-and-spec
description: Elicit requirements and produce a scoped SDD brief or specification for an MVP or an individual feature. Use when defining what to build, clarifying acceptance criteria, or starting the SDD workflow.
---

# SDD Interview and Specification

Create a clear, scoped agreement about what should be built before planning implementation. Follow the repository's existing SDD conventions and templates; do not invent missing templates or commands.

## Inputs

- The user's problem, desired outcome, constraints, and any existing SDD documents.
- Choose one scope:
  - **MVP mode:** define the initial product slice and maintain `sdd/FEATURES.md`.
  - **Feature mode:** define one feature in `sdd/features/<feature-slug>/` and update `sdd/FEATURES.md`.
- Choose a document tier independently for the MVP or feature: Small, Standard, or Heavy.

## Workflow

1. Inspect project instructions, existing SDD documents, and the feature catalog if present. Reuse established names, IDs, and decisions.
2. Ask focused questions where answers materially affect scope, behavior, constraints, or acceptance. Record confirmed decisions separately from assumptions; do not make high-impact assumptions silently.
3. Bound the in-scope outcome and identify exclusions, dependencies, actors, and relevant constraints. Keep possible future work out of the MVP unless explicitly included.
4. Define observable acceptance criteria. For Standard and Heavy tiers, use unique `OBJ-xx` identifiers and state evidence for each objective. For Small, use a concise acceptance checklist.
5. Write the selected tier's specification using available project templates:
   - Small: `BRIEF.md` with scope and acceptance checklist.
   - Standard: `01-SPEC.md` with context, scope, constraints, and measurable objectives.
   - Heavy: Standard content plus relevant architecture decisions and risk/security artifacts.
6. In MVP mode, maintain `sdd/FEATURES.md` with feature IDs, classification, status, dependencies, target tier, and folder links for MVP, planned, and possible features as applicable.
7. In feature mode, use or establish the feature's folder and update its catalog entry without disturbing unrelated entries.

## Output and verification

Return the document paths and summarize key decisions, assumptions, open questions, exclusions, and acceptance evidence. Check that the selected tier is reflected in the artifacts, objectives are testable, identifiers are unique in scope, and catalog links and statuses agree with the documents.

Do not begin implementation as part of specification authoring. For Standard or Heavy work, the subsequent plan must be presented for human approval before implementation.

## Stop and clarify

Pause for a focused question if scope, tier, feature classification, or a material requirement cannot be resolved from the user's input and project context. Do not mark an assumption as confirmed.
