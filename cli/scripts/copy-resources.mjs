import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const cliDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(cliDir, "..");
const assetDir = path.join(cliDir, "assets");

await rm(assetDir, { recursive: true, force: true });
await mkdir(assetDir, { recursive: true });

const copies = [
  ["templates/sdd", "templates/sdd"],
  ["templates/rules/core/AGENTS.md.tmpl", "templates/rules/core/AGENTS.md.tmpl"],
  ["templates/mcp-starters", "templates/mcp-starters"],
  [".agents/rules", ".agents/rules"],
  ["skills", "skills"],
  ["registry/skills.registry.json", "registry/skills.registry.json"],
  ["registry/packs.registry.json", "registry/packs.registry.json"],
  ["registry/schemas/skills-registry.schema.json", "registry/schemas/skills-registry.schema.json"],
  ["registry/schemas/packs-registry.schema.json", "registry/schemas/packs-registry.schema.json"],
  ["registry/schemas/sdd-manifest.schema.json", "registry/schemas/sdd-manifest.schema.json"],
  ["docs/agent-adapters.md", "docs/agent-adapters.md"]
];

for (const [source, target] of copies) {
  await cp(path.join(repoRoot, source), path.join(assetDir, target), {
    recursive: true,
    force: true,
    errorOnExists: false,
    dereference: true,
    filter: (sourcePath) => {
      const name = path.basename(sourcePath);
      return !["node_modules", ".venv", "dist", ".mypy_cache", ".pytest_cache", "__pycache__"].includes(name);
    }
  });
}
