import { pixelLoop, fract, arc } from "../game/pixel";

export function createPlatformJumperLoader() {
  return pixelLoop("platform-jumper", 8, (g, t) => {
    g.clouds(t * 25.75);
    const step = t,
      p = fract(step);
    const heights = [25, 21, 26, 23];
    const base = Math.floor(step);
    for (let j = -2; j < 5; j++) {
      const i = (base + j + 4) % 4,
        x = 58 + (j - p) * 40,
        y = heights[i];
      const w = i % 2 ? 22 : 28;
      g.rect(x - w / 2, y, w, 2, g.leaf);
      g.rect(x - w / 2 + 1, y + 2, w - 2, 3, g.ink);
      g.rect(x - w / 2 + 3, y + 5, w - 6, 2, g.dim);
      for (let k = 0; k < w - 4; k += 4) g.rect(x - w / 2 + k + 2, y + 2, 2, 1, g.leaf);
      g.rect(x - 6, y - 2, 1, 2, g.leaf);
      g.rect(x - 5, y - 1, 1, 1, g.leaf);
      if ((j === 1 && p < 0.88) || j > 1) {
        const s = Math.round(1 + Math.abs(Math.cos(6 * Math.PI * p)) * 1.5);
        g.rect(x - s, y - 10, 2 * s + 1, 6, g.ink);
        g.rect(x - s + 1, y - 11, 2 * s - 1, 8, g.ink);
        g.rect(x - s + 1, y - 10, 2 * s - 1, 6, g.gold);
        g.rect(x, y - 9, 1, 3, g.paper);
      }
      if (j === 0) g.burst(x, y - 10, p + 0.12);
      if (j === 1) g.burst(x, y - 10, p - 0.88);
    }
    const y = heights[base % 4] * (1 - p) + heights[(base + 1) % 4] * p - 10 * arc(p);
    g.sprite(
      52,
      y - 11,
      [
        "...000000...",
        "..02222220..",
        ".0222222220.",
        ".0220000000.",
        ".0201111010.",
        ".0201111010.",
        "00220000000.",
        "03222222220.",
        "0002222220..",
        p < 0.15 ? "..00000000.." : ".0000..0000.",
        p < 0.15 ? "..000..000.." : ".000....000.",
      ],
      [g.ink, g.paper, g.pop, g.hot],
    );
    g.rect(60, y - 7, 1, 2);
    g.rect(62, y - 7, 1, 2);
  });
}
