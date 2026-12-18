import { pixelLoop, arc, fract, triangle } from "../game/pixel";

export function createBouncingBallLoader() {
  return pixelLoop("bouncing-ball", 4, (g, t) => {
    g.rect(0, 31, 180, 1, g.dim);
    for (let i = 0; i < 9; i++) g.rect(5 + i * 20, 32, 8, 1, g.pale);
    for (let i = 5; i >= 0; i--) {
      const s = t - i * 0.045,
        x = 10 + 160 * triangle(s / 4),
        p = fract(s * 1.5);
      const y = 26 - 20 * arc(p);
      if (!i) {
        g.rect(x - 6, 30, 13, 1, g.dim);
        g.burst(x, 30, p * 0.66);
      }
      g.disk(x, y, i ? Math.ceil((6 - i) / 2) : 4, i ? g.pale : g.pop);
      if (!i) g.rect(x - 2, y - 2, 2, 2, g.paper);
    }
  });
}
