import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { assetsDir, coreRuleIds, coreSkillIds } from "../../src/core/resources.js";

describe("packaged resources", () => {
  it("includes the required canonical assets and excludes the repository finder", async () => {
    const required = [
      "templates/sdd/project/FEATURES.md",
      "templates/rules/core/AGENTS.md.tmpl",
      "templates/mcp-starters/typescript/src/server.ts",
      "templates/mcp-starters/python/src/mcp_server_starter/server.py",
      "registry/skills.registry.json",
      "registry/packs.registry.json",
      "registry/schemas/skills-registry.schema.json",
      "registry/schemas/packs-registry.schema.json",
      "registry/schemas/sdd-manifest.schema.json",
      "docs/agent-adapters.md",
      ...coreRuleIds.map((id) => `.agents/rules/${id}.md`),
      ...coreSkillIds.map((id) => `skills/${id}/SKILL.md`)
    ];

    for (const relativePath of required) {
      await expect(stat(path.join(assetsDir(), relativePath))).resolves.toBeTruthy();
    }
    await expect(stat(path.join(assetsDir(), "skills/find-skills/SKILL.md"))).rejects.toThrow();

    const packageJson = JSON.parse(await readFile(new URL("../../package.json", import.meta.url), "utf8"));
    expect(packageJson.files).toContain("assets");
  });
});
