#!/usr/bin/env node
/**
 * BooRoute neighborhood MCP server (stdio).
 *
 * Exposes the same demo dataset the app uses so Kiro agents can query doors,
 * inspect decoration values and audit the candy model without reading the
 * TypeScript source.
 *
 * No dependencies: implements the JSON-RPC 2.0 / MCP stdio framing directly
 * (newline-delimited messages), which keeps `npx` startup instant.
 *
 * Try it:
 *   node tools/mcp-candy-server.mjs
 *   > {"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}
 *   > {"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}
 *   > {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"audit_candy_data","arguments":{}}}
 */
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = resolve(here, "../public/data/houses.json");

function loadData() {
  return JSON.parse(readFileSync(DATA_PATH, "utf8"));
}

const TOOLS = [
  {
    name: "list_houses",
    description:
      "List trick-or-treat doors in the BooRoute demo neighborhood. Filter by block, decoration level or generosity.",
    inputSchema: {
      type: "object",
      properties: {
        block: { type: "string", description: "Block id, e.g. witchcraft, harbor, orange" },
        min_decor: { type: "number", description: "Minimum decoration effort 1-5" },
        min_candy: { type: "number", description: "Minimum generosity 1-5" },
        limit: { type: "number", description: "Max rows (default 20, max 64)" },
      },
    },
  },
  {
    name: "get_house",
    description: "Fetch one door by house id (e.g. harbor-3) including treats and safety inputs.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
    },
  },
  {
    name: "audit_candy_data",
    description:
      "Audit the demo dataset: counts, decoration histogram, treat frequency, missing fields and plausibility warnings.",
    inputSchema: { type: "object", properties: {} },
  },
];

const REQUIRED_FIELDS = [
  "id",
  "address",
  "block",
  "lat",
  "lng",
  "decor",
  "candy",
  "lighting",
  "traffic",
  "sidewalk",
  "stairs",
  "treats",
];

function callTool(name, args = {}) {
  const data = loadData();

  if (name === "list_houses") {
    const limit = Math.min(Number(args.limit) || 20, 64);
    const rows = data.houses
      .filter((house) => (args.block ? house.block === args.block : true))
      .filter((house) => (args.min_decor ? house.decor >= args.min_decor : true))
      .filter((house) => (args.min_candy ? house.candy >= args.min_candy : true))
      .slice(0, limit)
      .map((house) => ({
        id: house.id,
        address: house.address,
        block: house.block,
        decor: house.decor,
        candy: house.candy,
        lighting: house.lighting,
        traffic: house.traffic,
        stairs: house.stairs,
        treats: house.treats,
      }));
    return { count: rows.length, houses: rows };
  }

  if (name === "get_house") {
    const house = data.houses.find((item) => item.id === args.id);
    if (!house) return { error: `No house with id "${args.id}"` };
    return house;
  }

  if (name === "audit_candy_data") {
    const decor = {};
    const candy = {};
    const treats = {};
    const missing = [];
    const suspicious = [];

    for (const house of data.houses) {
      decor[house.decor] = (decor[house.decor] ?? 0) + 1;
      candy[house.candy] = (candy[house.candy] ?? 0) + 1;
      for (const treat of house.treats) treats[treat] = (treats[treat] ?? 0) + 1;

      const absent = REQUIRED_FIELDS.filter((field) => house[field] === undefined || house[field] === null);
      if (absent.length > 0) missing.push({ id: house.id, fields: absent });

      if (house.lighting < 0 || house.lighting > 100) suspicious.push(`${house.id}: lighting out of range`);
      if (house.traffic < 0 || house.traffic > 100) suspicious.push(`${house.id}: traffic out of range`);
      if (!Array.isArray(house.treats) || house.treats.length === 0) suspicious.push(`${house.id}: no treats`);
    }

    const totalTreats = Object.values(treats).reduce((sum, value) => sum + value, 0);
    return {
      houses: data.houses.length,
      blocks: data.blocks.length,
      generatedAt: data.generatedAt,
      decorHistogram: decor,
      candyHistogram: candy,
      treatFrequency: Object.entries(treats)
        .sort((a, b) => b[1] - a[1])
        .map(([type, count]) => ({ type, count, pct: Math.round((count / totalTreats) * 100) })),
      missing,
      suspicious,
      disclaimer: data.disclaimer,
    };
  }

  throw new Error(`Unknown tool: ${name}`);
}

function send(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

const rl = createInterface({ input: process.stdin });

rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let message;
  try {
    message = JSON.parse(trimmed);
  } catch {
    send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    return;
  }

  const { id, method, params } = message;

  if (method === "initialize") {
    send({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "booroute-neighborhood", version: "1.0.0" },
      },
    });
    return;
  }

  if (method === "notifications/initialized") return;

  if (method === "ping") {
    send({ jsonrpc: "2.0", id, result: {} });
    return;
  }

  if (method === "tools/list") {
    send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    return;
  }

  if (method === "tools/call") {
    try {
      const payload = callTool(params?.name, params?.arguments ?? {});
      send({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }] },
      });
    } catch (error) {
      send({
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: error instanceof Error ? error.message : "Tool failed" },
      });
    }
    return;
  }

  if (id !== undefined) {
    send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown method: ${method}` } });
  }
});

rl.on("close", () => process.exit(0));