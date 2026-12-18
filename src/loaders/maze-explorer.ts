import { pixelLoop, path } from "../game/pixel";

// The return corridor at the left completes a circuit through the dead ends.
const route = [
  [5, 4],
  [32, 4],
  [32, 20],
  [60, 20],
  [60, 4],
  [92, 4],
  [92, 12],
  [110, 12],
  [110, 4],
  [145, 4],
  [145, 20],
  [160, 20],
  [160, 4],
  [174, 4],
  [174, 31],
  [100, 31],
  [100, 20],
  [77, 20],
  [77, 31],
  [20, 31],
  [20, 15],
  [5, 15],
];
const branches = [
  [
    [19, 4],
    [19, 9],
  ],
  [
    [5, 15],
    [5, 31],
    [11, 31],
  ],
  [
    [20, 24],
    [46, 24],
  ],
  [
    [45, 20],
    [45, 4],
    [51, 4],
  ],
  [
    [32, 10],
    [37, 10],
  ],
  [
    [60, 12],
    [78, 12],
    [78, 4],
  ],
  [
    [70, 20],
    [70, 25],
    [60, 25],
  ],
  [
    [86, 20],
    [86, 26],
  ],
  [
    [110, 12],
    [110, 22],
    [125, 22],
  ],
  [
    [122, 4],
    [122, 13],
    [135, 13],
    [135, 22],
  ],
  [
    [152, 31],
    [152, 26],
  ],
  [
    [166, 31],
    [166, 15],
  ],
];
const lengths = route.map(([x, y], i) => {
  const [u, v] = route[(i + 1) % route.length];
  return Math.abs(u - x) + Math.abs(v - y);
});
const total = lengths.reduce((a, b) => a + b);
function point(distance: number) {
  let d = (distance + total) % total;
  for (let i = 0; i < lengths.length; i++) {
    if (d < lengths[i]) return path(route, i + d / lengths[i]);
    d -= lengths[i];
  }
  return route[0];
}
export function createMazeExplorerLoader() {
  return pixelLoop("maze-explorer", 10, (g, t) => {
    g.rect(0, 0, 180, 36, g.pale);
    for (const way of [[...route, route[0]], ...branches]) {
      for (let i = 1; i < way.length; i++) {
        const [x, y] = way[i - 1],
          [u, v] = way[i];
        g.rect(
          Math.min(x, u) - 2,
          Math.min(y, v) - 2,
          Math.abs(x - u) + 5,
          Math.abs(y - v) + 5,
          g.paper,
        );
      }
    }
    for (let i = 0; i < total; i += 8) {
      const [x, y] = point(i);
      g.rect(x, y, 1, 1, g.gold);
    }
    for (let i = 30; i >= 0; i--) {
      const [x, y] = point((t * total) / 10 - i);
      g.rect(x - 1, y - 1, 3, 3, i === 0 ? g.ink : i < 16 ? g.pop : g.dim);
      if (i === 0) g.rect(x, y, 1, 1, g.paper);
    }
  });
}
