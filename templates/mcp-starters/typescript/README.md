# TypeScript MCP Starter

A minimal, read-only MCP server using Node.js 20+, the official TypeScript SDK, Zod, and stdio transport.

## Requirements

- Node.js 20 or later
- npm

## Install, build, and test

From this directory, run:

```powershell
npm ci
npm run build
npm run typecheck
npm test
```

## Run the server

```powershell
npm start
```

The server waits for an MCP client on stdin/stdout. It does not print logs to stdout because stdout carries the protocol stream.

## Inspect with MCP Inspector

The starter itself runs on Node.js 20+. The current MCP Inspector supports Node.js
`^22.23.4`, `^24.22.1`, or `^26.12.1`; run these optional commands from an
environment with one of those versions available.

After building, list the server's tools with the Inspector CLI:

```powershell
npx --yes @modelcontextprotocol/inspector --cli node dist/index.js --method tools/list
```

Call the read-only example tool:

```powershell
npx --yes @modelcontextprotocol/inspector --cli node dist/index.js --method tools/call --tool-name get_server_info
```

The tool accepts no inputs and returns the server name, version, and transport summary.
