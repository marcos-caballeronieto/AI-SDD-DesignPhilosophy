import { confirm, input, checkbox } from "@inquirer/prompts";

export async function promptProjectName(derivedName: string): Promise<string> {
  return input({ message: "Project name", default: derivedName });
}

export async function promptMode(): Promise<"mvp" | "feature"> {
  const { select } = await import("@inquirer/prompts");
  return select({ message: "Initialization mode", choices: [
    { name: "MVP", value: "mvp" },
    { name: "Feature", value: "feature" }
  ] });
}

export async function promptTier(): Promise<"small" | "standard" | "heavy"> {
  const { select } = await import("@inquirer/prompts");
  return select({ message: "SDD tier", choices: [
    { name: "Small", value: "small" },
    { name: "Standard", value: "standard" },
    { name: "Heavy", value: "heavy" }
  ] });
}

export async function promptFeatureSlug(): Promise<string> {
  return input({ message: "Feature slug" });
}

export async function promptThirdParty(options: Array<{ id: string; name: string; description: string }>): Promise<string[]> {
  if (options.length === 0) return [];
  return checkbox({ message: "Select optional third-party skills or bundles", choices: [
    ...options.map((option) => ({ name: `${option.name} (${option.id}) - ${option.description}`, value: option.id }))
  ] });
}

export async function promptConfirm(message: string): Promise<boolean> {
  return confirm({ message, default: false });
}
