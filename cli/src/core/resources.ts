import path from "node:path";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export type Tier = "small" | "standard" | "heavy";
export type Mode = "mvp" | "feature";

export function assetsDir(): string {
  return path.resolve(fileURLToPath(new URL("../../assets", import.meta.url)));
}

export async function readJson<T>(relativePath: string): Promise<T> {
  const file = path.join(assetsDir(), relativePath);
  return JSON.parse(await readFile(file, "utf8")) as T;
}

export async function readText(relativePath: string): Promise<string> {
  return readFile(path.join(assetsDir(), relativePath), "utf8");
}

export function tierFiles(tier: Tier): string[] {
  if (tier === "small") return ["BRIEF.md"];
  if (tier === "standard") return ["01-SPEC.md", "02-PLAN.md", "03-TASKS.md", "VERIFICATION.md"];
  return [
    "04-RISKS-AND-SECURITY.md",
    "ADRS/000-template.md",
    "01-SPEC.md",
    "02-PLAN.md",
    "03-TASKS.md",
    "VERIFICATION.md"
  ];
}

export const coreSkillIds = [
  "sdd-interview-and-spec",
  "sdd-plan-and-tasks",
  "sdd-verify-objectives",
  "code-review-and-audit",
  "systematic-debugging",
  "security-baseline",
  "build-custom-mcp"
] as const;

export const coreRuleIds = [
  "sdd-gates",
  "testing",
  "git-hygiene",
  "security",
  "rule-creator"
] as const;
