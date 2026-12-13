from fastmcp import FastMCP
from pydantic import BaseModel, ConfigDict

SERVER_NAME = "python-mcp-starter"
SERVER_VERSION = "0.1.0"
PROTOCOL_SUMMARY = "MCP over stdio"


class ServerInfo(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    name: str
    version: str
    protocol: str


mcp = FastMCP(SERVER_NAME)


@mcp.tool(
    annotations={
        "readOnlyHint": True,
        "destructiveHint": False,
        "openWorldHint": False,
    }
)
def get_server_info() -> ServerInfo:
    """Return static information about this MCP server."""
    return ServerInfo(
        name=SERVER_NAME,
        version=SERVER_VERSION,
        protocol=PROTOCOL_SUMMARY,
    )
