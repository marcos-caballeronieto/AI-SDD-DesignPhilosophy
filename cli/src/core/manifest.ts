import { readFile } from "node:fs/promises";
import { Ajv2020 } from "ajv/dist/2020.js";
import { assetsDir, Mode, Tier } from "./resources.js";
import path from "node:path";

export type ManagedKind =
  | "agent-instructions"
  | "sdd-document"
  | "skill"
  | "rule"
  | "hook"
  | "mcp-config"
  | "agent-adapter";

export interface ManagedFile {
  source: string;
  target: string;
  kind: ManagedKind;
}

export interface Manifest {
  schemaVersion: 1;
  mode: Mode;
  tier: Tier;
  components: {
    skills: string[];
    rules: string[];
    mcps: string[];
  };
  managedFiles: ManagedFile[];
}

export async function validateManifest(manifest: Manifest): Promise<void> {
  const schema = JSON.parse(
    await readFile(path.join(assetsDir(), "registry/schemas/sdd-manifest.schema.json"), "utf8")
  );
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const validate = ajv.compile(schema);
  if (!validate(manifest)) {
    const details = (validate.errors ?? []).map((error) => `${error.instancePath || "/"} ${error.message}`).join("; ");
    throw new Error(`Generated sdd.manifest.json is invalid: ${details}`);
  }
}
