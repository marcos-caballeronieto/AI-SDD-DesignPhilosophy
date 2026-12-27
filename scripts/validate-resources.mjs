import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.isDirectory() && (
      entry.name === ".venv" ||
      entry.name === "node_modules" ||
      entry.name === "dist" ||
      entry.name === "build"
    )) {
      continue;
    }

    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await walk(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }

  return files;
}

const skillsDirectory = path.join(repositoryRoot, "skills");
const skillEntries = await readdir(skillsDirectory, { withFileTypes: true });
const skillDirectories = skillEntries
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const expectedCoreSkills = [
  "build-custom-mcp",
  "code-review-and-audit",
  "sdd-interview-and-spec",
  "sdd-plan-and-tasks",
  "sdd-verify-objectives",
  "security-baseline",
  "systematic-debugging",
];

assert(
  JSON.stringify(skillDirectories) === JSON.stringify(expectedCoreSkills),
  `Core skill directories differ from the expected set: ${skillDirectories.join(", ")}`
);

for (const skillId of skillDirectories) {
  const skillPath = path.join(skillsDirectory, skillId, "SKILL.md");
  const source = await readFile(skillPath, "utf8");
  const lines = source.split(/\r?\n/);

  assert(lines.length < 150, `Skill ${skillId} must be under 150 lines (found ${lines.length})`);
  assert(lines[0] === "---", `Skill ${skillId} is missing opening frontmatter delimiter`);

  const closingIndex = lines.indexOf("---", 1);
  assert(closingIndex > 0, `Skill ${skillId} is missing closing frontmatter delimiter`);

  const frontmatter = lines.slice(1, closingIndex);
  const nameLine = frontmatter.find((line) => line.startsWith("name:"));
  const descriptionLine = frontmatter.find((line) => line.startsWith("description:"));
  const name = nameLine?.slice("name:".length).trim();
  const description = descriptionLine?.slice("description:".length).trim();

  assert(name === skillId, `Skill ${skillId} frontmatter name must equal the directory name`);
  assert(description && description.length > 0, `Skill ${skillId} frontmatter description is required`);
}

const templatesDirectory = path.join(repositoryRoot, "templates");
const templateFiles = (await walk(templatesDirectory))
  .filter((file) => file.endsWith(".md") || file.endsWith(".tmpl"));

for (const templatePath of templateFiles) {
  const source = await readFile(templatePath, "utf8");
  const relativePath = path.relative(repositoryRoot, templatePath).replaceAll("\\", "/");
  const placeholders = source.match(/\{\{[^{}]+\}\}/g) ?? [];

  for (const placeholder of placeholders) {
    assert(
      /^\{\{[A-Z0-9_]+\}\}$/.test(placeholder),
      `Invalid placeholder ${placeholder} in ${relativePath}`
    );
  }

  assert(
    !/\{\{[^}]*$/.test(source),
    `Unclosed placeholder found in ${relativePath}`
  );
}

const agentsTemplate = path.join(templatesDirectory, "rules", "core", "AGENTS.md.tmpl");
const agentsTemplateSource = await readFile(agentsTemplate, "utf8");
const agentsTemplateLines = agentsTemplateSource.split(/\r?\n/).length;
assert(
  agentsTemplateLines < 150,
  `AGENTS.md template must remain under 150 lines (found ${agentsTemplateLines})`
);

const checkedMarkdownFiles = [
  ...templateFiles,
  ...skillDirectories.map((skillId) =>
    path.join(skillsDirectory, skillId, "SKILL.md")
  ),
];

const linkPattern = /\[[^\]]+\]\(([^)]+)\)/g;
let checkedLinks = 0;

for (const filePath of checkedMarkdownFiles) {
  const source = await readFile(filePath, "utf8");
  const relativePath = path.relative(repositoryRoot, filePath).replaceAll("\\", "/");

  for (const match of source.matchAll(linkPattern)) {
    const link = match[1].split("#", 1)[0].trim();
    if (!link || /^[a-z][a-z0-9+.-]*:/i.test(link)) {
      continue;
    }

    const targetPath = path.resolve(path.dirname(filePath), decodeURIComponent(link));
    try {
      await stat(targetPath);
      checkedLinks++;
    } catch {
      throw new Error(`Broken local link in ${relativePath}: ${link}`);
    }
  }
}

console.log(
  `Resource validation passed: ${skillDirectories.length} skills, ` +
  `${templateFiles.length} templates, ${checkedLinks} local links, ` +
  `and AGENTS.md template under 150 lines.`
);
