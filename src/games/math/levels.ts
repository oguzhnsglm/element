export interface GapLevel {
  id: string;
  gameId: string;
  a: number;
  b: number;
  c: number;
  gap: [number, number];
  world?: { xMin: number; xMax: number; yMin: number; yMax: number };
}

// 6 quadratic levels for "Quadratic Gap Completion"
export const GAP_LEVELS: GapLevel[] = [
  {
    id: 'qgap-1',
    gameId: 'math.graph-bridge',
    a: 1,
    b: -5,
    c: 6, // roots 2,3
    gap: [0.5, 2.5]
  },
  {
    id: 'qgap-2',
    gameId: 'math.graph-bridge',
    a: 2,
    b: -6,
    c: 4, // roots 1,2
    gap: [0.5, 2.2]
  },
  {
    id: 'qgap-3',
    gameId: 'math.graph-bridge',
    a: 1,
    b: 1,
    c: -2, // roots ~0.78 and -2.56 (one negative)
    gap: [-1, 1.5]
  },
  {
    id: 'qgap-4',
    gameId: 'math.graph-bridge',
    a: 1,
    b: -4,
    c: 4, // tangency at x=2 (discriminant 0)
    gap: [1.2, 2.8]
  },
  {
    id: 'qgap-5',
    gameId: 'math.graph-bridge',
    a: 0.5,
    b: -1,
    c: -2, // non-integer roots
    gap: [-0.5, 2.5],
    world: { xMin: -10, xMax: 10, yMin: -6, yMax: 8 }
  },
  {
    id: 'qgap-6',
    gameId: 'math.graph-bridge',
    a: -1,
    b: 3,
    c: -2, // opens down, roots 1,2
    gap: [0.6, 2.2]
  }
];
