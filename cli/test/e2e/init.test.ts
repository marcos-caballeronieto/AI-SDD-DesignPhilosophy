import { mkdtemp, readFile, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const promptMocks = vi.hoisted(() => ({
  promptProjectName: vi.fn(),
  promptMode: vi.fn(),
  promptTier: vi.fn(),
  promptFeatureSlug: vi.fn(),
  promptThirdParty: vi.fn(),
  promptConfirm: vi.fn()
}));

vi.mock("../../src/ui/prompts.js", () => promptMocks);

import { initProject } from "../../src/commands/init.js";

describe("sdd init", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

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

  it("continues first-party initialization when third-party content is declined", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-decline-third-party-"));
    const stdinDescriptor = Object.getOwnPropertyDescriptor(process.stdin, "isTTY");
    const stdoutDescriptor = Object.getOwnPropertyDescriptor(process.stdout, "isTTY");
    const fetchMock = vi.fn();
    Object.defineProperty(process.stdin, "isTTY", { configurable: true, value: true });
    Object.defineProperty(process.stdout, "isTTY", { configurable: true, value: true });
    vi.stubGlobal("fetch", fetchMock);
    promptMocks.promptProjectName.mockResolvedValue("Test Project");
    promptMocks.promptMode.mockResolvedValue("mvp");
    promptMocks.promptTier.mockResolvedValue("small");
    promptMocks.promptThirdParty.mockResolvedValue(["anthropic.frontend-design"]);
    promptMocks.promptConfirm.mockResolvedValueOnce(false).mockResolvedValueOnce(true);

    try {
      await initProject(root, {});
    } finally {
      if (stdinDescriptor) Object.defineProperty(process.stdin, "isTTY", stdinDescriptor);
      else delete (process.stdin as NodeJS.ReadStream & { isTTY?: boolean }).isTTY;
      if (stdoutDescriptor) Object.defineProperty(process.stdout, "isTTY", stdoutDescriptor);
      else delete (process.stdout as NodeJS.WriteStream & { isTTY?: boolean }).isTTY;
      vi.unstubAllGlobals();
    }

    expect(fetchMock).not.toHaveBeenCalled();
    await expect(stat(path.join(root, ".agents", "skills", "sdd-interview-and-spec", "SKILL.md"))).resolves.toBeTruthy();
    await expect(stat(path.join(root, ".agents", "skills", "anthropic.frontend-design"))).rejects.toThrow();
    const manifest = JSON.parse(await readFile(path.join(root, "sdd.manifest.json"), "utf8"));
    expect(manifest.components.skills).not.toContain("anthropic.frontend-design");
  });
});
