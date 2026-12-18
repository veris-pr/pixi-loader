import { pixelLoop, fract } from "../game/pixel";

export function createRetroRacingLoader() {
  return pixelLoop("retro-racing", 6, (g, t) => {
    const bend = Math.sin((t * Math.PI) / 3);
    g.disk(125, 8, 6, g.gold);
    for (let x = 0; x < 180; x++) {
      const h = 3 + 2 * Math.sin(x * 0.18) + 2 * Math.sin(x * 0.09);
      g.rect(x, 12 - h, 1, h + 1, g.pale);
    }
    for (let y = 0; y < 24; y++) {
      const d = y / 24,
        x = 90 + bend * 30 * (1 - d) ** 2,
        w = 9 + 68 * d;
      const stripe = fract(t * 2 + 1 / (d + 0.17)) < 0.5;
      g.rect(0, y + 12, 180, 1, stripe ? g.leaf : g.dim);
      g.rect(x - w, y + 12, w * 2, 1, g.ink);
      for (const side of [-1, 1]) {
        g.rect(x + side * w, y + 12, 1 + 4 * d, 1, stripe ? g.hot : g.paper);
        if (stripe) g.rect(x + side * w * 0.35, y + 12, 1 + d, 1, g.paper);
      }
    }
    const d = fract(t / 3);
    const enemyX = 90 + 30 * bend * (1 - d) ** 2 + (6 + 32 * d) * (t < 3 ? -1 : 1);
    g.rect(enemyX - 3 - 5 * d, 12 + 25 * d, 6 + 10 * d, 3 + 5 * d, g.blue);
    g.rect(enemyX - 2 - 4 * d, 13 + 25 * d, 4 + 8 * d, 1 + 2 * d, g.ink);
    const car = 90 + 14 * bend;
    g.sprite(
      car - 10,
      24,
      [
        "....000000000000....",
        "...02111111111120...",
        "..0211111111111120..",
        ".022222222222222220.",
        "02222222222222222220",
        "01111000000000011110",
        "03333000111100033330",
        "00000000000000000000",
        "0000............0000",
      ],
      [g.ink, g.paper, g.hot, g.gold],
    );
  });
}
