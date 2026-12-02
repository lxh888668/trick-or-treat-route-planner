/**
 * Data quality gate for the demo neighborhood. Wired into a Kiro hook so any
 * edit to the house generator fails loudly if ranges, ids or treat lists break.
 *
 * Run: npm run audit:data
 */
import { BLOCKS, HOUSES } from "../lib/data";

const problems: string[] = [];
const ids = new Set<string>();
const addresses = new Set<string>();

if (HOUSES.length < 48) problems.push(`Only ${HOUSES.length} houses — expected at least 48.`);
if (BLOCKS.length !== 8) problems.push(`Expected 8 blocks, found ${BLOCKS.length}.`);

for (const house of HOUSES) {
  if (ids.has(house.id)) problems.push(`Duplicate house id: ${house.id}`);
  ids.add(house.id);

  if (addresses.has(house.address)) problems.push(`Duplicate address: ${house.address}`);
  addresses.add(house.address);

  if (house.decor < 1 || house.decor > 5) problems.push(`${house.id}: decor out of range (${house.decor})`);
  if (house.candy < 1 || house.candy > 5) problems.push(`${house.id}: candy out of range (${house.candy})`);
  if (house.lighting < 0 || house.lighting > 100) problems.push(`${house.id}: lighting out of range`);
  if (house.traffic < 0 || house.traffic > 100) problems.push(`${house.id}: traffic out of range`);
  if (!Array.isArray(house.treats) || house.treats.length === 0) problems.push(`${house.id}: no treats`);
  if (!BLOCKS.some((block) => block.id === house.block)) problems.push(`${house.id}: unknown block ${house.block}`);
}

const decorScore = HOUSES.reduce((sum, house) => sum + house.decor, 0) / HOUSES.length;
const candyScore = HOUSES.reduce((sum, house) => sum + house.candy, 0) / HOUSES.length;

if (decorScore < 2.4 || decorScore > 3.8) problems.push(`Average decor ${decorScore.toFixed(2)} is implausible.`);
if (candyScore < 2.4 || candyScore > 3.8) problems.push(`Average candy ${candyScore.toFixed(2)} is implausible.`);

console.log(
  `BooRoute dataset: ${HOUSES.length} houses · ${BLOCKS.length} blocks · avg decor ${decorScore.toFixed(2)} · avg candy ${candyScore.toFixed(2)}`,
);

if (problems.length > 0) {
  console.error(`\n${problems.length} problem(s) found:`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}

console.log("Dataset audit passed.");