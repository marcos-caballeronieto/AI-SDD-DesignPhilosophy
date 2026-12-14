import { describe, expect, it } from "vitest";
import { createProgram } from "../../src/program.js";

describe("CLI command boundary", () => {
  it("exposes init as its only project command with root and command help/version", () => {
    const program = createProgram();
    const init = program.commands.find((command) => command.name() === "init");

    expect(program.commands.map((command) => command.name())).toEqual(["init"]);
    expect(program.version()).toBe("0.1.0");
    expect(program.helpInformation()).toContain("init [options]");
    expect(init?.helpInformation()).toContain("--mode <mode>");
    expect(init?.helpInformation()).toContain("--tier <tier>");
    expect(init?.helpInformation()).toContain("--dry-run");
    expect(init?.helpInformation()).toContain("--yes");
  });
});
