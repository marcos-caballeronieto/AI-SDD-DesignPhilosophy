import { readFile } from "node:fs/promises";
import path from "node:path";

const chunks = [];
for await (const chunk of process.stdin) {
  chunks.push(chunk);
}

const hookInput = JSON.parse(Buffer.concat(chunks).toString("utf8"));
const workspaces = [];
const failures = [];

if (hookInput.workspacePaths !== undefined && !Array.isArray(hookInput.workspacePaths)) {
  failures.push("The workspacePaths hook input must be an array.");
} else if (Array.isArray(hookInput.workspacePaths)) {
  for (const workspace of hookInput.workspacePaths) {
    if (typeof workspace !== "string" || workspace.length === 0) {
      failures.push("The workspacePaths hook input must contain only non-empty paths.");
    } else {
      workspaces.push(workspace);
    }
  }
}

const canUseCwdFallback = hookInput.workspacePaths === undefined
  || (Array.isArray(hookInput.workspacePaths) && hookInput.workspacePaths.length === 0);

if (
  workspaces.length === 0
  && canUseCwdFallback
  && typeof hookInput.cwd === "string"
  && hookInput.cwd.length > 0
) {
  workspaces.push(hookInput.cwd);
}

if (workspaces.length === 0) {
  failures.push("No workspace path was provided; cannot check AGENTS.md.");
}

for (const workspace of workspaces) {
  const agentsPath = path.join(workspace, "AGENTS.md");
  let contents;

  try {
    contents = await readFile(agentsPath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") {
      failures.push(`AGENTS.md was not found at ${agentsPath}.`);
      continue;
    }

    throw error;
  }

  const lines = contents.length === 0 ? [] : contents.split(/\r\n|\n|\r/);
  if (lines[lines.length - 1] === "") {
    lines.pop();
  }

  if (lines.length >= 150) {
    failures.push(`${agentsPath} has ${lines.length} lines; the limit is fewer than 150.`);
  }
}

process.stdout.write("{}\n");
if (failures.length > 0) {
  process.stderr.write(`${failures.join("\n")}\n`);
  process.exitCode = 1;
}
