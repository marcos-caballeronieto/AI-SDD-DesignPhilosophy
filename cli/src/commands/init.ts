import path from "node:path";
import { readdir, readFile, lstat } from "node:fs/promises";
import { printConflictPaths } from "../core/diagnostics.js";
import { applyStagedFiles, findConflicts, StagedFile } from "../core/file-operations.js";
import { ManagedFile, Manifest, validateManifest } from "../core/manifest.js";
import { rejectSymlinkEscape, validateFeatureSlug, validateRelativeTarget } from "../core/paths.js";
import { assetsDir, coreRuleIds, coreSkillIds, Mode, readJson, readText, Tier, tierFiles } from "../core/resources.js";
import { printPlan } from "../ui/change-summary.js";
import { promptConfirm, promptFeatureSlug, promptMode, promptProjectName, promptThirdParty, promptTier } from "../ui/prompts.js";

export interface InitOptions {
  mode?: Mode;
  tier?: Tier;
  feature?: string;
  name?: string;
  skill?: string[];
  bundle?: string[];
  fetchThirdParty?: boolean;
  dryRun?: boolean;
  yes?: boolean;
}

interface SkillRegistryEntry {
  id: string;
  name: string;
  role: string;
  targetProjectSelectable: boolean;
  publisher: string;
  sourceTrust: string;
  source: { repository: string; commit: string; directory: string };
  license: string;
  licenseFile?: string;
  licenseEvidence?: string;
  compatibility: string[];
  trigger: string;
  notes: string[];
}

interface SkillsRegistry {
  skills: SkillRegistryEntry[];
}

interface PackRegistryEntry {
  id: string;
  name: string;
  description: string;
  skills: Array<{ id: string; commit: string }>;
  compatibility: string[];
  selectionRationale: string;
}

interface PacksRegistry {
  packs: PackRegistryEntry[];
}

interface FetchedSkillFile {
  relativePath: string;
  content: Buffer;
  sourcePath?: string;
}

interface FetchedSkill {
  id: string;
  repository: string;
  commit: string;
  directory: string;
  files: FetchedSkillFile[];
}

interface GitTreeEntry {
  path: string;
  type: string;
  mode?: string;
  sha: string;
  size?: number;
}

export async function initProject(projectRoot: string, options: InitOptions): Promise<void> {
  const interactive = process.stdin.isTTY === true && process.stdout.isTTY === true &&
    !options.dryRun && !options.yes;
  let mode = options.mode;
  let tier = options.tier;
  let feature = options.feature;
  let projectName = options.name;

  if (!projectName) {
    const derived = path.basename(path.resolve(projectRoot));
    projectName = interactive ? await promptProjectName(derived) : derived;
  }
  if (!mode) mode = interactive ? await promptMode() : "mvp";
  if (!tier) tier = interactive ? await promptTier() : "standard";
  if (mode === "feature") {
    if (!feature) feature = interactive ? await promptFeatureSlug() : undefined;
    if (!feature) throw new Error("--feature <slug> is required in non-interactive feature mode.");
    validateFeatureSlug(feature);
  }
  validateProjectName(projectName);

  const skillRegistry = await readJson<SkillsRegistry>("registry/skills.registry.json");
  const packRegistry = await readJson<PacksRegistry>("registry/packs.registry.json");

  const selectedSkillIds = new Set(options.skill ?? []);
  const selectedBundleIds = new Set(options.bundle ?? []);
  const addBundleSkills = (bundleId: string): void => {
    const pack = packRegistry.packs.find((item) => item.id === bundleId);
    if (!pack) throw new Error(`Unknown bundle "${bundleId}". Choose an id from the packaged packs registry.`);
    for (const packSkill of pack.skills) {
      const catalogSkill = skillRegistry.skills.find((item) => item.id === packSkill.id);
      if (!catalogSkill || catalogSkill.source.commit !== packSkill.commit) {
        throw new Error(`Bundle "${bundleId}" pin for "${packSkill.id}" does not match the skills registry.`);
      }
      selectedSkillIds.add(packSkill.id);
    }
  };
  if (!interactive && selectedBundleIds.size === 0 && selectedSkillIds.size === 0 &&
      options.fetchThirdParty) {
    throw new Error("--fetch-third-party requires at least one --skill or --bundle selection.");
  }
  if (!interactive && (selectedSkillIds.size > 0 || selectedBundleIds.size > 0) && !options.fetchThirdParty) {
    throw new Error("Third-party selection requires --fetch-third-party to authorize network access.");
  }

  for (const bundleId of selectedBundleIds) {
    addBundleSkills(bundleId);
  }

  if (interactive && !options.skill?.length && !options.bundle?.length) {
    const choices = skillRegistry.skills
      .filter((item) => item.targetProjectSelectable)
      .map((item) => ({
        id: item.id,
        name: item.name,
        description: `${item.trigger} License: ${item.publisher} / ${item.license}.`
      }))
    choices.push(...packRegistry.packs.map((pack) => ({
      id: `bundle:${pack.id}`,
      name: pack.name,
      description: pack.description
    })));
    const selections = await promptThirdParty(choices);
    for (const selection of selections) {
      if (selection.startsWith("bundle:")) selectedBundleIds.add(selection.slice("bundle:".length));
      else selectedSkillIds.add(selection);
    }
  }

  for (const bundleId of selectedBundleIds) {
    addBundleSkills(bundleId);
  }

  for (const skillId of selectedSkillIds) {
    const skill = skillRegistry.skills.find((item) => item.id === skillId);
    if (!skill || skill.role !== "catalog" || !skill.targetProjectSelectable) {
      throw new Error(`Unknown or non-selectable third-party skill "${skillId}".`);
    }
  }

  const selectedSkills: SkillRegistryEntry[] = [...selectedSkillIds]
    .map((id) => skillRegistry.skills.find((item) => item.id === id))
    .filter((item): item is SkillRegistryEntry => Boolean(item));

  if (selectedSkills.length > 0) {
    for (const skill of selectedSkills) {
      console.log(`Selected skill: ${skill.name} (${skill.id})`);
      console.log(`  Publisher: ${skill.publisher}`);
      console.log(`  License: ${skill.license}`);
      console.log(`  Compatibility: ${skill.compatibility.join("; ")}`);
      console.log(`  Source: ${skill.source.repository}@${skill.source.commit}/${skill.source.directory}`);
      if (skill.licenseFile) console.log(`  License file: ${skill.licenseFile}`);
    }
  }

  if (interactive && selectedSkills.length > 0) {
    const authorized = await promptConfirm("Fetch and install the selected pinned third-party content?");
    if (!authorized) {
      selectedSkills.length = 0;
      console.log("Third-party selection declined; continuing without optional content.");
    }
  }

  const existingManifest = path.join(projectRoot, "sdd.manifest.json");
  try {
    await lstat(existingManifest);
    throw new Error("This project is already initialized or contains sdd.manifest.json; no changes were made.");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      if (error instanceof Error && error.message.startsWith("This project")) throw error;
      throw error;
    }
  }

  const staged = await buildStagedProject(projectRoot, projectName, mode, tier, feature, []);
  const conflicts = await findConflicts(staged.files);

  if (options.dryRun) {
    printPlan(projectRoot, staged.files.map((file) => ({ target: file.target, source: file.source, kind: file.kind ?? "file" })), conflicts);
    if (conflicts.length > 0) printConflictPaths(conflicts);
    if (selectedSkills.length > 0) console.log("Dry-run: no network request was made; remote file contents/counts were not inspected.");
    for (const skill of selectedSkills) {
      console.log(`  ${skill.id}: ${skill.source.repository}@${skill.source.commit}/${skill.source.directory} -> .agents/skills/${skill.id}/`);
    }
    console.log("Dry-run: no files were written.");
    return;
  }
  if (conflicts.length > 0) {
    printConflictPaths(conflicts);
    throw new Error("Initialization aborted because one or more destination paths already exist.");
  }

  let fetchedSkills: FetchedSkill[] = [];
  if (selectedSkills.length > 0) {
    fetchedSkills = await fetchThirdPartySkills(selectedSkills);
  }

  const fullStaged = fetchedSkills.length > 0
    ? await buildStagedProject(projectRoot, projectName, mode, tier, feature, fetchedSkills)
    : staged;
  const fullConflicts = await findConflicts(fullStaged.files);
  printPlan(projectRoot, fullStaged.files.map((file) => ({ target: file.target, source: file.source, kind: file.kind ?? "file" })), fullConflicts);
  if (fullConflicts.length > 0) {
    printConflictPaths(fullConflicts);
    throw new Error("Initialization aborted because one or more destination paths already exist.");
  }

  if (!options.yes && !interactive) {
    throw new Error("Non-interactive initialization requires --yes to accept the final local-write plan.");
  }
  if (interactive) {
    const confirmed = await promptConfirm("Apply this initialization plan?");
    if (!confirmed) throw new Error("Initialization cancelled; no files were changed.");
  }

  try {
    await applyStagedFiles(fullStaged.files);
  } catch (error) {
    const incomplete = (error as Error & { incompleteRollback?: boolean }).incompleteRollback;
    if (incomplete) throw new Error(`${error instanceof Error ? error.message : String(error)}; write failed and rollback was incomplete.`);
    throw error;
  }

  console.log("Initialized SDD project:");
  console.log(`  AGENTS.md: ${path.join(projectRoot, "AGENTS.md")}`);
  console.log(`  Mode/tier: ${mode}/${tier}`);
  console.log(`  Skills: ${path.join(projectRoot, ".agents", "skills")}`);
  console.log(`  Rules: ${path.join(projectRoot, ".agents", "rules")}`);
  console.log(`  Templates: ${path.join(projectRoot, "templates", "sdd")}`);
  console.log(`  MCP starters: ${path.join(projectRoot, "templates", "mcp-starters")}`);
  console.log(`  Manifest: ${path.join(projectRoot, "sdd.manifest.json")}`);
  console.log("Open/use this project with your coding agent of choice.");
  if (tier === "standard" || tier === "heavy") {
    console.log("Standard and Heavy plans require human approval before implementation.");
  }
}

async function buildStagedProject(
  projectRoot: string,
  projectName: string,
  mode: Mode,
  tier: Tier,
  feature: string | undefined,
  fetchedSkills: FetchedSkill[]
): Promise<{ files: StagedFile[] }> {
  const files: StagedFile[] = [];
  const managed: ManagedFile[] = [];
  const stagedResources: Array<StagedFile & { kind: ManagedFile["kind"] }> = [];
  const add = async (relativeTarget: string, content: string | Buffer, source: string, kind: ManagedFile["kind"]) => {
    const target = await rejectSymlinkEscape(projectRoot, relativeTarget);
    stagedResources.push({ target, content, source, kind });
  };

  const rulesTemplate = await readText("templates/rules/core/AGENTS.md.tmpl");
  const sddPointers = mode === "mvp"
    ? "- `sdd/mvp/` — selected SDD documents"
    : `- \`sdd/features/${feature}/\` — selected feature documents`;
  const rulePointers = coreRuleIds.map((id) => `- \`.agents/rules/${id}.md\``).join("\n");
  const skillPointers = coreSkillIds.map((id) => `- \`.agents/skills/${id}/SKILL.md\``).join("\n");
  const agents = rulesTemplate
    .replaceAll("{{PROJECT_NAME}}", projectName)
    .replaceAll("{{SDD_DOCUMENT_POINTERS}}", sddPointers)
    .replaceAll("{{AVAILABLE_SCOPED_RULE_POINTERS}}", rulePointers)
    .replaceAll("{{AVAILABLE_SKILL_POINTERS}}", skillPointers)
    .replaceAll("{{AVAILABLE_CHECK_POINTERS}}", "- `templates/sdd/` — reusable SDD templates");
  if (agents.split(/\r?\n/).length >= 150) throw new Error("Generated AGENTS.md would exceed 150 lines.");
  await add("AGENTS.md", agents, "templates/rules/core/AGENTS.md.tmpl", "agent-instructions");

  const featureTemplate = await readText("templates/sdd/project/FEATURES.md");
  const inventoryLines = featureTemplate.split(/\r?\n/).filter((line) => !/^\|\s*FEAT-\{\{NUMBER\}\}/.test(line));
  let inventory = inventoryLines.join("\n");
  if (mode === "feature" && feature) {
    const displayName = feature.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
    inventory = inventory.replace("## Field definitions", `| FEAT-01 | ${displayName} | planned | speccing | None | ${tier} | [${feature}](./features/${feature}/) |\n\n## Field definitions`);
  }
  await add("sdd/FEATURES.md", inventory, "templates/sdd/project/FEATURES.md", "sdd-document");

  const documentBase = mode === "mvp" ? "sdd/mvp" : `sdd/features/${feature}`;
  for (const fileName of tierFiles(tier)) {
    const sourceBase = tier === "heavy" && (fileName === "04-RISKS-AND-SECURITY.md" || fileName.startsWith("ADRS/"))
      ? "templates/sdd/heavy"
      : tier === "heavy"
        ? "templates/sdd/standard"
        : `templates/sdd/${tier}`;
    const source = `${sourceBase}/${fileName}`;
    const content = await readText(source);
    await add(`${documentBase}/${fileName}`, content, source, "sdd-document");
  }

  for (const ruleId of coreRuleIds) {
    const source = `.agents/rules/${ruleId}.md`;
    await add(`.agents/rules/${ruleId}.md`, await readText(source), source, "rule");
  }
  for (const skillId of coreSkillIds) {
    await addDirectoryFiles(projectRoot, stagedResources, `skills/${skillId}`, `.agents/skills/${skillId}`, "skill");
  }
  await addDirectoryFiles(projectRoot, stagedResources, "templates/sdd", "templates/sdd", "sdd-document");
  await addDirectoryFiles(projectRoot, stagedResources, "templates/mcp-starters", "templates/mcp-starters", "mcp-config");

  if (fetchedSkills.length > 0) {
    for (const skill of fetchedSkills) {
      for (const file of skill.files) {
        await add(`.agents/skills/${skill.id}/${file.relativePath}`, file.content,
          `${skill.repository}@${skill.commit}/${file.sourcePath ?? `${skill.directory}/${file.relativePath}`}`, "skill");
      }
    }
  }

  for (const item of stagedResources) {
    validateRelativeTarget(projectRoot, path.relative(projectRoot, item.target).replace(/\\/g, "/"));
    files.push({ target: item.target, content: item.content, source: item.source, kind: item.kind });
    managed.push({ source: item.source, target: path.relative(projectRoot, item.target).replace(/\\/g, "/"), kind: item.kind });
  }

  const manifest: Manifest = {
    schemaVersion: 1,
    mode,
    tier,
    components: {
      skills: [...coreSkillIds, ...fetchedSkills.map((skill) => skill.id)],
      rules: [...coreRuleIds],
      mcps: []
    },
    managedFiles: managed
  };
  manifest.managedFiles.push({
    source: "registry/schemas/sdd-manifest.schema.json",
    target: "sdd.manifest.json",
    kind: "sdd-document"
  });
  await validateManifest(manifest);
  files.push({
    target: path.join(projectRoot, "sdd.manifest.json"),
    content: JSON.stringify(manifest, null, 2) + "\n",
    source: "registry/schemas/sdd-manifest.schema.json",
    kind: "sdd-document"
  });
  return { files };
}

async function addDirectoryFiles(
  projectRoot: string,
  stagedResources: Array<StagedFile & { kind: ManagedFile["kind"] }>,
  sourceDirectory: string,
  targetDirectory: string,
  kind: ManagedFile["kind"]
): Promise<void> {
  const sourceRoot = path.join(assetsDir(), sourceDirectory);
  await addDirectoryRecursive(projectRoot, sourceRoot, sourceRoot, targetDirectory, kind, stagedResources);
}

async function addDirectoryRecursive(
  projectRoot: string,
  sourceRoot: string,
  directory: string,
  targetDirectory: string,
  kind: ManagedFile["kind"],
  stagedResources: Array<StagedFile & { kind: ManagedFile["kind"] }>
): Promise<void> {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Packaged resource is a symlink: "${absolute}".`);
    if (entry.isDirectory()) {
      await addDirectoryRecursive(projectRoot, sourceRoot, absolute, targetDirectory, kind, stagedResources);
    } else if (entry.isFile()) {
      const relativeSource = path.relative(sourceRoot, absolute).replace(/\\/g, "/");
      const relativeTarget = `${targetDirectory}/${relativeSource}`;
      const content = await readFile(absolute);
      const absoluteSource = path.join(sourceRoot, relativeSource).replace(/\\/g, "/");
      const sourceLabel = path.relative(assetsDir(), absoluteSource).replace(/\\/g, "/");
      const target = await rejectSymlinkEscape(projectRoot, relativeTarget);
      stagedResources.push({ target, content, source: sourceLabel, kind });
    }
  }
}

async function fetchThirdPartySkills(skills: SkillRegistryEntry[]): Promise<FetchedSkill[]> {
  const fetched: FetchedSkill[] = [];
  for (const skill of skills) {
    const parsed = parseGitHubRepository(skill.source.repository);
    if (!parsed) throw new Error(`Invalid third-party repository for "${skill.id}". Only canonical github.com repositories are supported.`);
    if (!/^[a-f0-9]{40}$/.test(skill.source.commit)) {
      throw new Error(`Invalid immutable commit pin for "${skill.id}". A 40-character commit SHA is required.`);
    }
    validateCatalogDirectory(skill.source.directory, skill.id);

    const treeUrl = `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/git/trees/${skill.source.commit}?recursive=1`;
    const tree = await githubApiJson(treeUrl, `Unable to verify pinned source for "${skill.id}".`);
    if (tree.truncated) throw new Error(`Pinned skill "${skill.id}" has too many files or an incomplete Git tree.`);
    if (!Array.isArray(tree.tree)) throw new Error(`Pinned source for "${skill.id}" returned no verifiable file tree.`);

    const prefix = `${skill.source.directory.replace(/^\/+|\/+$/g, "")}/`;
    if (!tree.tree.every((item: unknown) =>
      typeof item === "object" && item !== null &&
      typeof (item as GitTreeEntry).path === "string" &&
      typeof (item as GitTreeEntry).type === "string"
    )) {
      throw new Error(`Pinned source for "${skill.id}" returned an invalid file tree.`);
    }

    const treeEntries = tree.tree as GitTreeEntry[];
    const skillEntries = treeEntries.filter((item) => item.path.startsWith(prefix));
    const invalidEntries = skillEntries.filter((item) =>
      item.type === "commit" ||
      !["tree", "blob"].includes(item.type) ||
      (item.type === "blob" && !["100644", "100755"].includes(item.mode ?? ""))
    );
    if (invalidEntries.length > 0) {
      throw new Error(`Pinned skill "${skill.id}" contains a symlink, submodule, or non-regular file.`);
    }
    const files = skillEntries.filter((item) =>
      item.type === "blob" && !item.path.slice(prefix.length).startsWith("../")
    );
    if (files.length > 200) throw new Error(`Pinned skill "${skill.id}" exceeds the 200-file limit.`);

    const validatedFiles: Array<{ entry: GitTreeEntry; relativePath: string; size: number }> = [];
    const relativePaths = new Set<string>();
    let totalBytes = 0;
    for (const item of files) {
      const relativePath = item.path.slice(prefix.length);
      if (!relativePath || relativePath.includes("..") || relativePath.startsWith("/") || relativePath.includes("\\") ||
          relativePath.split("/").includes("..")) {
        throw new Error(`Pinned skill "${skill.id}" contains an invalid file path.`);
      }
      if (relativePaths.has(relativePath)) throw new Error(`Pinned skill "${skill.id}" contains duplicate file paths.`);
      relativePaths.add(relativePath);
      const size = Number(item.size);
      if (!Number.isSafeInteger(size) || size < 0) {
        throw new Error(`Pinned skill "${skill.id}" contains an invalid file size.`);
      }
      if (size > 2 * 1024 * 1024) throw new Error(`Pinned skill "${skill.id}" contains a file larger than 2 MiB.`);
      totalBytes += size;
      validatedFiles.push({ entry: item, relativePath, size });
    }

    const hasSkillInstructions = validatedFiles.some((file) => file.relativePath === "SKILL.md");
    if (!hasSkillInstructions) throw new Error(`Pinned skill "${skill.id}" does not contain SKILL.md.`);

    let externalLicense: { entry: GitTreeEntry; size: number } | undefined;
    if (skill.licenseFile) {
      validateCatalogDirectory(skill.licenseFile, skill.id);
      const licenseItem = treeEntries.find((item) =>
        item.type === "blob" && ["100644", "100755"].includes(item.mode ?? "") && item.path === skill.licenseFile
      );
      if (!licenseItem) throw new Error(`Declared license file for "${skill.id}" was not found at pinned source.`);
      if (!skill.licenseFile.startsWith(prefix)) {
        const licenseSize = Number(licenseItem.size);
        if (!Number.isSafeInteger(licenseSize) || licenseSize < 0) {
          throw new Error(`Declared license file for "${skill.id}" has an invalid size.`);
        }
        if (validatedFiles.length >= 200) throw new Error(`Pinned skill "${skill.id}" exceeds the 200-file limit.`);
        if (licenseSize > 2 * 1024 * 1024) {
          throw new Error(`Declared license file for "${skill.id}" is larger than 2 MiB.`);
        }
        totalBytes += licenseSize;
        externalLicense = { entry: licenseItem, size: licenseSize };
      }
    }
    if (totalBytes > 10 * 1024 * 1024) throw new Error(`Pinned skill "${skill.id}" exceeds the 10 MiB total limit.`);

    const selected: FetchedSkillFile[] = [];
    for (const file of validatedFiles) {
      selected.push({
        relativePath: file.relativePath,
        content: await fetchGitHubBlob(file.entry, file.size, parsed.owner, parsed.repo, skill.id)
      });
    }
    if (externalLicense) {
      selected.push({
        relativePath: "LICENSE",
        content: await fetchGitHubBlob(externalLicense.entry, externalLicense.size, parsed.owner, parsed.repo, skill.id),
        sourcePath: skill.licenseFile
      });
    }

    fetched.push({
      id: skill.id,
      repository: skill.source.repository,
      commit: skill.source.commit,
      directory: skill.source.directory,
      files: selected
    });
  }
  return fetched;
}

async function fetchGitHubBlob(
  entry: GitTreeEntry,
  expectedSize: number,
  owner: string,
  repository: string,
  skillId: string
): Promise<Buffer> {
  if (!/^[a-f0-9]{40}$/.test(entry.sha)) {
    throw new Error(`Pinned skill "${skillId}" contains an invalid blob SHA.`);
  }
  const blobUrl = `https://api.github.com/repos/${owner}/${repository}/git/blobs/${entry.sha}`;
  const blob = await githubApiJson(blobUrl, `Unable to download a pinned file for "${skillId}".`);
  if (blob.sha !== entry.sha) throw new Error(`Downloaded blob did not match the pinned SHA for "${skillId}".`);
  if (blob.encoding !== "base64" || typeof blob.content !== "string") {
    throw new Error(`Downloaded content for "${skillId}" was not a base64 regular file.`);
  }
  const base64 = blob.content.replace(/\s/g, "");
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64)) {
    throw new Error(`Downloaded content for "${skillId}" is not valid base64.`);
  }
  const content = Buffer.from(base64, "base64");
  if (content.length !== expectedSize) {
    throw new Error(`Downloaded file size did not match the pinned tree for "${skillId}".`);
  }
  return content;
}

function parseGitHubRepository(repository: string): { owner: string; repo: string } | null {
  let url: URL;
  try {
    url = new URL(repository);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.hostname !== "github.com") return null;
  const parts = url.pathname.replace(/^\/|\/$/g, "").split("/");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  return { owner: parts[0], repo: parts[1].replace(/\.git$/, "") };
}

function validateCatalogDirectory(directory: string, skillId: string): void {
  if (!directory || path.isAbsolute(directory) || directory.includes("\\") ||
      directory.split("/").includes("..") || directory.startsWith("/") ||
      /^[A-Za-z]:/.test(directory)) {
    throw new Error(`Invalid pinned directory or license path for "${skillId}".`);
  }
}

async function githubApiJson(url: string, failureMessage: string): Promise<any> {
  const response = await fetch(url, {
    redirect: "manual",
    headers: {
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": "sdd-cli"
    }
  });
  if (response.status < 200 || response.status >= 300) {
    throw new Error(`${failureMessage} HTTP ${response.status}.`);
  }
  return response.json();
}

function validateProjectName(name: string): void {
  if (!name || name === "." || name === ".." || path.isAbsolute(name) ||
      /[<>:"/\\|?*\0]/.test(name) || name.includes("\u0000")) {
    throw new Error(`Invalid project name "${name}". Use a safe name without paths or separator characters.`);
  }
}
