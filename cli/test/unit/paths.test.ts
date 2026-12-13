import { describe, expect, it } from "vitest";
import path from "node:path";
import { validateFeatureSlug, validateRelativeTarget } from "../../src/core/paths.js";

describe("path safety", () => {
  it("accepts project-relative targets", () => {
    expect(validateRelativeTarget("/project", "sdd/FEATURES.md")).toBe(path.resolve("/project", "sdd/FEATURES.md"));
  });

  it("rejects traversal and absolute targets", () => {
    expect(() => validateRelativeTarget("/project", "../secret")).toThrow();
    expect(() => validateRelativeTarget("/project", "C:/secret")).toThrow();
  });

  it("accepts valid feature slugs", () => {
    expect(() => validateFeatureSlug("auth-flow")).not.toThrow();
  });

  it("rejects invalid feature slugs", () => {
    expect(() => validateFeatureSlug("../auth")).toThrow();
    expect(() => validateFeatureSlug("Auth")).toThrow();
    expect(() => validateFeatureSlug("auth/flow")).toThrow();
  });
});
