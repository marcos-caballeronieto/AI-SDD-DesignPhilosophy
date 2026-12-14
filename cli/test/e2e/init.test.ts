import * as childProcess from "node:child_process";
import { mkdtemp, readFile, readdir, stat, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { validateManifest } from "../../src/core/manifest.js";
import { readJson, Tier, tierFiles } from "../../src/core/resources.js";

const promptMocks = vi.hoisted(() => ({
  promptProjectName: vi.fn(),
  promptMode: vi.fn(),
  promptTier: vi.fn(),
  promptFeatureSlug: vi.fn(),
  promptThirdParty: vi.fn(),
  promptConfirm: vi.fn()
}));

vi.mock("../../src/ui/prompts.js", () => promptMocks);
vi.mock("node:child_process", () => ({
  spawn: vi.fn(),
  spawnSync: vi.fn(),
  exec: vi.fn(),
  execSync: vi.fn(),
  execFile: vi.fn(),
  execFileSync: vi.fn(),
  fork: vi.fn()
}));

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
    const agents = await readFile(path.join(root, "AGENTS.md"), "utf8");
    const agentLines = agents.split(/\r?\n/);
    expect(agentLines.length).toBeLessThan(150);
    const pointers = [...agents.matchAll(/^- `([^`]+)`/gm)].map((match) => match[1]);
    expect(pointers.length).toBeGreaterThan(0);
    for (const pointer of pointers) {
      await expect(stat(path.join(root, pointer))).resolves.toBeTruthy();
    }
    const manifest = JSON.parse(await readFile(path.join(root, "sdd.manifest.json"), "utf8"));
    expect(manifest.schemaVersion).toBe(1);
    expect(manifest.mode).toBe("mvp");
    expect(manifest.tier).toBe("standard");
    await expect(validateManifest(manifest)).resolves.toBeUndefined();
    await assertManifestTargetsExist(root, manifest);
    const targets = new Set(manifest.managedFiles.map((file: { target: string }) => file.target));
    expect(targets).toContain(".agents/skills/sdd-interview-and-spec/SKILL.md");
    expect(targets).toContain(".agents/rules/sdd-gates.md");
    expect(targets).toContain("templates/sdd/standard/01-SPEC.md");
    expect(targets).toContain("templates/mcp-starters/typescript/src/server.ts");
  });

  it("creates the first feature folder and inventory row", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-feature-e2e-"));
    await initProject(root, { mode: "feature", tier: "heavy", feature: "auth-flow", name: "Test Project", yes: true });
    await expect(stat(path.join(root, "sdd", "features", "auth-flow", "04-RISKS-AND-SECURITY.md"))).resolves.toBeTruthy();
    const inventory = await readFile(path.join(root, "sdd", "FEATURES.md"), "utf8");
    expect(inventory).toContain("FEAT-01");
    expect(inventory).toContain("auth-flow");
    const manifest = JSON.parse(await readFile(path.join(root, "sdd.manifest.json"), "utf8"));
    await expect(validateManifest(manifest)).resolves.toBeUndefined();
    await assertManifestTargetsExist(root, manifest);
    const targets = new Set(manifest.managedFiles.map((file: { target: string }) => file.target));
    expect(targets).toContain("sdd/features/auth-flow/04-RISKS-AND-SECURITY.md");
    expect(targets).toContain("sdd/features/auth-flow/ADRS/000-template.md");
  });

  it.each([
    { mode: "mvp", tier: "small" },
    { mode: "mvp", tier: "standard" },
    { mode: "mvp", tier: "heavy" },
    { mode: "feature", tier: "small" },
    { mode: "feature", tier: "standard" },
    { mode: "feature", tier: "heavy" }
  ] as const)("creates exact $mode/$tier documents and retains authoring placeholders", async ({ mode, tier }) => {
    const root = await mkdtemp(path.join(os.tmpdir(), `sdd-${mode}-${tier}-`));
    const feature = mode === "feature" ? "session-flow" : undefined;
    await initProject(root, { mode, tier, feature, name: "Test Project", yes: true });

    const documentRoot = mode === "mvp"
      ? path.join(root, "sdd", "mvp")
      : path.join(root, "sdd", "features", feature!);
    const expectedDocuments = tierFiles(tier as Tier).sort();
    const actualDocuments = (await listFilesRecursively(documentRoot)).sort();
    expect(actualDocuments).toEqual(expectedDocuments);

    const documentContents = await Promise.all(expectedDocuments.map((file) =>
      readFile(path.join(documentRoot, file), "utf8")
    ));
    expect(documentContents.some((content) => content.includes("{{"))).toBe(true);

    const inventory = await readFile(path.join(root, "sdd", "FEATURES.md"), "utf8");
    if (mode === "feature") {
      expect(inventory).toContain("| FEAT-01 | Session Flow | planned | speccing | None |");
      expect(inventory).toContain(`[session-flow](./features/session-flow/)`);
    } else {
      expect(inventory).not.toContain("FEAT-{{NUMBER}}");
    }

    const manifest = JSON.parse(await readFile(path.join(root, "sdd.manifest.json"), "utf8"));
    expect(manifest.mode).toBe(mode);
    expect(manifest.tier).toBe(tier);
    await expect(validateManifest(manifest)).resolves.toBeUndefined();
    await assertManifestTargetsExist(root, manifest);
  });

  it("detects conflicts and leaves existing files unchanged", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-conflict-e2e-"));
    const original = "project-owned";
    await writeFile(path.join(root, "AGENTS.md"), original);
    await expect(initProject(root, { mode: "mvp", tier: "small", name: "Test Project", yes: true }))
      .rejects.toThrow(/destination paths already exist/i);
    expect(await readFile(path.join(root, "AGENTS.md"), "utf8")).toBe(original);
    expect(await readdir(root)).toEqual(["AGENTS.md"]);
  });

  it("treats a malformed existing manifest as a conflict without replacing it", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-malformed-manifest-"));
    const original = "{ not valid json";
    await writeFile(path.join(root, "sdd.manifest.json"), original);
    await expect(initProject(root, { mode: "mvp", tier: "small", name: "Test Project", yes: true }))
      .rejects.toThrow(/already initialized/i);
    expect(await readFile(path.join(root, "sdd.manifest.json"), "utf8")).toBe(original);
    expect(await readdir(root)).toEqual(["sdd.manifest.json"]);
  });

  it("leaves the project unchanged during dry-run", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-dry-run-"));
    await initProject(root, { mode: "mvp", tier: "small", name: "Test Project", yes: true, dryRun: true });
    expect(await readdir(root)).toEqual([]);
  });

  it("rejects traversal slugs and unsafe project names before writing", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-invalid-input-"));
    await expect(initProject(root, {
      mode: "feature",
      tier: "small",
      feature: "../outside",
      name: "Test Project",
      yes: true
    })).rejects.toThrow(/invalid feature slug/i);
    await expect(initProject(root, {
      mode: "mvp",
      tier: "small",
      name: "../outside",
      yes: true
    })).rejects.toThrow(/invalid project name/i);
    expect(await readdir(root)).toEqual([]);
  });

  it("leaves the project unchanged when final interactive confirmation is declined", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-cancelled-"));
    const terminal = setInteractiveTerminal();
    promptMocks.promptProjectName.mockResolvedValue("Test Project");
    promptMocks.promptMode.mockResolvedValue("mvp");
    promptMocks.promptTier.mockResolvedValue("small");
    promptMocks.promptThirdParty.mockResolvedValue([]);
    promptMocks.promptConfirm.mockResolvedValue(false);
    try {
      await expect(initProject(root, {})).rejects.toThrow(/cancelled/i);
    } finally {
      terminal.restore();
    }
    expect(await readdir(root)).toEqual([]);
  });

  it("never starts subprocesses during success or representative failure paths", async () => {
    const subprocessSpies = [
      childProcess.spawn,
      childProcess.spawnSync,
      childProcess.exec,
      childProcess.execSync,
      childProcess.execFile,
      childProcess.execFileSync,
      childProcess.fork
    ];
    const successRoot = await mkdtemp(path.join(os.tmpdir(), "sdd-no-subprocess-success-"));
    const invalidRoot = await mkdtemp(path.join(os.tmpdir(), "sdd-no-subprocess-invalid-"));
    const conflictRoot = await mkdtemp(path.join(os.tmpdir(), "sdd-no-subprocess-conflict-"));
    const fetchFailureRoot = await mkdtemp(path.join(os.tmpdir(), "sdd-no-subprocess-fetch-"));
    const writeFailureRoot = await mkdtemp(path.join(os.tmpdir(), "sdd-no-subprocess-write-"));

    try {
      await initProject(successRoot, { mode: "mvp", tier: "small", name: "Test Project", yes: true });
      await expect(initProject(invalidRoot, {
        mode: "mvp",
        tier: "small",
        name: "../invalid",
        yes: true
      })).rejects.toThrow(/invalid project name/i);

      await writeFile(path.join(conflictRoot, "AGENTS.md"), "project-owned");
      await expect(initProject(conflictRoot, {
        mode: "mvp",
        tier: "small",
        name: "Test Project",
        yes: true
      })).rejects.toThrow(/destination paths already exist/i);

      const registry = await readJson<{ skills: TestCatalogSkill[] }>("registry/skills.registry.json");
      const skill = registry.skills.find((entry) => entry.id === "anthropic.frontend-design")!;
      vi.stubGlobal("fetch", vi.fn(async () => {
        throw new Error("mock network failure");
      }));
      await expect(initProject(fetchFailureRoot, {
        mode: "mvp",
        tier: "small",
        name: "Test Project",
        skill: [skill.id],
        fetchThirdParty: true,
        yes: true
      })).rejects.toThrow(/mock network failure/i);
      vi.unstubAllGlobals();

      await writeFile(path.join(writeFailureRoot, ".agents"), "project-owned");
      await expect(initProject(writeFailureRoot, {
        mode: "mvp",
        tier: "small",
        name: "Test Project",
        yes: true
      })).rejects.toThrow();

      for (const spy of subprocessSpies) expect(spy).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("rejects destination paths that pass through a symlink", async ({ skip }) => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-symlink-root-"));
    const outside = await mkdtemp(path.join(os.tmpdir(), "sdd-symlink-outside-"));
    const linkPath = path.join(root, "sdd");
    try {
      await symlink(outside, linkPath, "junction");
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === "EPERM" || code === "EACCES" || code === "ENOTSUP") {
        skip("This Windows environment does not permit creating a directory symlink.");
      }
      throw error;
    }

    await expect(initProject(root, { mode: "mvp", tier: "small", name: "Test Project", yes: true }))
      .rejects.toThrow(/symlink/i);
    expect(await readdir(outside)).toEqual([]);
  });

  it("continues first-party initialization when third-party content is declined", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-decline-third-party-"));
    const terminal = setInteractiveTerminal();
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
      terminal.restore();
      vi.unstubAllGlobals();
    }

    expect(fetchMock).not.toHaveBeenCalled();
    await expect(stat(path.join(root, ".agents", "skills", "sdd-interview-and-spec", "SKILL.md"))).resolves.toBeTruthy();
    await expect(stat(path.join(root, ".agents", "skills", "anthropic.frontend-design"))).rejects.toThrow();
    const manifest = JSON.parse(await readFile(path.join(root, "sdd.manifest.json"), "utf8"));
    expect(manifest.components.skills).not.toContain("anthropic.frontend-design");
  });

  it("does not make network requests by default or without explicit authorization", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-no-third-party-network-"));
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    try {
      await initProject(root, { mode: "mvp", tier: "small", name: "Test Project", yes: true });
      await expect(initProject(root, {
        mode: "mvp",
        tier: "small",
        name: "Test Project",
        skill: ["anthropic.frontend-design"],
        yes: true
      })).rejects.toThrow(/requires --fetch-third-party/i);
    } finally {
      vi.unstubAllGlobals();
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fetches only the catalog-pinned skill and preserves its declared external license", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-pinned-skill-"));
    const registry = await readJson<{ skills: TestCatalogSkill[] }>("registry/skills.registry.json");
    const skill = registry.skills.find((entry) => entry.id === "trailofbits.agentic-actions-auditor");
    expect(skill?.licenseFile).toBe("LICENSE");
    const mock = createGitHubMock([skill!]);
    const events: string[] = [];
    const fetchImplementation = mock.fetch.getMockImplementation()!;
    mock.fetch.mockImplementation(async (input, init) => {
      events.push("fetch");
      return fetchImplementation(input, init);
    });
    const log = vi.spyOn(console, "log").mockImplementation((...args) => {
      events.push(`log:${args.join(" ")}`);
    });
    vi.stubGlobal("fetch", mock.fetch);
    try {
      await initProject(root, {
        mode: "mvp",
        tier: "small",
        name: "Test Project",
        skill: [skill!.id],
        fetchThirdParty: true,
        yes: true
      });
    } finally {
      vi.unstubAllGlobals();
      log.mockRestore();
    }

    expect(mock.requests[0]).toBe(
      `https://api.github.com/repos/trailofbits/skills/git/trees/${skill!.source.commit}?recursive=1`
    );
    expect(events.indexOf(`log:  Publisher: Trail of Bits`)).toBeLessThan(events.indexOf("fetch"));
    expect(events.indexOf(`log:  License: ${skill!.license}`)).toBeLessThan(events.indexOf("fetch"));
    expect(events.indexOf(`log:  Source: ${skill!.source.repository}@${skill!.source.commit}/${skill!.source.directory}`))
      .toBeLessThan(events.indexOf("fetch"));
    expect(mock.requests.every((url) => new URL(url).hostname === "api.github.com")).toBe(true);
    expect(mock.requests.every((url) => url.includes(skill!.source.commit) || url.includes("/git/blobs/"))).toBe(true);
    expect(await readFile(path.join(root, ".agents", "skills", skill!.id, "SKILL.md"), "utf8"))
      .toContain(`Mock skill ${skill!.id}`);
    expect(await readFile(path.join(root, ".agents", "skills", skill!.id, "LICENSE"), "utf8"))
      .toBe(`License for ${skill!.id}`);
    const manifest = JSON.parse(await readFile(path.join(root, "sdd.manifest.json"), "utf8"));
    expect(manifest.components.skills).toContain(skill!.id);
    expect(manifest.managedFiles).toContainEqual(expect.objectContaining({
      source: `${skill!.source.repository}@${skill!.source.commit}/${skill!.source.directory}/SKILL.md`,
      target: `.agents/skills/${skill!.id}/SKILL.md`,
      kind: "skill"
    }));
    expect(manifest.managedFiles).toContainEqual(expect.objectContaining({
      source: `${skill!.source.repository}@${skill!.source.commit}/${skill!.licenseFile}`,
      target: `.agents/skills/${skill!.id}/LICENSE`,
      kind: "skill"
    }));
  });

  it("expands a bundle using the commits pinned in both registries", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-pinned-bundle-"));
    const packs = await readJson<{ packs: Array<{ id: string; skills: Array<{ id: string }> }> }>("registry/packs.registry.json");
    const pack = packs.packs.find((entry) => entry.id === "frontend-web");
    const registry = await readJson<{ skills: TestCatalogSkill[] }>("registry/skills.registry.json");
    const selected = pack!.skills.map((item) => registry.skills.find((entry) => entry.id === item.id)!);
    const mock = createGitHubMock(selected);
    vi.stubGlobal("fetch", mock.fetch);
    try {
      await initProject(root, {
        mode: "mvp",
        tier: "small",
        name: "Test Project",
        bundle: [pack!.id],
        fetchThirdParty: true,
        yes: true
      });
    } finally {
      vi.unstubAllGlobals();
    }

    const manifest = JSON.parse(await readFile(path.join(root, "sdd.manifest.json"), "utf8"));
    for (const skill of selected) {
      expect(manifest.components.skills).toContain(skill.id);
      expect(mock.requests).toContain(
        `https://api.github.com/repos/${new URL(skill.source.repository).pathname.slice(1)}/git/trees/${skill.source.commit}?recursive=1`
      );
      await expect(stat(path.join(root, ".agents", "skills", skill.id, "SKILL.md"))).resolves.toBeTruthy();
    }
  });

  it.each([
    {
      label: "redirects",
      options: { treeStatus: 302 },
      expected: /HTTP 302/i,
      requests: 1
    },
    {
      label: "oversized files",
      options: { treeModifier: (tree: MockTreeEntry[]) => tree.map((entry) => ({ ...entry, size: 2 * 1024 * 1024 + 1 })) },
      expected: /larger than 2 MiB/i,
      requests: 1
    },
    {
      label: "oversized total payloads",
      options: {
        treeModifier: (tree: MockTreeEntry[]) => [
          ...tree,
          ...Array.from({ length: 6 }, (_, index) => ({
            ...tree[0],
            path: `${tree[0].path}.copy-${index}`,
            size: 1_800_000
          }))
        ]
      },
      expected: /exceeds the 10 MiB total limit/i,
      requests: 1
    },
    {
      label: "more than 200 files",
      options: {
        treeModifier: (tree: MockTreeEntry[]) => Array.from({ length: 201 }, (_, index) => ({
          ...tree[0],
          path: `${tree[0].path}.copy-${index}`
        }))
      },
      expected: /exceeds the 200-file limit/i,
      requests: 1
    },
    {
      label: "symlink entries",
      options: { treeModifier: (tree: MockTreeEntry[]) => tree.map((entry) => ({ ...entry, mode: "120000" })) },
      expected: /symlink|non-regular file/i,
      requests: 1
    },
    {
      label: "mismatched blob revisions",
      options: { blobShaMismatch: true },
      expected: /did not match the pinned SHA/i,
      requests: 2
    },
    {
      label: "network failures",
      options: { fetchError: new Error("mock network failure") },
      expected: /mock network failure/i,
      requests: 1
    }
  ])("rejects third-party $label without writing project files", async ({ options, expected, requests }) => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-rejected-third-party-"));
    const registry = await readJson<{ skills: TestCatalogSkill[] }>("registry/skills.registry.json");
    const skill = registry.skills.find((entry) => entry.id === "anthropic.frontend-design")!;
    const mock = createGitHubMock([skill], options);
    vi.stubGlobal("fetch", mock.fetch);
    try {
      await expect(initProject(root, {
        mode: "mvp",
        tier: "small",
        name: "Test Project",
        skill: [skill.id],
        fetchThirdParty: true,
        yes: true
      })).rejects.toThrow(expected);
    } finally {
      vi.unstubAllGlobals();
    }
    expect(mock.requests).toHaveLength(requests);
    expect(await readdir(root)).toEqual([]);
  });
});

interface TestCatalogSkill {
  id: string;
  source: { repository: string; commit: string; directory: string };
  licenseFile?: string;
}

interface MockTreeEntry {
  path: string;
  mode: string;
  type: string;
  sha: string;
  size: number;
}

interface GitHubMockOptions {
  treeStatus?: number;
  treeModifier?: (tree: MockTreeEntry[]) => MockTreeEntry[];
  blobShaMismatch?: boolean;
  fetchError?: Error;
}

function createGitHubMock(skills: TestCatalogSkill[], options: GitHubMockOptions = {}) {
  const requests: string[] = [];
  const trees = new Map<string, MockTreeEntry[]>();
  const blobs = new Map<string, Buffer>();
  let nextBlob = 1;
  const addBlob = (tree: MockTreeEntry[], filePath: string, content: string): void => {
    const sha = nextBlob.toString(16).padStart(40, "0");
    nextBlob += 1;
    const buffer = Buffer.from(content);
    blobs.set(sha, buffer);
    tree.push({ path: filePath, mode: "100644", type: "blob", sha, size: buffer.length });
  };

  for (const skill of skills) {
    const repositoryPath = new URL(skill.source.repository).pathname.replace(/^\/|\/$/g, "");
    const key = `${repositoryPath}/${skill.source.commit}`;
    const tree: MockTreeEntry[] = [];
    addBlob(tree, `${skill.source.directory}/SKILL.md`, `Mock skill ${skill.id}`);
    addBlob(tree, `${skill.source.directory}/references/guide.md`, `Reference for ${skill.id}`);
    if (skill.licenseFile) addBlob(tree, skill.licenseFile, `License for ${skill.id}`);
    trees.set(key, options.treeModifier ? options.treeModifier(tree) : tree);
  }

  const fetch = vi.fn(async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = new URL(String(input));
    requests.push(url.href);
    if (options.fetchError) throw options.fetchError;
    if (url.pathname.includes("/git/trees/")) {
      if (options.treeStatus) {
        return new Response(JSON.stringify({ message: "mock status" }), {
          status: options.treeStatus,
          headers: { location: "https://untrusted.invalid/tree" }
        });
      }
      const key = url.pathname.split("/git/trees/")[0].replace(/^\/repos\//, "") +
        "/" + url.pathname.split("/git/trees/")[1];
      return new Response(JSON.stringify({ truncated: false, tree: trees.get(key) }), { status: 200 });
    }
    const blobSha = url.pathname.split("/").pop() ?? "";
    const blob = blobs.get(blobSha);
    if (!blob) return new Response(JSON.stringify({ message: "unknown blob" }), { status: 404 });
    return new Response(JSON.stringify({
      sha: options.blobShaMismatch ? "f".repeat(40) : blobSha,
      encoding: "base64",
      content: blob.toString("base64")
    }), { status: 200 });
  });
  return { fetch, requests };
}

async function assertManifestTargetsExist(root: string, manifest: { managedFiles: Array<{ target: string }> }): Promise<void> {
  for (const file of manifest.managedFiles) {
    await expect(stat(path.join(root, file.target))).resolves.toBeTruthy();
  }
}

async function listFilesRecursively(directory: string, prefix = ""): Promise<string[]> {
  const files: string[] = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relative = path.join(prefix, entry.name).replace(/\\/g, "/");
    if (entry.isDirectory()) files.push(...await listFilesRecursively(path.join(directory, entry.name), relative));
    else if (entry.isFile()) files.push(relative);
  }
  return files;
}

function setInteractiveTerminal(): { restore: () => void } {
  const stdinDescriptor = Object.getOwnPropertyDescriptor(process.stdin, "isTTY");
  const stdoutDescriptor = Object.getOwnPropertyDescriptor(process.stdout, "isTTY");
  Object.defineProperty(process.stdin, "isTTY", { configurable: true, value: true });
  Object.defineProperty(process.stdout, "isTTY", { configurable: true, value: true });
  return {
    restore: () => {
      if (stdinDescriptor) Object.defineProperty(process.stdin, "isTTY", stdinDescriptor);
      else delete (process.stdin as NodeJS.ReadStream & { isTTY?: boolean }).isTTY;
      if (stdoutDescriptor) Object.defineProperty(process.stdout, "isTTY", stdoutDescriptor);
      else delete (process.stdout as NodeJS.WriteStream & { isTTY?: boolean }).isTTY;
    }
  };
}
