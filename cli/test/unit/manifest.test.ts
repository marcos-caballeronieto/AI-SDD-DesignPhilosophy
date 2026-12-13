import { describe, expect, it } from "vitest";
import { validateManifest } from "../../src/core/manifest.js";

describe("manifest validation", () => {
  it("accepts a minimal schema-valid manifest", async () => {
    await expect(validateManifest({
      schemaVersion: 1,
      mode: "mvp",
      tier: "standard",
      components: { skills: [], rules: [], mcps: [] },
      managedFiles: []
    })).resolves.toBeUndefined();
  });

  it("rejects a parent-traversal target", async () => {
    await expect(validateManifest({
      schemaVersion: 1,
      mode: "mvp",
      tier: "standard",
      components: { skills: [], rules: [], mcps: [] },
      managedFiles: [{ source: "test", target: "../outside", kind: "rule" }]
    })).rejects.toThrow();
  });
});
