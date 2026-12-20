import type { Vec } from "../types";

/** Mapa 5v5 de três rotas diagonais, bases em cantos opostos e selva central. */
export const MAP_W = 132;
export const MAP_H = 84;
export const MIN_X = -MAP_W / 2;
export const MIN_Z = -MAP_H / 2;
export const CELL = 1;
export const COLS = MAP_W / CELL;
export const ROWS = MAP_H / CELL;

interface Corridor {
  pts: Vec[];
  half: number;
  lane: boolean;
}

const v = (x: number, z: number): Vec => ({ x, z });

// Team 0 defende o canto sudoeste e team 1 o nordeste. As três rotas
// contornam a selva central e convergem junto às bases, como numa arena MOBA.
export const TOP_LANE: Vec[] = [v(-54, 28), v(-60, 10), v(-60, -17), v(-48, -35), v(-20, -39), v(16, -39), v(40, -31), v(54, -28)];
export const MID_LANE: Vec[] = [v(-54, 28), v(-34, 14), v(-14, 5), v(14, -5), v(34, -14), v(54, -28)];
export const BOT_LANE: Vec[] = [v(-54, 28), v(-45, 34), v(-15, 39), v(18, 39), v(43, 31), v(58, 12), v(58, -16), v(54, -28)];

export const CORRIDORS: Corridor[] = [
  { pts: TOP_LANE, half: 4.5, lane: true },
  { pts: MID_LANE, half: 4.5, lane: true },
  { pts: BOT_LANE, half: 4.5, lane: true },
  { pts: [v(-33, -13), v(-28, -2), v(-22, 10), v(-14, 5)], half: 3.2, lane: false },
  { pts: [v(15, 24), v(11, 12), v(14, -5)], half: 3.2, lane: false },
  { pts: [v(-15, -24), v(-10, -12), v(-14, 5)], half: 3.2, lane: false },
  { pts: [v(30, 13), v(29, 0), v(34, -14)], half: 3.2, lane: false },
  { pts: [v(-24, 23), v(-21, 15), v(-14, 5)], half: 3, lane: false },
  { pts: [v(24, -23), v(20, -14), v(14, -5)], half: 3, lane: false },
];

export const CLEARINGS: { c: Vec; r: number }[] = [
  { c: v(-24, 23), r: 6 },
  { c: v(24, -23), r: 6 },
  { c: v(-33, -13), r: 5 },
  { c: v(15, 24), r: 5 },
  { c: v(-15, -24), r: 5 },
  { c: v(30, 13), r: 5 },
  { c: v(-54, 28), r: 12 },
  { c: v(54, -28), r: 12 },
];

export const BASE = [v(-54, 28), v(54, -28)] as const;
export const FOUNTAIN = [v(-60, 32), v(60, -32)] as const;
export const FOUNTAIN_R = 6;

export const CAMPS = [
  { pos: v(-24, 23), big: true }, // Baron pit
  { pos: v(24, -23), big: true }, // Dragon pit
  { pos: v(-33, -13), big: false },
  { pos: v(15, 24), big: false },
  { pos: v(-15, -24), big: false },
  { pos: v(30, 13), big: false },
];

/** Torres externas/internas nas três rotas, uma torre de base e o altar. */
export function towerLayout(team: 0 | 1) {
  const positions = team === 0
    ? [v(-20, -39), v(-48, -35), v(-14, 5), v(-34, 14), v(-15, 39), v(-45, 34), v(-46, 24), v(-54, 28)]
    : [v(16, -39), v(40, -31), v(14, -5), v(34, -14), v(43, 31), v(58, 12), v(46, -24), v(54, -28)];
  return {
    towers: [
      { pos: positions[0]!, lane: 0, tier: 0 },
      { pos: positions[1]!, lane: 0, tier: 1 },
      { pos: positions[2]!, lane: 1, tier: 0 },
      { pos: positions[3]!, lane: 1, tier: 1 },
      { pos: positions[4]!, lane: 2, tier: 0 },
      { pos: positions[5]!, lane: 2, tier: 1 },
      { pos: positions[6]!, lane: -1, tier: 2 },
    ],
    altar: positions[7]!,
  };
}

function distToSeg(p: Vec, a: Vec, b: Vec) {
  const dx = b.x - a.x, dz = b.z - a.z;
  const l2 = dx * dx + dz * dz;
  let t = ((p.x - a.x) * dx + (p.z - a.z) * dz) / l2;
  t = Math.max(0, Math.min(1, t));
  const cx = a.x + t * dx - p.x, cz = a.z + t * dz - p.z;
  return Math.sqrt(cx * cx + cz * cz);
}

export function distToCorridor(p: Vec, c: Corridor) {
  let d = Infinity;
  for (let i = 0; i < c.pts.length - 1; i++) d = Math.min(d, distToSeg(p, c.pts[i]!, c.pts[i + 1]!));
  return d;
}

/** 1 = caminhável, 0 = bloqueado */
export const walkable = new Uint8Array(COLS * ROWS);
/** 2 = lane (terra), 1 = selva/base (grama) */
export const terrain = new Uint8Array(COLS * ROWS);

for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const p = v(MIN_X + (c + 0.5) * CELL, MIN_Z + (r + 0.5) * CELL);
    let w = 0, t = 0;
    for (const cor of CORRIDORS) {
      if (distToCorridor(p, cor) <= cor.half) {
        w = 1;
        t = Math.max(t, cor.lane ? 2 : 1);
      }
    }
    for (const cl of CLEARINGS) {
      const dx = p.x - cl.c.x, dz = p.z - cl.c.z;
      if (dx * dx + dz * dz <= cl.r * cl.r) {
        w = 1;
        t = Math.max(t, 1);
      }
    }
    walkable[r * COLS + c] = w;
    terrain[r * COLS + c] = t;
  }
}

export const cellOf = (x: number, z: number) => {
  const c = Math.floor((x - MIN_X) / CELL), r = Math.floor((z - MIN_Z) / CELL);
  return { c, r };
};

export function isWalkable(x: number, z: number) {
  const { c, r } = cellOf(x, z);
  if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return false;
  return walkable[r * COLS + c] === 1;
}

export const cellCenter = (c: number, r: number): Vec => v(MIN_X + (c + 0.5) * CELL, MIN_Z + (r + 0.5) * CELL);

/** Caminho de waypoints dos minions por lane e time. */
export function laneWaypoints(team: 0 | 1, lane: 0 | 1 | 2): Vec[] {
  const route = lane === 0 ? TOP_LANE : lane === 1 ? MID_LANE : BOT_LANE;
  const pts = route.map((p) => ({ ...p }));
  const full = [BASE[0], ...pts.slice(1, -1), BASE[1]];
  return team === 0 ? full : full.reverse();
}
