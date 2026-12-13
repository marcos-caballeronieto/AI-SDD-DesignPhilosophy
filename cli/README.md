# `sdd` CLI

`sdd init` is a one-time bootstrapper for an existing or empty project. It copies portable SDD instructions, core skills and rules, tier templates, MCP starter templates, and an inventory manifest. After initialization, use the generated files with your chosen coding agent.

## Requirements

- Node.js 20 or newer
- npm
- Windows is the required verification platform; Linux and macOS checks are optional portability checks.

## Install from this package

```powershell
npm install
npm run build
node .\dist\index.js init --yes
```

The executable is named `sdd` when installed as a package:

```text
sdd init [--mode mvp|feature]
         [--tier small|standard|heavy]
         [--feature <slug>]
         [--name <project-name>]
         [--skill <id>]...
         [--bundle <id>]...
         [--fetch-third-party]
         [--dry-run]
         [--yes]
```

## Defaults

- Mode: `mvp`
- Tier: `standard`
- Third-party skills and bundles: none
- `--yes` accepts the final local-write plan but never authorizes third-party network access

Examples:

```powershell
node .\dist\index.js init --mode mvp --tier small --yes
node .\dist\index.js init --mode feature --tier heavy --feature auth --yes
node .\dist\index.js init --dry-run --yes
```

Feature mode requires `--feature <slug>` outside interactive collection.

To select options interactively, run `node .\dist\index.js init` in a terminal. The prompts let you choose the mode and tier; feature mode also asks for a feature slug. Alternatively, pass the values as flags, such as `--mode feature --tier heavy --feature auth --yes`.

On Windows, after building the CLI, double-click `sdd-init.bat`. It asks for the destination folder, then opens the interactive prompts. Enter a full folder path without surrounding quotes. The CLI will still stop rather than overwrite existing files.

## Optional third-party content

Third-party skills and bundles are not installed by default. Non-interactive use requires both a selection and explicit network authorization:

```powershell
node .\dist\index.js init --skill anthropic.frontend-design --fetch-third-party --yes
node .\dist\index.js init --bundle frontend-web --fetch-third-party --yes
```

Only exact catalog commit pins are fetched. Downloaded content is not executed. `--dry-run` never makes a network request.

In interactive mode, declining the final third-party fetch confirmation skips the selected optional content and continues with the first-party initialization.

## Generated structure

The initializer creates or adds:

- `AGENTS.md`
- `sdd/FEATURES.md`
- `sdd/mvp/` or `sdd/features/<slug>/`
- `.agents/rules/`
- `.agents/skills/`
- `templates/sdd/`
- `templates/mcp-starters/`
- `sdd.manifest.json`

Standard and Heavy plans require human approval before implementation. Existing files are never overwritten.
