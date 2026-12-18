import { pixelLoop, path, fract } from "../game/pixel";

export function createPinballLoader() {
  return pixelLoop("pinball", 6, (g, t) => {
    g.rect(12, 1, 156, 34, g.pale);
    g.rect(14, 3, 152, 30, g.paper);
    const bumpers = [
      [45, 12],
      [86, 21],
      [126, 8],
      [136, 25],
    ];
    const route = [
      [22, 25],
      [38, 12],
      [75, 4],
      [80, 17],
      [61, 25],
      [94, 5],
      [119, 8],
      [129, 25],
      [159, 12],
      [153, 25],
      [92, 25],
      [27, 4],
    ];
    const s = t * 2,
      [x, y] = path(route, s);
    for (const [bx, by] of bumpers) {
      const near = Math.hypot(bx - x, by - y) < 9;
      g.disk(bx, by, 5, near ? g.hot : g.pop);
      g.disk(bx, by, 3, g.paper);
      g.disk(bx, by, 2, near ? g.gold : g.dim);
    }
    for (const [a, b, hit] of [
      [15, 32, 0],
      [45, 64, 4],
      [162, 148, 9],
    ]) {
      const end = 32 - 6 * Math.max(0, 1 - Math.abs(fract((s - hit) / 12 + 0.5) - 0.5) * 28);
      for (let i = 0; i < 3; i++) g.line(a, 28 + i, b, end + i);
    }
    g.disk(x, y, 2);
    g.rect(x, y - 1, 1, 1, g.paper);
  });
}
