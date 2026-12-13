import asyncio
import sys

import pytest
from fastmcp import Client
from fastmcp.client.transports import StdioTransport
from pydantic import ValidationError

from mcp_server_starter.server import ServerInfo, get_server_info


def test_get_server_info_returns_deterministic_details() -> None:
    assert get_server_info().model_dump() == {
        "name": "python-mcp-starter",
        "version": "0.1.0",
        "protocol": "MCP over stdio",
    }


def test_server_info_rejects_extra_fields() -> None:
    with pytest.raises(ValidationError):
        ServerInfo.model_validate(
            {
                "name": "python-mcp-starter",
                "version": "0.1.0",
                "protocol": "MCP over stdio",
                "unexpected": "value",
            }
        )


def test_stdio_server_lists_and_calls_tool_over_mcp() -> None:
    async def verify_protocol() -> None:
        transport = StdioTransport(
            command=sys.executable,
            args=["-m", "mcp_server_starter"],
        )

        async with Client(transport) as client:
            tools = await client.list_tools()
            assert any(tool.name == "get_server_info" for tool in tools)

            result = await client.call_tool("get_server_info")
            assert result.structured_content == {
                "name": "python-mcp-starter",
                "version": "0.1.0",
                "protocol": "MCP over stdio",
            }

    asyncio.run(verify_protocol())
