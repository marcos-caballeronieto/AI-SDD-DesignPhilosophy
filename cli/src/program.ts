import { Command } from "commander";
import { initProject } from "./commands/init.js";

export function createProgram(): Command {
  const program = new Command();
  program
    .name("sdd")
    .description("Initialize a project with portable SDD resources")
    .version("0.1.0");

  program
    .command("init")
    .description("Initialize an SDD-ready project once")
    .option("--mode <mode>", "workflow mode: mvp or feature")
    .option("--tier <tier>", "document tier: small, standard, or heavy")
    .option("--feature <slug>", "first feature slug")
    .option("--name <project-name>", "project name")
    .option("--skill <id>", "select a third-party catalog skill", collectOption, [])
    .option("--bundle <id>", "select a third-party bundle", collectOption, [])
    .option("--fetch-third-party", "authorize fetching selected pinned third-party skills")
    .option("--dry-run", "show the complete plan without writing or fetching")
    .option("--yes", "accept the final local-write plan without interactive confirmation")
    .action(async (options) => {
      try {
        await initProject(process.cwd(), {
          mode: parseChoice(options.mode, ["mvp", "feature"], "--mode"),
          tier: parseChoice(options.tier, ["small", "standard", "heavy"], "--tier"),
          feature: options.feature,
          name: options.name,
          skill: options.skill,
          bundle: options.bundle,
          fetchThirdParty: options.fetchThirdParty,
          dryRun: options.dryRun,
          yes: options.yes
        });
      } catch (error) {
        console.error(`Error: ${formatError(error)}`);
        process.exitCode = 1;
      }
    });

  return program;
}

function collectOption(value: string, previous: string[]): string[] {
  return [...previous, value];
}

function parseChoice<T extends string>(value: string | undefined, choices: T[], option: string): T | undefined {
  if (value === undefined) return undefined;
  if (!choices.includes(value as T)) {
    throw new Error(`Invalid value "${value}" for ${option}. Choose ${choices.join(" or ")}.`);
  }
  return value as T;
}

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
