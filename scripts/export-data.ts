/**
 * Exports the deterministic demo dataset to public/data/houses.json so the
 * Kiro MCP server (tools/mcp-candy-server.mjs) and external audits can read the
 * exact same 64 doors the app renders.
 *
 * Run: npm run export:data
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { BLOCKS, HOUSES, NEIGHBORHOOD_CENTER } from "../lib/data";

const outDir = resolve(process.cwd(), "public", "data");
mkdirSync(outDir, { recursive: true });

const payload = {
  generatedAt: new Date().toISOString(),
  disclaimer:
    "Synthetic demo dataset for BooRoute. Addresses, decorations and candy values are fictional.",
  center: NEIGHBORHOOD_CENTER,
  blocks: BLOCKS,
  houses: HOUSES,
};

const file = resolve(outDir, "houses.json");
writeFileSync(file, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
console.log(`Wrote ${HOUSES.length} houses across ${BLOCKS.length} blocks → ${file}`);