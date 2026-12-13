import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { getServerInfo } from "../src/server.js";

describe("getServerInfo", () => {
  it("returns deterministic server details", () => {
    expect(getServerInfo()).toEqual({
      name: "typescript-mcp-starter",
      version: "0.1.0",
      protocol: "MCP over stdio",
    });
  });

  describe("stdio MCP server", () => {
    it("lists and calls get_server_info over the MCP protocol", async () => {
      const transport = new StdioClientTransport({
        command: process.execPath,
        args: [resolve("dist/index.js")],
      });
      const client = new Client({ name: "typescript-mcp-starter-test", version: "0.1.0" });

      try {
        await client.connect(transport);

        const tools = await client.listTools();
        expect(tools.tools.map((tool) => tool.name)).toContain("get_server_info");

        const result = await client.callTool({
          name: "get_server_info",
          arguments: {},
        });
        expect(result.structuredContent).toEqual({
          name: "typescript-mcp-starter",
          version: "0.1.0",
          protocol: "MCP over stdio",
        });
      } finally {
        await client.close();
      }
    });
  });
});
