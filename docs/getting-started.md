# Create a Project with `sdd init`

This guide walks through creating a new SDD-ready project on Windows with the
repository's one-time bootstrap CLI.

## Requirements

- Windows
- Node.js 20 or newer
- npm
- A checkout of this repository

## Build the CLI

Set `$SddRepo` to the location of your checkout, then install dependencies and
build the CLI:

```powershell
$SddRepo = "C:\path\to\AI-SDD-DesignPhilosophy"
Set-Location "$SddRepo\cli"
npm ci
npm run build
```

## Choose the new project location

The CLI initializes the **current directory**. Create or choose a separate,
empty folder for the new project; for example:

```powershell
$ProjectPath = "C:\Projects\MyNewProject"
New-Item -ItemType Directory -Force -Path $ProjectPath | Out-Null
Set-Location $ProjectPath
```

Do not run `sdd init` from the source repository or its `cli` folder. The CLI
stops on conflicting files rather than overwriting them.

## Preview the initialization

Run a dry run to see what would be created without writing files:

```powershell
node "$SddRepo\cli\dist\index.js" init --mode mvp --tier standard --name "My New Project" --dry-run --yes
```

Review the printed plan. `--yes` accepts the final local-write plan; it does
not authorize third-party downloads.

## Initialize the project

Remove `--dry-run` to create the files:

```powershell
node "$SddRepo\cli\dist\index.js" init --mode mvp --tier standard --name "My New Project" --yes
```

The default setup is MVP mode with the Standard tier and no third-party
resources. Other choices include:

```powershell
# A concise MVP brief
node "$SddRepo\cli\dist\index.js" init --mode mvp --tier small --name "My New Project" --yes

# Start with a specific feature
node "$SddRepo\cli\dist\index.js" init --mode feature --tier standard --feature auth --name "My New Project" --yes
```

The `--feature` option is required with feature mode. The Heavy tier adds
architecture decision and risk/security planning documents.

## Continue in your coding agent

Initialization creates `AGENTS.md`, `sdd/FEATURES.md`, the selected SDD
documents under `sdd/`, installed core skills and rules, reusable templates,
MCP starter files, and `sdd.manifest.json`.

1. Open `$ProjectPath` in your coding agent.
2. Read the generated `AGENTS.md` and the selected SDD documents.
3. Define the scope and acceptance criteria before implementation. Standard
   and Heavy plans require human approval before implementation.
4. Continue using the generated files with your chosen agent; the CLI is a
   one-time bootstrapper and is not needed for day-to-day work.

For interactive prompts, third-party opt-in details, and the complete command
reference, see the [`sdd` CLI guide](../cli/README.md).
