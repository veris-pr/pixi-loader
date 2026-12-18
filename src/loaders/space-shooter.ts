import { pixelLoop } from "../game/pixel";

export function createSpaceShooterLoader() {
  return pixelLoop("space-shooter", 8, (g, t) => {
    g.stars(t * 22.5);
    const ship = (s: number) => 88 + 61 * Math.sin((s * Math.PI) / 2);
    const x = ship(t);
    g.sprite(
      x - 6,
      24,
      [
        "......0......",
        ".....010.....",
        ".....010.....",
        ".0..02120..0.",
        ".00022122000.",
        "0022221222200",
        "0112200022110",
        "00..0...0..00",
      ],
      [g.ink, g.gold, g.pop],
    );
    g.rect(x - 1, 31, 3, 2 + Math.round(Math.cos(t * 12 * Math.PI)), g.hot);
    for (let i = -1; i < 4; i++) {
      const start = (Math.floor(t * 2) + i) / 2,
        age = t - start;
      const cx = ship(start);
      if (age >= 0 && age < 0.32) g.rect(cx, 22 - age * 46, 1, 4, g.hot);
      if (age < 0.32) {
        const y = 4 + age * 6;
        g.sprite(
          cx - 5,
          y,
          [
            "..0.....0..",
            "...00000...",
            "..0100010..",
            ".000000000.",
            "0.0.....0.0",
            "..00...00..",
          ],
          [(start * 2) % 2 ? g.dim : g.ink, g.paper],
        );
      } else g.burst(cx, 8, age - 0.32);
    }
  });
}
