import { pixelLoop, mix, arc } from "../game/pixel";

export function createLunarLanderLoader() {
  return pixelLoop("lunar-lander", 8, (g, t) => {
    t = (t + 1.4) % 8;
    g.stars();
    for (let x = 0; x < 180; x += 2) {
      const h = x > 65 && x < 115 ? 4 : 7 + Math.cos(x * 0.42) * 2 + Math.sin(x / 7) * 3;
      g.rect(x, 36 - h, 2, h, g.dim);
    }
    g.rect(70, 31, 40, 2);
    g.rect(72, 30, 4, 1, g.hot);
    g.rect(104, 30, 4, 1, g.hot);
    g.line(118, 26, 118, 16);
    g.rect(119, 16, 7, 4, g.pop);
    const p = Math.min(1, t / 3),
      q = Math.min(1, Math.max(0, (t - 5) / 3));
    const x = mix(-11, 90, 1 - (1 - p) ** 2) + 101 * q * q;
    const y = 4 + 17 * p * p * (3 - 2 * p) - 17 * q * q;
    if (p < 1 || q > 0) {
      const h = Math.min(9, 2 + 5 * Math.abs(Math.sin(t * 18)), 30 - y);
      g.rect(x - 1, y + 8, 3, h, g.hot);
      g.rect(x, y + 8, 1, h + 1, g.gold);
    }
    g.sprite(
      x - 7,
      y,
      [
        ".....00000.....",
        "....0111110....",
        "...011222110...",
        "...011222110...",
        "...011111110...",
        "..00000000000..",
        "....0111110....",
        "...0.00000.0...",
        "..0.........0..",
        ".000.......000.",
      ],
      [g.ink, g.gold, g.blue],
    );
    for (const s of [-1, 1])
      for (const age of [t - 2.8, t - 5])
        if (age > 0 && age < 0.7)
          g.rect(90 + s * (6 + 19 * age), 30 - 4 * arc(age / 0.7), 3, 1, g.pale);
  });
}
