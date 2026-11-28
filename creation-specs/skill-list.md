# Third-Party Skills: Categorized Research

Research snapshot: **2026-11-28**. This document classifies the original leads, compares source-verified candidates, and records provisional recommendations. It is not an install manifest or an approved catalog. Nothing listed here has been installed or added to a registry.

The repository's seven first-party skills already cover SDD interviewing/planning, objective verification, review, debugging, security baseline, and MCP building, but do not include a standalone test-driven-development skill. Third-party additions should fill a concrete gap, not duplicate the core by default.

## Provisional shortlist

Scores use the rubric in [skills_spec.md](./rules_and_skills/skills_spec.md), in this order: signal-to-token efficiency, trigger clarity, measurable lift, maintenance/portability, safety. Scores are a reviewer assessment of the published sources, not results from an independent skill benchmark. Token figures are rough `SKILL.md` byte-size / 4 estimates; they exclude references, scripts, and other resources. Safety scores are not security audits.

| Category / trigger scope | Candidate, source trust, and pinned commit | License / estimated SKILL.md size | Scores (total) | Disposition |
| --- | --- | --- | --- | --- |
| UI/UX; designing or reshaping interfaces | [Anthropic `frontend-design`](https://github.com/anthropics/skills/tree/e4bb5d960d87126ff3b3a8af1a104b7db67560ba/skills/frontend-design) — official publisher source; commit `e4bb5d960d87126ff3b3a8af1a104b7db67560ba` | Apache-2.0 / ~2.3k tokens | 4/5/3/5/4 (21/25) | **Provisional recommendation** for projects that build or reshape UI. Clear trigger and portable design process; outcome quality remains subjective. |
| React/Next.js; writing, reviewing, or refactoring for performance | [Vercel `react-best-practices`](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/react-best-practices) — Vercel Engineering source; commit `5a37a6329fbad3666c3207392a6a7c0110e92efb` | MIT / ~1.8k tokens | 5/5/4/5/4 (23/25) | **Provisional recommendation only for React/Next.js projects.** Strong, prioritized guidance; belongs in a matching stack pack, not the universal core. |
| Security; auditing GitHub Actions that invoke AI agents | [Trail of Bits `agentic-actions-auditor`](https://github.com/trailofbits/skills/tree/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/agentic-actions-auditor/skills/agentic-actions-auditor) — Trail of Bits publisher source; commit `149d7b21f4067765b82e67029730b42d228ef4b4` | CC BY-SA 4.0 / ~5.4k tokens, plus references | 4/5/5/2/4 (20/25) | **Defer; conditional candidate** if a target project runs AI agents in GitHub Actions. High domain value, but specialized, resource-heavy, and share-alike licensing needs explicit review. |
| MCP; creating a custom server | [Microsoft `mcp-builder`](https://github.com/microsoft/skills/tree/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/skills/mcp-builder) — official Microsoft source; commit `47eb3888eb42aef074fcb617931bf6e5934e45d9` | MIT / ~3.0k tokens | 4/4/3/5/4 (20/25) | **Reference only for now.** Credible and covers TypeScript, Python, and C#/.NET, but substantially overlaps the existing first-party `build-custom-mcp` skill. |
| UI/UX; designing, building, reviewing, or fixing interfaces | [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/11ca2b3bdd555649f278ee348c32a9302b24dcf1/.claude/skills/ui-ux-pro-max) — community-maintained project; commit `11ca2b3bdd555649f278ee348c32a9302b24dcf1` | MIT / ~4.5k tokens for `SKILL.md`, plus searchable data and scripts | 4/4/4/4/3 (19/25) | **Defer pending script/resource review and a UI-focused trial.** Broad design coverage, but it is a skill-plus-tool/data package rather than a lightweight Markdown-only addition. |
| UI implementation; creating websites and running browser QA | [Taste Skill](https://github.com/Leonxlnx/taste-skill/tree/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill) — individual maintainer source; commit `952435f63acece7d2fcb4b4d3c1786c1c43603e0` | MIT / ~7.7k tokens for `SKILL.md`, plus scripts | 4/3/4/3/3 (17/25) | **Defer.** Offers concrete browser checks, but has a large, prescriptive prompt and requires Node 22+, a browser, and network access for image discovery. |
| Testing; implementing features or bug fixes with TDD | [Superpowers TDD](https://github.com/obra/superpowers/tree/22f0b463e7a5e579904dd6211a520321035526f7/skills/test-driven-development) — community-maintained skill suite; commit `22f0b463e7a5e579904dd6211a520321035526f7` | MIT / ~2.4k tokens for `SKILL.md`, plus references | 4/4/4/5/2 (19/25) | **Do not add as written.** Its TDD loop is clear, but it instructs agents to delete production code if the test-first sequence was not followed and to run the full suite for every change. That conflicts with preserving existing work and choosing project-appropriate verification. Selected TDD practices could be adapted later. |
| Skill discovery; finding or installing an ecosystem skill | [Vercel `find-skills`](https://github.com/vercel-labs/skills/tree/e7fd0e9e52f029fe87729d8185cb8caf7049f678/skills/find-skills) — official Vercel Labs source; commit `e7fd0e9e52f029fe87729d8185cb8caf7049f678` | MIT / ~1.4k tokens | 4/4/3/5/3 (19/25) | **Do not use as the catalog's admission mechanism.** It discovers and installs from a broad ecosystem; this project requires its own source review, immutable pin, and explicit selection before installation. |

### Recommendation summary

The strongest complementary candidates are Anthropic `frontend-design` for general UI work and Vercel `react-best-practices` for React/Next.js projects. Both remain **provisional**: neither is approved for the registry or installation. Trail of Bits' auditor is a later, conditional option. Superpowers TDD is relevant but should not be used as written; the other candidates are useful references or tools, but do not currently justify a catalog entry.

### Proposed admission bar — awaiting approval

Before populating the external catalog, consider requiring **at least 20/25 overall and at least 4/5 for safety**, with no unresolved critical safety or licensing concern. This is a proposal, not an adopted policy. Meeting the score does not authorize installation: the user must still select the specific pinned entry.

## Original leads, organized by type

### SDD, testing, review, and debugging

- **Superpowers** — source-reviewed above. Its TDD skill addresses a real gap, but its deletion and full-suite directives conflict with repository policy; retain as a reference unless a tailored version is reviewed.
- **Elephant-Goldfish Model (EGM)** — [Google-hosted repository, commit `46933754e63c0424daa9c270d7e0734245d79560`](https://github.com/google/elephant-goldfish-model/tree/46933754e63c0424daa9c270d7e0734245d79560). An Apache-2.0 multi-agent review workflow, not an officially supported Google product. It requires fresh-context subagents, personas, and plugin-specific setup; defer unless that orchestration is specifically needed.
- **“Claude Code setup”** — no exact third-party skill/source was identified from this name. Prefer [Claude Code's official skills documentation](https://code.claude.com/docs/en/skills) for product setup; it is documentation, not a portable skill.

### Security

- **Trail of Bits `agentic-actions-auditor`** — source-reviewed above; relevant only to workflows that invoke AI coding agents. Its CC BY-SA 4.0 terms and supporting resources must be reviewed before redistribution.
- **Security skills generally** — the first-party `security-baseline` already covers universal guidance. Add a third-party security skill only for a named tool, framework, or threat class that the baseline does not address.

### Agent workflow and productivity

- **Ponytail** — [DietrichGebert/ponytail, release commit `7801d061243d7b753bad0e0b3c057cd250b11755`](https://github.com/DietrichGebert/ponytail/tree/7801d061243d7b753bad0e0b3c057cd250b11755), MIT. A broad agent prompt/plugin with multiple commands and adapters, not just one narrowly triggered skill; overlaps project-wide rules and core skills. Do not adopt as a bundle without a separate conflict review.
- **“Skill finder”** — identified as Vercel's `find-skills`, reviewed above. It is a discovery/install helper, not a source-vetting policy.
- **Unslop** — [theclaymethod/unslop, commit `0f4a07f5ca8bb400b4d4450b00d67c6e4a30b85a`](https://github.com/theclaymethod/unslop/tree/0f4a07f5ca8bb400b4d4450b00d67c6e4a30b85a), MIT. A narrow prose-editing/audit skill, not an engineering workflow skill; consider only if editorial work becomes a recurring need.

### Context and token efficiency

- **“Graphiphy” → likely Graphify** — [Graphify-Labs/graphify, commit `ac8bbb678011b7c71c50597835259057d9f92ae4`](https://github.com/Graphify-Labs/graphify/tree/ac8bbb678011b7c71c50597835259057d9f92ae4), Apache-2.0. A CLI plus skill that builds a persistent code/document graph; AST extraction is local, while semantic extraction can call a model. Optional hooks and generated graph data make this a tooling/integration evaluation, not a simple skill-catalog entry. Confirm this is the intended project before further assessment.
- **RTK (Rust Token Killer)** — [rtk-ai/rtk](https://github.com/rtk-ai/rtk), a CLI that rewrites/intercepts commands and compresses output; it is not a `SKILL.md` skill. Its README describes hooks/configuration changes and distinct Apache-2.0 and BUSL-1.1 components. Evaluate separately as a developer-tool integration, including Windows compatibility, permissions, and exact edition/license.

### UI/UX and design

- **UI/UX Pro Max** — source-reviewed above; substantial bundled design data and scripts mean its full installed footprint is larger than its `SKILL.md` estimate.
- **Taste Skill** — source-reviewed above; potentially useful for website implementation and browser QA, but its context and runtime requirements make it a poor default.
- **Anthropic `frontend-design`** — provisional general UI shortlist above.

### Integrations and MCP

- **Microsoft `mcp-builder`** — source-reviewed above; use as a comparison/reference because the repo already has a first-party custom-MCP skill.
- **Agent Reach** — [Panniantong/Agent-Reach, release commit `7a38047acf26a729cbb27851e3cb81639da86b29`](https://github.com/Panniantong/Agent-Reach/tree/7a38047acf26a729cbb27851e3cb81639da86b29), MIT. A multi-platform CLI/integration, not a portable skill. Some sources require browser sessions, cookies, or login. Assess under the MCP/integration supply-chain and credential policies, not the skill catalog.

## Research limits and next steps

- Sources were checked at pinned GitHub commits or release commits where recorded, as of the date above. Re-check source, maintenance, licensing, and pins immediately before any catalog decision.
- This was a source and metadata review only. No packages, scripts, skills, hooks, or plugins were installed or executed; no independent benchmark or full security audit was performed.
- `SKILL.md` token counts are rough byte-based estimates and exclude referenced content and executable resources.
- Confirm the proposed admission threshold, then select any exact candidate IDs for a reviewed catalog entry. Do not create a bundle or install anything until those decisions and the registry schema are approved.
