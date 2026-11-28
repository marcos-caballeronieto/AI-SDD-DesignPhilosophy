---
name: systematic-debugging
description: Diagnose and resolve a reported failure using reproducible observations and tested hypotheses. Use for unexpected behavior, failing checks, errors, or regressions.
---

# Systematic Debugging

Use observable evidence to find the cause before changing code. Prefer the smallest correction that addresses the root cause and preserves intended behavior.

## Workflow

1. Characterize the failure: capture the exact error, inputs, environment, expected behavior, and observed behavior. Reproduce it when practical.
2. Inspect relevant instructions, recent changes, code paths, logs, and tests. Keep unrelated symptoms and pre-existing issues separate.
3. Form a small number of falsifiable hypotheses. Gather evidence that distinguishes them; do not patch based only on the first plausible explanation.
4. Trace the failure to its root cause. If evidence is insufficient, report what is known and request the missing information rather than presenting speculation as fact.
5. Make the smallest in-scope correction when implementation is requested or clearly implied. Add or update a focused regression test when practical.
6. Run the narrowest relevant test or check, then any directly necessary verification. Report exact commands and outcomes; do not hide failed checks.

## Output

Explain the observed failure, root cause and evidence, changes made (if any), regression protection, verification results, and remaining uncertainty. If a fix was not requested, provide a diagnosis and proposed next step without modifying files.

Stop before destructive or external actions, or when a hypothesis would require a materially broader change than requested.
