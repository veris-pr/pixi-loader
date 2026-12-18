import { pixelLoop, fract } from "../game/pixel";

export function createCityBuilderLoader() {
  return pixelLoop("city-builder", 10, (g, t) => {
    t = (t + 4) % 10;
    const n = Math.floor(t);
    for (let i = 0; i < 9; i++) {
      const x = 90 + ((i % 3) - Math.floor(i / 3)) * 24,
        y = 14 + ((i % 3) + Math.floor(i / 3)) * 4;
      for (let k = -6; k <= 6; k++)
        g.rect(x - 21 + Math.abs(k) * 3, y + k, 43 - 6 * Math.abs(k), 1, g.pale);
    }
    for (let i = 0; i <= Math.min(n, 8); i++) {
      const x = 90 + ((i % 3) - Math.floor(i / 3)) * 24,
        y = 14 + ((i % 3) + Math.floor(i / 3)) * 4;
      const h =
        (7 + ((i * 7) % 8)) * (i === n ? Math.min(1, fract(t) * 2) : 1) * Math.min(1, (10 - t) * 2);
      for (let k = -8; k <= 8; k++) {
        const dy = Math.abs(k) * 0.4;
        g.rect(x + k, y - h - 3 + dy, 1, h + 2, k < 0 ? g.dim : g.ink);
        g.rect(x + k, y - h - 5 + dy, 1, 6 - 2 * dy, i % 2 ? g.pop : g.blue);
      }
      for (let j = 2; j < h - 1; j += 3)
        for (const k of [-6, -3, 3, 6]) g.rect(x + k, y - j - 1 + Math.abs(k) * 0.4, 1, 1, g.gold);
    }
  });
}
