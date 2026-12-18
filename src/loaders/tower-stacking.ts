import { pixelLoop, fract } from "../game/pixel";

export function createTowerStackingLoader() {
  return pixelLoop("tower-stacking", 8, (g, t) => {
    g.clouds(0);
    g.rect(0, 34, 180, 2, g.leaf);
    for (let x = 5; x < 180; x += 15) if (x < 70 || x > 110) g.tree(x, 33);
    const count = Math.floor(t),
      p = fract(t);
    for (let i = 0; i <= Math.min(count, 6); i++) {
      const slide = (i % 2 ? 1 : -1) * 54 * Math.cos(p * 5);
      const x = i < count ? 74 : 74 + slide * Math.max(0, 1 - p / 0.7);
      const y =
        30 -
        4 * i -
        (i < count ? 0 : 4 * Math.max(0, 1 - p / 0.8)) -
        39 * Math.max(0, t - 7.3) ** 2 * 2.2;
      g.rect(x, y, 32, 4);
      g.rect(x + 1, y, 30, 3, i % 2 ? g.pop : g.blue);
      for (let k = 3; k < 30; k += 6) g.rect(x + k, y + 1, 3, 1, g.paper);
    }
    if (count < 7) {
      g.burst(75, 31 - count * 4, p - 0.8);
      g.burst(105, 31 - count * 4, p - 0.8);
    } else g.spark(90, 3);
  });
}
