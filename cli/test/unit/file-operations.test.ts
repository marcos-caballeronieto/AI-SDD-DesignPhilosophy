import { mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { applyStagedFiles } from "../../src/core/file-operations.js";

describe("staged file rollback", () => {
  it("removes only files created by the failed invocation", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "sdd-rollback-"));
    const existing = path.join(root, "existing.txt");
    await writeFile(existing, "keep");

    await expect(applyStagedFiles([
      { target: path.join(root, "nested", "created.txt"), content: "created", source: "test" },
      { target: existing, content: "overwrite", source: "test" }
    ])).rejects.toThrow();

    expect(await readdir(root)).toEqual(["existing.txt"]);
    expect(await readFile(existing, "utf8")).toBe("keep");
  });
});
