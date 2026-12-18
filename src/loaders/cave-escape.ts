import { pixelLoop, fract } from "../game/pixel";

export function createCaveEscapeLoader() {
  return pixelLoop("cave-escape", 8, (g, t) => {
    const drift = t * 45;
    const middle = (x: number) => 18 + 6 * Math.sin(((x + drift) * Math.PI) / 45);
    for (let x = 0; x < 180; x += 2) {
      const y = middle(x),
        noise = 2 * Math.cos(((x + drift) * Math.PI) / 9);
      g.rect(x, 0, 2, y - 10 + noise, g.dim);
      g.rect(x, 0, 2, y - 13 + noise);
      g.rect(x, y + 10 + noise, 2, 20, g.dim);
      g.rect(x, y + 13 + noise, 2, 20);
    }
    const y = middle(48);
    g.sprite(
      37,
      y - 3,
      [
        "..........00000..",
        "0........0222210.",
        "00......022221110",
        "00000000022221110",
        "0......0022222220",
        ".........0000000.",
        "..........0..0...",
        ".........0000000.",
      ],
      [g.ink, g.paper, g.pop],
    );
    g.rect(49, y - 5, 1, 3);
    const r = 2 + 6 * Math.abs(Math.sin(t * Math.PI * 12));
    g.rect(49 - r, y - 5, 2 * r + 1, 1);
    for (let i = 0; i < 5; i++) {
      const x = 180 * fract(i / 5 - t / 4);
      if (x > 57) g.spark(x, middle(x));
    }
  });
}
