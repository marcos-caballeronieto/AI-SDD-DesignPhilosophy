import path from "node:path";
import { lstat } from "node:fs/promises";

export function validateRelativeTarget(projectRoot: string, relativeTarget: string): string {
  if (!relativeTarget || path.isAbsolute(relativeTarget) ||
      /^[A-Za-z]:/.test(relativeTarget) || relativeTarget.includes("\0") ||
      relativeTarget.split(/[\\/]+/).includes("..")) {
    throw new Error(`Invalid destination path "${relativeTarget}". Use a project-relative path without traversal.`);
  }
  const normalized = relativeTarget.replace(/\\/g, "/");
  if (normalized !== relativeTarget && path.sep === "/") {
    throw new Error(`Invalid destination path "${relativeTarget}". Use platform-independent relative paths.`);
  }
  const resolved = path.resolve(projectRoot, relativeTarget);
  const root = path.resolve(projectRoot);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) {
    throw new Error(`Destination "${relativeTarget}" escapes the project root.`);
  }
  return resolved;
}

export async function rejectSymlinkEscape(projectRoot: string, relativeTarget: string): Promise<string> {
  const resolved = validateRelativeTarget(projectRoot, relativeTarget);
  let current = path.resolve(projectRoot);
  const parts = path.relative(projectRoot, resolved).split(path.sep).filter(Boolean);
  for (const part of parts) {
    current = path.join(current, part);
    try {
      const stats = await lstat(current);
      if (stats.isSymbolicLink()) {
        throw new Error(`Destination "${relativeTarget}" passes through symlink "${current}".`);
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") break;
      throw error;
    }
  }
  return resolved;
}

export function validateFeatureSlug(slug: string): void {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`Invalid feature slug "${slug}". Use lowercase letters, digits, and hyphens without separators or dot segments.`);
  }
}
