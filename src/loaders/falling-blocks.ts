import { pixelLoop, fract } from "../game/pixel";

// Pairs of interlocking pieces fill a ten-cell well without covering a falling piece.
const shapes = [
  [
    [0, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  [
    [1, 0],
    [2, 0],
    [3, 0],
    [3, 1],
  ],
  [
    [4, 0],
    [5, 0],
    [4, 1],
    [5, 1],
  ],
  [
    [6, 1],
    [7, 1],
    [8, 1],
    [9, 1],
  ],
  [
    [6, 0],
    [7, 0],
    [8, 0],
    [9, 0],
  ],
];
export function createFallingBlocksLoader() {
  return pixelLoop("falling-blocks", 6, (g, t) => {
    t = (t + 2.3) % 6;
    const n = Math.floor(t),
      p = fract(t);
    g.rect(63, 0, 54, 36, g.pale);
    g.rect(64, 0, 52, 36, g.paper);
    g.rect(65, 33, 50, 1, g.dim);
    const colors = [g.pop, g.hot, g.gold, g.leaf, g.blue];
    const tile = (x: number, y: number, color: string) => {
      g.rect(x, y, 5, 5, color);
      g.rect(x + 1, y + 1, 3, 1, g.paper);
      g.rect(x, y + 4, 5, 1, g.ink);
    };
    if (n === 5 && p > 0.32) {
      for (let i = 0; i < 10; i++) g.burst(67 + i * 5, 28, p - 0.32);
    } else {
      for (let i = 0; i <= Math.min(n, 4); i++) {
        const drop = i === n ? Math.min(1, p / 0.82) : 1;
        const offset = (4 - shapes[i][0][0]) * Math.max(0, 1 - drop * 3);
        for (const [x, y] of shapes[i])
          tile(65 + (x + offset) * 5, 23 * drop * drop + 5 * y, colors[i]);
      }
    }
    const next = (n + 1) % 5;
    for (const [x, y] of shapes[next])
      tile(124 + (x - shapes[next][0][0]) * 5, 14 + 5 * y, colors[next]);
    for (let i = 0; i <= n; i++) g.rect(51, 29 - i * 4, 6, 2, g.pop);
  });
}
