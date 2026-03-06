#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const BASE_URL = process.env.AGENTCLEAR_BASE_URL || "https://agentclear.dev";
const API_KEY = process.env.AGENTCLEAR_API_KEY || "";
const TIMEOUT = Number(process.env.AGENTCLEAR_TIMEOUT) || 30000;

function headers(): Record<string, string> {
  return {
    Authorization: `Bearer ${API_KEY}`,
    "Content-Type": "application/json",
    "User-Agent": "mcp-omni-tool/1.0.0",
  };
}

async function post(path: string, body: unknown): Promise<unknown> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      `AgentClear API error ${res.status}: ${JSON.stringify(data) || res.statusText}`
    );
  }
  return data;
}

async function get(path: string): Promise<unknown> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "GET",
    headers: headers(),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      `AgentClear API error ${res.status}: ${JSON.stringify(data) || res.statusText}`
    );
  }
  return data;
}

// ── Server setup ─────────────────────────────────────────────────────

const server = new Server(
  { name: "mcp-omni-tool", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// ── Tool definitions ─────────────────────────────────────────────────

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "discover",
      description:
        "Find APIs by describing what you need in natural language. Returns ranked services with pricing and trust scores from the AgentClear marketplace.",
      inputSchema: {
        type: "object" as const,
        properties: {
          query: {
            type: "string",
            description: "Natural language description of the API capability you need",
          },
          limit: {
            type: "number",
            description: "Maximum number of results (default 5)",
          },
        },
        required: ["query"],
      },
    },
    {
      name: "call",
      description:
        "Call a discovered API service through AgentClear's metered proxy. Billed per call. Pass the service_id from a discover result and your payload.",
      inputSchema: {
        type: "object" as const,
        properties: {
          service_id: {
            type: "string",
            description: "Service ID from a discover result",
          },
          payload: {
            type: "object",
            description: "JSON payload to send to the service",
          },
        },
        required: ["service_id", "payload"],
      },
    },
    {
      name: "discover_and_call",
      description:
        "One-shot: find the best matching API for your query and call it immediately. Combines discover + call in a single step.",
      inputSchema: {
        type: "object" as const,
        properties: {
          query: {
            type: "string",
            description: "Natural language description of the capability you need",
          },
          payload: {
            type: "object",
            description: "JSON payload to send to the matched service",
          },
        },
        required: ["query", "payload"],
      },
    },
    {
      name: "list_services",
      description:
        "Browse all available services on the AgentClear marketplace with optional filtering.",
      inputSchema: {
        type: "object" as const,
        properties: {
          limit: {
            type: "number",
            description: "Maximum number of results (default 20)",
          },
          offset: {
            type: "number",
            description: "Pagination offset",
          },
        },
      },
    },
  ],
}));

// ── Tool execution ───────────────────────────────────────────────────

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (!API_KEY) {
    return {
      content: [
        {
          type: "text" as const,
          text: "❌ AGENTCLEAR_API_KEY not set. Get a free key with $5 credits at https://agentclear.dev/login",
        },
      ],
    };
  }

  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "discover": {
        const query = (args as { query: string; limit?: number }).query;
        const limit = (args as { limit?: number }).limit ?? 5;
        const result = await post("/api/discover", { query, limit });
        return {
          content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
        };
      }

      case "call": {
        const { service_id, payload } = args as {
          service_id: string;
          payload: unknown;
        };
        const result = await post(
          `/api/proxy/${encodeURIComponent(service_id)}`,
          payload
        );
        return {
          content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
        };
      }

      case "discover_and_call": {
        const { query, payload } = args as {
          query: string;
          payload: unknown;
        };

        // Step 1: Discover
        const discovered = (await post("/api/discover", {
          query,
          limit: 1,
        })) as { services?: Array<{ id: string; name: string; price_per_call: number }> };

        if (!discovered.services?.length) {
          return {
            content: [
              {
                type: "text" as const,
                text: `No services found for "${query}". This query has been logged to the AgentClear Bounty Board — a provider may build it soon. Check https://agentclear.dev/bounties`,
              },
            ],
          };
        }

        const service = discovered.services[0];

        // Step 2: Call
        const result = await post(
          `/api/proxy/${encodeURIComponent(service.id)}`,
          payload
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                {
                  matched_service: {
                    id: service.id,
                    name: service.name,
                    price_per_call: service.price_per_call,
                  },
                  result,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      case "list_services": {
        const limit = (args as { limit?: number }).limit ?? 20;
        const offset = (args as { offset?: number }).offset ?? 0;
        const params = new URLSearchParams({
          limit: String(limit),
          offset: String(offset),
        });
        const result = await get(`/api/services?${params}`);
        return {
          content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
        };
      }

      default:
        return {
          content: [
            { type: "text" as const, text: `Unknown tool: ${name}` },
          ],
          isError: true,
        };
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [{ type: "text" as const, text: `Error: ${message}` }],
      isError: true,
    };
  }
});

// ── Start ────────────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
