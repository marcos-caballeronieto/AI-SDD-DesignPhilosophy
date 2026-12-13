import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export const SERVER_NAME = "typescript-mcp-starter";
export const SERVER_VERSION = "0.1.0";

export interface ServerInfo {
  name: string;
  version: string;
  protocol: string;
}

export function getServerInfo(): ServerInfo {
  return {
    name: SERVER_NAME,
    version: SERVER_VERSION,
    protocol: "MCP over stdio",
  };
}

export function createServer(): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  server.registerTool(
    "get_server_info",
    {
      description: "Return static information about this MCP server.",
      inputSchema: {},
      outputSchema: {
        name: z.string(),
        version: z.string(),
        protocol: z.string(),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async () => {
      const info = getServerInfo();
      return {
        content: [{ type: "text", text: JSON.stringify(info) }],
        structuredContent: { ...info },
      };
    },
  );

  return server;
}
