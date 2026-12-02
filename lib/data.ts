import type { Block, House, LatLng } from "./types";
import { hash01, round } from "./geo";

/**
 * Synthetic but street-realistic demo neighborhood (Salem, MA vibes).
 * 8 blocks × 8 houses = 64 doors. All values are deterministic so a shared
 * route always regenerates identically. Clearly labeled as demo data in the UI.
 */

export const NEIGHBORHOOD_CENTER: LatLng = { lat: 42.5195, lng: -70.8967 };

type StreetSpec = {
  id: string;
  name: string;
  orientation: "ew" | "ns";
  from: LatLng;
  to: LatLng;
  lighting: number;
  traffic: number;
  sidewalk: boolean;
  popularity: number;
  peakHour: number;
};

const STREETS: StreetSpec[] = [
  {
    id: "witchcraft",
    name: "Witchcraft Ln",
    orientation: "ew",
    from: { lat: 42.52055, lng: -70.9002 },
    to: { lat: 42.52055, lng: -70.8944 },
    lighting: 88,
    traffic: 22,
    sidewalk: true,
    popularity: 92,
    peakHour: 19.0,
  },
  {
    id: "derby",
    name: "Derby St",
    orientation: "ew",
    from: { lat: 42.51945, lng: -70.8998 },
    to: { lat: 42.51945, lng: -70.8948 },
    lighting: 74,
    traffic: 46,
    sidewalk: true,
    popularity: 78,
    peakHour: 19.4,
  },
  {
    id: "essex",
    name: "Essex St",
    orientation: "ew",
    from: { lat: 42.51835, lng: -70.9004 },
    to: { lat: 42.51835, lng: -70.8952 },
    lighting: 62,
    traffic: 78,
    sidewalk: true,
    popularity: 64,
    peakHour: 20.0,
  },
  {
    id: "turner",
    name: "Turner St",
    orientation: "ew",
    from: { lat: 42.51725, lng: -70.8992 },
    to: { lat: 42.51725, lng: -70.8946 },
    lighting: 55,
    traffic: 34,
    sidewalk: false,
    popularity: 58,
    peakHour: 19.8,
  },
  {
    id: "pickering",
    name: "Pickering St",
    orientation: "ns",
    from: { lat: 42.5171, lng: -70.8996 },
    to: { lat: 42.5204, lng: -70.8996 },
    lighting: 81,
    traffic: 30,
    sidewalk: true,
    popularity: 84,
    peakHour: 19.2,
  },
  {
    id: "orange",
    name: "Orange St",
    orientation: "ns",
    from: { lat: 42.5172, lng: -70.8976 },
    to: { lat: 42.5205, lng: -70.8976 },
    lighting: 69,
    traffic: 41,
    sidewalk: true,
    popularity: 71,
    peakHour: 19.6,
  },
  {
    id: "harbor",
    name: "Harbor Walk",
    orientation: "ns",
    from: { lat: 42.5174, lng: -70.8954 },
    to: { lat: 42.5203, lng: -70.8954 },
    lighting: 93,
    traffic: 14,
    sidewalk: true,
    popularity: 88,
    peakHour: 18.8,
  },
  {
    id: "bates",
    name: "Bates Ln",
    orientation: "ns",
    from: { lat: 42.5176, lng: -70.8933 },
    to: { lat: 42.5201, lng: -70.8933 },
    lighting: 44,
    traffic: 58,
    sidewalk: false,
    popularity: 49,
    peakHour: 20.4,
  },
];

const THEMES = [
  "Witch coven porch",
  "Pirate cove",
  "Haunted doll parlor",
  "Pumpkin wall",
  "Skeleton band",
  "Vampire tea room",
  "Graveyard fog machine",
  "Neon ghost rave",
  "Spider tunnel",
  "Mad scientist lab",
  "Candy graveyard",
  "Glowing ghouls",
];

const PETS = [
  "Very friendly golden retriever",
  "Barking terrier behind glass",
  "Cat supervising from the window",
  "Senior beagle, ignore him",
  null,
  null,
];

const TREAT_POOL = [
  "chocolate",
  "gummy",
  "lollipop",
  "sour",
  "hard candy",
  "cookies",
  "bubble gum",
];

function pick<T>(items: T[], seed: string): T {
  return items[Math.floor(hash01(seed) * items.length) % items.length];
}

function buildHouses(): House[] {
  const houses: House[] = [];

  for (const street of STREETS) {
    const count = 8;
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5) / count;
      const baseLat = street.from.lat + (street.to.lat - street.from.lat) * t;
      const baseLng = street.from.lng + (street.to.lng - street.from.lng) * t;
      const id = `${street.id}-${i + 1}`;
      const jitterLat = (hash01(`${id}-lat`) - 0.5) * 0.00013;
      const jitterLng = (hash01(`${id}-lng`) - 0.5) * 0.00013;
      const houseNumber = 2 + i * 4 + Math.floor(hash01(`${id}-num`) * 3);

      const decor = 1 + Math.floor(hash01(`${id}-decor`) * 5);
      const candy = 1 + Math.floor(hash01(`${id}-candy`) * 5);
      const treats = TREAT_POOL.filter((_, index) => {
        const r = hash01(`${id}-treat-${index}`);
        return r > 0.56;
      });
      if (treats.length === 0) treats.push(pick(TREAT_POOL, `${id}-treat`));

      houses.push({
        id,
        address: `${houseNumber} ${street.name}`,
        block: street.id,
        lat: round(baseLat + jitterLat, 6),
        lng: round(baseLng + jitterLng, 6),
        decor,
        candy,
        lighting: Math.round(
          Math.max(12, Math.min(100, street.lighting + (hash01(`${id}-light`) - 0.5) * 18)),
        ),
        traffic: Math.round(
          Math.max(4, Math.min(100, street.traffic + (hash01(`${id}-traffic`) - 0.5) * 16)),
        ),
        sidewalk: street.sidewalk,
        stairs: hash01(`${id}-stairs`) > 0.72,
        theme: pick(THEMES, `${id}-theme`),
        pet: pick(PETS, `${id}-pet`),
        treats,
      });
    }
  }

  return houses;
}

export const HOUSES: House[] = buildHouses();

export const HOUSE_BY_ID: Record<string, House> = Object.fromEntries(
  HOUSES.map((house) => [house.id, house]),
);

export const BLOCKS: Block[] = STREETS.map((street) => {
  const members = HOUSES.filter((house) => house.block === street.id);
  const center = members.reduce(
    (acc, house) => ({ lat: acc.lat + house.lat / members.length, lng: acc.lng + house.lng / members.length }),
    { lat: 0, lng: 0 },
  );
  return {
    id: street.id,
    name: street.name,
    popularity: street.popularity,
    peakHour: street.peakHour,
    center,
  };
});

export const BLOCK_BY_ID: Record<string, Block> = Object.fromEntries(
  BLOCKS.map((block) => [block.id, block]),
);

export const DEMO_START = {
  point: { lat: 42.51935, lng: -70.8972 },
  label: "Essex St & Orange St, Salem MA",
};