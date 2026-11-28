# Security

## Activate when

The task involves authentication, authorization, input handling, secrets, sensitive data, trust boundaries, external integrations, or security-relevant dependencies or configuration.

## Guidance

- Consider trust boundaries, input validation, access control, and sensitive-data handling that are directly relevant to the change.
- Never place plaintext credentials or secrets in source code, logs, examples, or generated configuration. Follow the project's documented secret-management patterns and use placeholders where appropriate.
- Prefer safe, least-privilege defaults. Ask before actions that expose data or modify external or remote state.
- Surface security concerns, assumptions, and limitations. Do not claim security guarantees based solely on agent review.
- For work requiring comprehensive threat modeling or rollback analysis, use the Heavy SDD tier and any available security skill. Do not imply those resources are installed when they are not.
