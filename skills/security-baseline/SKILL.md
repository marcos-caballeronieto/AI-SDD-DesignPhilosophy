---
name: security-baseline
description: Apply a focused security baseline to security-relevant changes and identify when deeper analysis is warranted. Use for changes involving trust boundaries, inputs, access, secrets, sensitive data, integrations, or security configuration.
---

# Security Baseline

Consider security in proportion to the change and support observations with repository evidence. This baseline does not guarantee security and is not a substitute for a separately requested security review.

## Workflow

1. Identify the relevant assets, trust boundaries, untrusted inputs, access controls, sensitive-data flows, external dependencies, and configuration touched by the change.
2. Check applicable validation, authorization, least-privilege, secret-handling, and error/logging behavior. Limit analysis to concerns relevant to the requested work.
3. Prefer safe defaults. Keep credentials out of source, logs, examples, and generated configuration; use documented secret-management patterns and placeholders.
4. Tie each finding or question to concrete evidence. Distinguish a confirmed vulnerability from a concern, missing control, or unverified assumption.
5. Recommend focused mitigations and verification. Do not weaken existing controls to make a check pass.
6. Escalate substantial threat modeling, sensitive architecture decisions, or rollback planning to the project's Heavy-tier security artifacts or a separately requested security review.

## Output and limits

Report relevant findings, mitigations or questions, evidence, and analysis limits. If no issue is found in the examined scope, say so without claiming the system is secure.

Ask before actions that expose sensitive data, change external state, or materially alter access boundaries. Do not infer that a security control exists merely because documentation describes it.
