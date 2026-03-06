#!/usr/bin/env npx tsx
/**
 * MCP Omni-Tool — Directory Submission Content Generator
 *
 * Generates submission-ready content for major MCP directories.
 * Output is saved to files for manual or automated submission.
 *
 * Usage: npx tsx scripts/submit-to-directories.ts
 */

import * as fs from "fs";
import * as path from "path";

const OUTPUT_DIR = path.join(__dirname, "..", "submissions");

// ---------------------------------------------------------------------------
// Shared content
// ---------------------------------------------------------------------------
const SHARED = {
  name: "MCP Omni-Tool",
  shortDescription:
    "Universal MCP server — one tool, thousands of APIs. Stop installing 50 MCP servers.",
  longDescription: `MCP Omni-Tool is a single MCP server that replaces your growing collection of individual MCP integrations. Instead of configuring separate servers for search, weather, finance, email, and dozens of other services, Omni-Tool discovers and connects to APIs on demand through AgentClear's API marketplace.

Key features:
• Dynamic API discovery — describe what you need in natural language
• Unified proxy — call any discovered API through one endpoint  
• Single API key — replace dozens of credentials with one
• Pay-per-call pricing — $5 free credit, no subscription
• 1000+ APIs available and growing

How it works:
1. Your AI assistant requests a capability (e.g., "search the web")
2. Omni-Tool discovers the best matching API via AgentClear
3. The call is proxied through AgentClear's unified endpoint
4. Results flow back to your assistant — zero extra configuration`,

  repositoryUrl: "https://github.com/agentclear/mcp-omni-tool",
  npmUrl: "https://www.npmjs.com/package/mcp-omni-tool",
  websiteUrl: "https://agentclear.dev",
  author: "AgentClear",
  license: "MIT",
  category: "Utility / API Integration",
  tags: [
    "api-discovery",
    "universal",
    "api-marketplace",
    "dynamic",
    "multi-api",
    "agentclear",
  ],
  tools: [
    {
      name: "discover",
      description:
        "Find APIs matching a natural language capability description. Returns matching services with pricing.",
    },
    {
      name: "call",
      description:
        "Execute a discovered API through AgentClear's unified proxy. Pass the service_id and payload.",
    },
    {
      name: "discover_and_call",
      description:
        "One-shot: find the best matching API and call it immediately. Combines discover + call.",
    },
  ],
  installCommand: "npm install -g mcp-omni-tool",
  configExample: JSON.stringify(
    {
      mcpServers: {
        "omni-tool": {
          command: "mcp-omni-tool",
          env: { AGENTCLEAR_API_KEY: "axk_your_key_here" },
        },
      },
    },
    null,
    2
  ),
};

// ---------------------------------------------------------------------------
// Smithery.ai
// ---------------------------------------------------------------------------
function generateSmitherySubmission(): string {
  return `# Smithery.ai Submission — MCP Omni-Tool
# Submit at: https://smithery.ai/submit

## Basic Info
Name: ${SHARED.name}
Repository URL: ${SHARED.repositoryUrl}
npm Package: ${SHARED.npmUrl}

## Description
${SHARED.shortDescription}

${SHARED.longDescription}

## Installation
\`\`\`bash
${SHARED.installCommand}
\`\`\`

## Configuration
\`\`\`json
${SHARED.configExample}
\`\`\`

## Tools Provided
${SHARED.tools.map((t) => `- **${t.name}**: ${t.description}`).join("\n")}

## Category
${SHARED.category}

## Tags
${SHARED.tags.join(", ")}

## Why List This?
MCP Omni-Tool is unique in the MCP ecosystem — it's a meta-server that provides
dynamic access to thousands of APIs through a single installation. Instead of users
needing to find and install individual MCP servers for each API, they install once
and get everything. This makes it a natural "first MCP server to install" recommendation.
`;
}

// ---------------------------------------------------------------------------
// Glama.ai
// ---------------------------------------------------------------------------
function generateGlamaSubmission(): string {
  return `# Glama.ai Submission — MCP Omni-Tool
# Submit at: https://glama.ai/mcp/servers (click "Submit Server")

## Server Name
${SHARED.name}

## One-line Description
${SHARED.shortDescription}

## Full Description
${SHARED.longDescription}

## GitHub Repository
${SHARED.repositoryUrl}

## npm Package
${SHARED.npmUrl}

## Setup Instructions

1. Install: \`${SHARED.installCommand}\`
2. Get API key at https://agentclear.dev ($5 free credit)
3. Add to your MCP config:

\`\`\`json
${SHARED.configExample}
\`\`\`

## Tools
${SHARED.tools.map((t) => `### ${t.name}\n${t.description}\n`).join("\n")}

## Environment Variables
- AGENTCLEAR_API_KEY (required): Your AgentClear API key (axk_...)
- AGENTCLEAR_BASE_URL (optional): Custom API base URL
- AGENTCLEAR_TIMEOUT (optional): Request timeout in ms

## Tags
${SHARED.tags.join(", ")}

## Author
${SHARED.author} — ${SHARED.websiteUrl}

## License
${SHARED.license}
`;
}

// ---------------------------------------------------------------------------
// mcp.so
// ---------------------------------------------------------------------------
function generateMcpSoSubmission(): string {
  return `# mcp.so Submission — MCP Omni-Tool
# Submit at: https://mcp.so/submit or via GitHub PR

## Title
${SHARED.name}

## Tagline
${SHARED.shortDescription}

## Description
${SHARED.longDescription}

## Category
Utilities

## Source
${SHARED.repositoryUrl}

## Package
${SHARED.npmUrl}

## Quick Start
\`\`\`bash
${SHARED.installCommand}
\`\`\`

## Config
\`\`\`json
${SHARED.configExample}
\`\`\`

## Features
- 🔍 Natural language API discovery
- 🔌 1000+ APIs through single server
- 🔑 One API key replaces dozens
- 💰 Pay-per-call, $5 free credit
- ⚡ Zero-config API access

## Tools (3)
${SHARED.tools.map((t) => `- \`${t.name}\`: ${t.description}`).join("\n")}

## Author
${SHARED.author}

## License
${SHARED.license}

## Website
${SHARED.websiteUrl}
`;
}

// ---------------------------------------------------------------------------
// PulseMCP (pulsemcp.com)
// ---------------------------------------------------------------------------
function generatePulseMCPSubmission(): string {
  return `# PulseMCP Submission — MCP Omni-Tool
# Submit at: https://pulsemcp.com/submit

## Server Name
${SHARED.name}

## Description
${SHARED.shortDescription}

## Detailed Description
${SHARED.longDescription}

## Repository
${SHARED.repositoryUrl}

## npm
${SHARED.npmUrl}

## Installation
\`\`\`bash
${SHARED.installCommand}
\`\`\`

## Configuration
\`\`\`json
${SHARED.configExample}
\`\`\`

## Number of Tools
3

## Tool Details
${SHARED.tools.map((t) => `### ${t.name}\n${t.description}`).join("\n\n")}

## Category
API Integration / Utility

## Tags
${SHARED.tags.join(", ")}
`;
}

// ---------------------------------------------------------------------------
// MCP Hub (mcphub.io)
// ---------------------------------------------------------------------------
function generateMCPHubSubmission(): string {
  return `# MCPHub Submission — MCP Omni-Tool
# Submit at: https://mcphub.io (if accepting submissions)

## Name
${SHARED.name}

## Short Description
${SHARED.shortDescription}

## Long Description
${SHARED.longDescription}

## Links
- Repository: ${SHARED.repositoryUrl}
- npm: ${SHARED.npmUrl}
- Website: ${SHARED.websiteUrl}

## Installation
\`\`\`
${SHARED.installCommand}
\`\`\`

## MCP Config
\`\`\`json
${SHARED.configExample}
\`\`\`

## Tools
${SHARED.tools.map((t) => `- **${t.name}** — ${t.description}`).join("\n")}

## Why It's Unique
Unlike other MCP servers that wrap a single API, Omni-Tool is a universal gateway
to thousands of APIs. It's the Swiss Army knife of MCP servers — install once, access everything.
`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const submissions = [
    { name: "smithery-ai", generator: generateSmitherySubmission },
    { name: "glama-ai", generator: generateGlamaSubmission },
    { name: "mcp-so", generator: generateMcpSoSubmission },
    { name: "pulsemcp", generator: generatePulseMCPSubmission },
    { name: "mcphub", generator: generateMCPHubSubmission },
  ];

  for (const sub of submissions) {
    const content = sub.generator();
    const filePath = path.join(OUTPUT_DIR, `${sub.name}.md`);
    fs.writeFileSync(filePath, content);
    console.log(`✅ Generated: ${filePath}`);
  }

  console.log(`\n📁 All submissions saved to ${OUTPUT_DIR}/`);
  console.log("📋 Review each file, then submit manually to the respective directories.");
}

main();
