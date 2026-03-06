# ECharts MCP Server

[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)

A Model Context Protocol (MCP) server that generates SVG charts using Apache ECharts. This server allows LLMs and other MCP clients to create high-quality data visualizations on the fly.

## Features

- **High-Fidelity Rendering**: Utilizes Apache ECharts Server-Side Rendering (SSR) to generate crisp, scalable SVG charts.
- **MCP Integration**: Fully compliant with the Model Context Protocol, exposing a `generate_chart` tool.
- **Multiple Transports**: Supports standard I/O (stdio), Streamable HTTP, and SSE transports for flexible deployment.
- **Customizable**: Configure chart width, height, and full ECharts options.

## Installation

```bash
git clone https://github.com/liudonghua123/echart-mcp.git
cd echart-mcp
npm install
```

## Usage

### Stdio Transport (Default)
Best for local integration with MCP clients like Claude Desktop.

```bash
npx ts-node src/index.ts
# or
npx ts-node src/index.ts --transport=stdio
```

### Streamable HTTP Transport
Starts an HTTP server supporting the MCP Streamable HTTP transport specification.

```bash
npx ts-node src/index.ts --transport=http --port=3000
```
- **Endpoint**: `http://localhost:3000` (Handles both GET for SSE and POST for Messages)

### SSE Transport (Legacy)
Starts an HTTP server supporting the legacy SSE transport (multitenant capable).

```bash
npx ts-node src/index.ts --transport=sse --port=3000
```
- **SSE Connection**: `http://localhost:3000/sse`
- **Message Endpoint**: `http://localhost:3000/messages?sessionId=<SESSION_ID>`

## Tool: `generate_chart`

Generates an SVG chart from an ECharts option object.

**Parameters:**

| Name | Type | Description | Default |
|------|------|-------------|---------|
| `option` | `object` \| `string` | The ECharts option object (or JSON string). | (Required) |
| `width` | `number` | Width of the chart in pixels. | 800 |
| `height` | `number` | Height of the chart in pixels. | 600 |

**Example Input:**
```json
{
  "option": {
    "title": { "text": "Sales" },
    "xAxis": { "data": ["Mon", "Tue", "Wed"] },
    "yAxis": {},
    "series": [{ "type": "bar", "data": [120, 200, 150] }]
  }
}
```

## License

ISC
