import path from "node:path";
import { lstat, mkdir, writeFile, rm, rmdir } from "node:fs/promises";

export interface StagedFile {
  target: string;
  content: string | Buffer;
  source: string;
  kind?: string;
}

export async function findConflicts(files: StagedFile[]): Promise<string[]> {
  const conflicts = new Set<string>();
  for (const file of files) {
    try {
      await lstat(file.target);
      conflicts.add(file.target);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }
  return [...conflicts];
}

export async function applyStagedFiles(files: StagedFile[]): Promise<{ created: string[]; incompleteRollback: boolean }> {
  const created: string[] = [];
  const createdDirectories = new Set<string>();
  try {
    for (const file of files) {
      const directory = path.dirname(file.target);
      await ensureDirectory(directory, createdDirectories);
      await writeFile(file.target, file.content, { encoding: typeof file.content === "string" ? "utf8" : undefined, flag: "wx" });
      created.push(file.target);
    }
  } catch (error) {
    let incompleteRollback = false;
    for (const target of [...created].reverse()) {
      try {
        await rm(target, { force: true });
      } catch {
        incompleteRollback = true;
      }
    }
    for (const directory of [...createdDirectories].reverse()) {
      try {
        await rmdir(directory);
      } catch {
        // The directory may be non-empty or may have existed outside this invocation.
      }
    }
    throw Object.assign(error instanceof Error ? error : new Error(String(error)), { incompleteRollback });
  }
  return { created, incompleteRollback: false };
}

async function ensureDirectory(directory: string, createdDirectories: Set<string>): Promise<void> {
  let current = directory;
  const missing: string[] = [];
  while (true) {
    try {
      await lstat(current);
      break;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      missing.push(current);
      const parent = path.dirname(current);
      if (parent === current) break;
      current = parent;
    }
  }
  for (const target of missing.reverse()) {
    await mkdir(target);
    createdDirectories.add(target);
  }
}
