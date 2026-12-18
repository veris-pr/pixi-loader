import { pixelLoop, fract, triangle } from "../game/pixel";

export function createBrickBreakerLoader() {
  return pixelLoop("brick-breaker", 9, (g, t) => {
    const step = t * 2,
      hit = Math.floor(step),
      p = fract(step);
    const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 7, 6, 5, 4, 3, 2, 1, 0];
    const point = (i: number) => [30 + 15 * order[i % 18], i % 18 < 9 ? 12 : 7];
    const [x0, y0] = point(hit),
      [x1, y1] = point(hit + 1);
    for (let i = hit + 1; i < 18; i++) {
      const [x, y] = point(i);
      g.rect(x - 6, y - 5, 13, 4, i >= 9 ? g.pop : g.hot);
      g.rect(x - 5, y - 5, 10, 1, i % 2 ? g.dim : g.gold);
    }
    g.burst(x0, y0 - 2, p * 0.5);
    const x = x0 + (x1 - x0) * p,
      y = p < 0.5 ? y0 + (29 - y0) * 2 * p : y1 + (29 - y1) * triangle(p);
    g.disk(x, y, 1);
    g.rect(x - 11 + 3 * Math.sin(step * Math.PI * 2), 31, 22, 2);
    g.rect(16, 1, 1, 33, g.dim);
    g.rect(163, 1, 1, 33, g.dim);
  });
}
