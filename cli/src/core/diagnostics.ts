export function formatError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

export function printConflictPaths(paths: string[]): void {
  for (const file of paths) console.error(`Conflict: ${file}`);
  console.error("No files were changed. Remove the conflicting paths or run in another project directory.");
}
