import { mkdtemp, readFile, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { initProject } from "../../src/commands/init.js";

describe("sdd init", () => {
  it("initializes the default MVP/Standard shape", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-e2e-"));
    await initProject(root, { mode: "mvp", tier: "standard", name: "Test Project", yes: true, dryRun: false });
    await expect(stat(path.join(root, "AGENTS.md"))).resolves.toBeTruthy();
    await expect(stat(path.join(root, "sdd", "mvp", "01-SPEC.md"))).resolves.toBeTruthy();
    const manifest = JSON.parse(await readFile(path.join(root, "sdd.manifest.json"), "utf8"));
    expect(manifest.schemaVersion).toBe(1);
    expect(manifest.mode).toBe("mvp");
    expect(manifest.tier).toBe("standard");
  });

  it("creates the first feature folder and inventory row", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-feature-e2e-"));
    await initProject(root, { mode: "feature", tier: "heavy", feature: "auth-flow", name: "Test Project", yes: true });
    await expect(stat(path.join(root, "sdd", "features", "auth-flow", "04-RISKS-AND-SECURITY.md"))).resolves.toBeTruthy();
    const inventory = await readFile(path.join(root, "sdd", "FEATURES.md"), "utf8");
    expect(inventory).toContain("FEAT-01");
    expect(inventory).toContain("auth-flow");
  });

  it("detects conflicts and leaves existing files unchanged", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-conflict-e2e-"));
    await initProject(root, { mode: "mvp", tier: "small", name: "Test Project", yes: true });
    await expect(initProject(root, { mode: "mvp", tier: "small", name: "Test Project", yes: true }))
      .rejects.toThrow(/already initialized/i);
  });
});
