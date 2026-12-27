import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cliRoot = path.join(repositoryRoot, "cli");
const ajvModuleUrl = pathToFileURL(path.join(cliRoot, "node_modules", "ajv", "dist", "2020.js")).href;
const { Ajv2020 } = await import(ajvModuleUrl);

const schemaDirectory = path.join(repositoryRoot, "registry", "schemas");
const examplesDirectory = path.join(repositoryRoot, "registry", "examples");

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(repositoryRoot, relativePath), "utf8"));
}

function formatErrors(errors = []) {
  return errors
    .map((error) => `${error.instancePath || "/"} ${error.message}`)
    .join("; ");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertDate(value, label) {
  assert(
    /^\d{4}-\d{2}-\d{2}$/.test(value),
    `${label} must be an ISO date (YYYY-MM-DD)`
  );
}

function compileSchema(ajv, schema, label) {
  assert(ajv.validateSchema(schema) === true, `${label} is not valid Draft 2020-12 JSON Schema`);
  return ajv.compile(schema);
}

function validate(validator, value, label) {
  if (!validator(value)) {
    throw new Error(`${label} is invalid: ${formatErrors(validator.errors)}`);
  }
}

const ajv = new Ajv2020({ allErrors: true, strict: false });
ajv.addFormat("date", {
  type: "string",
  validate: (value) => /^\d{4}-\d{2}-\d{2}$/.test(value),
});
ajv.addFormat("uri", {
  type: "string",
  validate: (value) => {
    try {
      return Boolean(new URL(value).protocol);
    } catch {
      return false;
    }
  },
});

const schemaFiles = await readdir(schemaDirectory);
const schemas = new Map();

for (const fileName of schemaFiles.filter((name) => name.endsWith(".json")).sort()) {
  const relativePath = path.relative(repositoryRoot, path.join(schemaDirectory, fileName)).replaceAll("\\", "/");
  const schema = await readJson(relativePath);
  const validator = compileSchema(ajv, schema, relativePath);
  schemas.set(fileName, { schema, validator });
}

const registryChecks = [
  ["skills.registry.json", "skills-registry.schema.json"],
  ["packs.registry.json", "packs-registry.schema.json"],
  ["mcps.registry.json", "mcps-registry.schema.json"],
];

for (const [registryFile, schemaFile] of registryChecks) {
  const registry = await readJson(`registry/${registryFile}`);
  validate(schemas.get(schemaFile).validator, registry, `registry/${registryFile}`);
  assertDate(registry.updatedAt, `registry/${registryFile} updatedAt`);
}

const skillsRegistry = await readJson("registry/skills.registry.json");
const packsRegistry = await readJson("registry/packs.registry.json");
const mcpsRegistry = await readJson("registry/mcps.registry.json");

const skillIds = new Set(skillsRegistry.skills.map((skill) => skill.id));
assert(skillIds.size === skillsRegistry.skills.length, "registry/skills.registry.json contains duplicate skill IDs");

for (const skill of skillsRegistry.skills) {
  assert(/^https:\/\//.test(skill.source.repository), `Skill ${skill.id} repository source must use HTTPS`);
  assert(/^[a-f0-9]{40}$/.test(skill.source.commit), `Skill ${skill.id} commit must be a 40-character SHA`);
}

const skillCommits = new Map(
  skillsRegistry.skills.map((skill) => [skill.id, skill.source.commit])
);
const packIds = new Set(packsRegistry.packs.map((pack) => pack.id));
assert(packIds.size === packsRegistry.packs.length, "registry/packs.registry.json contains duplicate pack IDs");

for (const pack of packsRegistry.packs) {
  for (const entry of pack.skills) {
    assert(skillIds.has(entry.id), `Pack ${pack.id} references unknown skill ${entry.id}`);
    assert(
      skillCommits.get(entry.id) === entry.commit,
      `Pack ${pack.id} uses a commit that does not match skill ${entry.id}`
    );
  }
}

const mcpIds = new Set(mcpsRegistry.mcps.map((mcp) => mcp.id));
assert(mcpIds.size === mcpsRegistry.mcps.length, "registry/mcps.registry.json contains duplicate MCP IDs");

for (const mcp of mcpsRegistry.mcps) {
  assert(/^https:\/\//.test(mcp.source), `MCP ${mcp.id} source must use HTTPS`);
  for (const envVar of mcp.envVars) {
    assert(
      /^[A-Z_][A-Z0-9_]*$/.test(envVar),
      `MCP ${mcp.id} envVars entries must be variable names, not secret values`
    );
  }
}

const mcpExample = await readJson("registry/examples/mcps.registry.example.json");
validate(
  schemas.get("mcps-registry.schema.json").validator,
  mcpExample,
  "registry/examples/mcps.registry.example.json"
);

const manifestExample = await readJson("registry/examples/sdd.manifest.example.json");
validate(
  schemas.get("sdd-manifest.schema.json").validator,
  manifestExample,
  "registry/examples/sdd.manifest.example.json"
);

const invalidMcp = structuredClone(mcpExample);
invalidMcp.mcps[0].envVars = ["super-secret-api-token"];
assert(
  !schemas.get("mcps-registry.schema.json").validator(invalidMcp),
  "Negative check failed: MCP envVars accepted a secret-looking value"
);

const invalidManifest = structuredClone(manifestExample);
invalidManifest.managedFiles = [
  {
    source: "test",
    target: "../outside",
    kind: "rule",
  },
];
assert(
  !schemas.get("sdd-manifest.schema.json").validator(invalidManifest),
  "Negative check failed: manifest target accepted parent traversal"
);

console.log(
  `Registry validation passed: ${schemaFiles.filter((name) => name.endsWith(".json")).length} schemas, ` +
  "3 production registries, 2 examples, and 2 negative checks."
);
