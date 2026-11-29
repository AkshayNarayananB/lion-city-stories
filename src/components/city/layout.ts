/** City geometry shared by the 3D scene and the minimap. */

export const CELL = 30; // block + road
export const BLOCK = 22; // block footprint
export const GRID = 3; // blocks from -GRID..GRID on each axis
export const BOUNDS = 125; // drivable area half-size
export const WATER_Z = 128; // south shoreline

export type BlockKind = "buildings" | "plaza" | "flyer" | "towers" | "park";

export type Block = { i: number; j: number; x: number; z: number; kind: BlockKind };

const special: Record<string, BlockKind> = {
  "0,0": "plaza",
  "-2,2": "flyer",
  "2,-2": "towers",
  "1,1": "park",
  "-1,-2": "park",
};

export const blocks: Block[] = [];
for (let i = -GRID; i <= GRID; i++) {
  for (let j = -GRID; j <= GRID; j++) {
    blocks.push({ i, j, x: i * CELL, z: j * CELL, kind: special[`${i},${j}`] ?? "buildings" });
  }
}

/** Blocks the car can't drive through. */
export const solidBlocks = blocks.filter((b) => b.kind !== "plaza");

export type MarkerId = "research" | "project" | "work" | "volunteering" | "radio" | "stats" | "phone";

export type Marker = { id: MarkerId; label: string; href: string; color: string; x: number; z: number };

export const markers: Marker[] = [
  { id: "research", label: "Story Missions", href: "/research", color: "#ff3ea5", x: -15, z: -45 },
  { id: "project", label: "Side Hustles", href: "/projects", color: "#22e4d4", x: 45, z: -15 },
  { id: "work", label: "Jobs", href: "/work", color: "#ffb627", x: 15, z: 45 },
  { id: "volunteering", label: "Community Service", href: "/volunteering", color: "#a6ff4d", x: -45, z: 15 },
  { id: "radio", label: "Radio (blog)", href: "/radio", color: "#a78bfa", x: 45, z: 45 },
  { id: "stats", label: "Stats", href: "/stats", color: "#f6f1ea", x: -45, z: -45 },
  { id: "phone", label: "Phone (contact)", href: "/phone", color: "#ff7a3d", x: 75, z: 15 },
];

export const MARKER_RADIUS = 5;

/** Road centre lines (both axes). */
export const roadLines: number[] = [];
for (let k = -GRID; k < GRID; k++) roadLines.push(k * CELL + CELL / 2);

/** Deterministic RNG so the skyline is identical every visit. */
export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** True if (x,z) with radius r overlaps a solid block. */
export function hitsBlock(x: number, z: number, r: number) {
  const h = BLOCK / 2 + r;
  for (const b of solidBlocks) {
    if (Math.abs(x - b.x) < h && Math.abs(z - b.z) < h) return true;
  }
  return false;
}
