import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { createServer, IncomingMessage, ServerResponse } from "node:http";
import { renderChartSvg } from "./renderer";

const generateChartSchema = z.object({
    option: z.union([z.string(), z.record(z.string(), z.any())]).describe("The ECharts option object. Can be a JSON object or stringified JSON."),
    width: z.number().optional().default(800).describe("The width of the chart in pixels. Default is 800."),
    height: z.number().optional().default(600).describe("The height of the chart in pixels. Default is 600."),
});

function createMcpServer() {
    const server = new McpServer({
        name: "echart-mcp",
        version: "1.0.0",
    });

    server.registerTool(
        "generate_chart",
        {
            description: "Generates an SVG chart from an ECharts option object or JSON string.",
            inputSchema: generateChartSchema,
        },
        async (args: z.infer<typeof generateChartSchema>) => {
            const { option, width, height } = args;
            try {
                const svg = renderChartSvg(option, width, height);
                return {
                    content: [
                        {
                            type: "text",
                            text: svg,
                        },
                    ],
                };
            } catch (error: any) {
                return {
                    content: [
                        {
                            type: "text",
                            text: `Error generating chart: ${error.message}`,
                        },
                    ],
                    isError: true,
                };
            }
        }
    );

    return server;
}

async function runServer() {
    const args = process.argv.slice(2);
    const transportArg = args.find((arg) => arg.startsWith("--transport="));
    const transportType = transportArg ? transportArg.split("=")[1] : "stdio";

    const portArg = args.find((arg) => arg.startsWith("--port="));
    const port = portArg ? parseInt(portArg.split("=")[1], 10) : 3000;

    console.log(`Starting ECharts MCP Server with transport: ${transportType}`);

    if (transportType === "stdio") {
        const server = createMcpServer();
        const transport = new StdioServerTransport();
        await server.connect(transport);
        console.error("ECharts MCP Server running on stdio");
    } else if (transportType === "http" || transportType === "streamablehttp") {
        const server = createMcpServer();
        const transport = new StreamableHTTPServerTransport();

        const httpServer = createServer(async (req, res) => {
            // Basic CORS
            res.setHeader("Access-Control-Allow-Origin", "*");
            res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
            res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

            if (req.method === "OPTIONS") {
                res.writeHead(200);
                res.end();
                return;
            }

            try {
                console.log(`[HTTP] ${req.method} ${req.url}`);
                await transport.handleRequest(req, res);
            } catch (error) {
                console.error("Error handling request:", error);
                if (!res.headersSent) {
                    res.writeHead(500);
                    const errorMessage = error instanceof Error ? error.message : String(error);
                    res.end(`Internal Server Error: ${errorMessage}`);
                }
            }
        });

        await server.connect(transport);

        httpServer.listen(port, () => {
            console.log(`ECharts MCP Server (Streamable HTTP) running on http://localhost:${port}`);
            console.log(`URL: http://localhost:${port} (Handles both SSE and Messages)`);
        });
    } else if (transportType === "sse") {
        // Legacy SSE Transport handling (Multitenant)
        const connections = new Map<string, { server: McpServer, transport: SSEServerTransport }>();

        const httpServer = createServer(async (req, res) => {
            // Basic CORS
            res.setHeader("Access-Control-Allow-Origin", "*");
            res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
            res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

            if (req.method === "OPTIONS") {
                res.writeHead(200);
                res.end();
                return;
            }

            const url = new URL(req.url || "", `http://localhost:${port}`);

            if (url.pathname === "/sse") {
                const transport = new SSEServerTransport("/messages", res);
                const server = createMcpServer();
                await server.connect(transport);

                connections.set(transport.sessionId, { server, transport });

                transport.onclose = () => {
                    connections.delete(transport.sessionId);
                };

                await transport.start();
            } else if (url.pathname === "/messages") {
                const sessionId = url.searchParams.get("sessionId");
                if (!sessionId) {
                    res.writeHead(400);
                    res.end("Missing sessionId parameter");
                    return;
                }

                const connection = connections.get(sessionId);
                if (!connection) {
                    res.writeHead(404);
                    res.end("Session not found");
                    return;
                }

                await connection.transport.handlePostMessage(req, res);
            } else {
                res.writeHead(404);
                res.end("Not Found");
            }
        });

        httpServer.listen(port, () => {
            console.log(`ECharts MCP Server (Legacy SSE) running on http://localhost:${port}`);
            console.log(`SSE Connection: http://localhost:${port}/sse`);
            console.log(`Message Endpoint: http://localhost:${port}/messages`);
        });
    } else {
        console.error(`Unknown transport type: ${transportType}`);
        process.exit(1);
    }
}

runServer().catch((error) => {
    console.error("Fatal error running server:", error);
    process.exit(1);
});
