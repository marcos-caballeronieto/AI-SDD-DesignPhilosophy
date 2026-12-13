# Python MCP Starter

A minimal, read-only MCP server using FastMCP, Pydantic, and stdio transport.

## Requirements

- Python 3.10 or later
- `venv` and `pip`

Python 3.14 is the default development and validation runtime. The project declares Python 3.10 as its minimum, but runtime testing on Python 3.10 has not been performed.

## Create an environment, install, typecheck, and test

From this directory, run the following in PowerShell:

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -e ".[dev]"
.\.venv\Scripts\python.exe -m mypy
.\.venv\Scripts\python.exe -m pytest
```

To check the declared minimum as well, create the environment with `py -3.10` instead. The mypy configuration checks source against Python 3.10 syntax and typing rules.

## Run the server

```powershell
.\.venv\Scripts\python.exe -m mcp_server_starter
```

The server waits for an MCP client on stdin/stdout.

## Inspect with MCP Inspector

The starter itself supports Python 3.10+. The current MCP Inspector supports
Node.js `^22.23.4`, `^24.22.1`, or `^26.12.1`; run these optional commands
from an environment with one of those versions available.

List the server's tools:

```powershell
npx --yes @modelcontextprotocol/inspector --cli .\.venv\Scripts\python.exe -m mcp_server_starter --method tools/list
```

Call the read-only example tool:

```powershell
npx --yes @modelcontextprotocol/inspector --cli .\.venv\Scripts\python.exe -m mcp_server_starter --method tools/call --tool-name get_server_info
```

The tool accepts no inputs and returns the server name, version, and transport summary.
