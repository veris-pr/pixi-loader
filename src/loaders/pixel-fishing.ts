import { pixelLoop, arc, fract } from "../game/pixel";

export function createPixelFishingLoader() {
  return pixelLoop("pixel-fishing", 6, (g, t) => {
    g.clouds((t * 206) / 6);
    g.disk(154, 7, 5, g.gold);
    g.rect(0, 20, 180, 16, g.pale);
    for (let i = 0; i < 45; i++)
      g.rect(
        (i * 23 + t * 30) % 180,
        21 + ((i * 11) % 14),
        2 + (i % 5),
        1,
        i % 2 ? g.blue : g.paper,
      );
    g.rect(0, 15, 43, 3);
    g.rect(13, 18, 3, 11);
    g.rect(37, 18, 3, 11);
    g.sprite(
      27,
      4,
      [
        "...11111..",
        "..11111111",
        "..022220..",
        "..022020..",
        "...0000...",
        "..01111000",
        "..011110..",
        "..011110..",
        "..0000000.",
        "......0.0.",
        "......0.0.",
      ],
      [g.ink, g.pop, g.paper],
    );
    const pull = Math.min(1, Math.max(0, (t - 3.4) * 0.9)),
      cast = Math.max(0, t - 5);
    const hx = 73 - 19 * pull + 19 * cast,
      hy = 26 - 18 * pull + 18 * cast - 3 * arc(pull) + Math.sin(t * 2 * Math.PI);
    g.line(34, 11, 53, 2);
    g.line(53, 2, hx, hy, g.dim);
    g.rect(hx - 1, hy - 1, 3, 2, g.hot);
    const fx = t < 3.4 ? 142 - t * 20 : hx,
      fy = t < 3.4 ? 26 + Math.sin(t * 2 * Math.PI) : hy;
    if (t < 4.8)
      g.sprite(
        fx,
        fy - 2,
        ["..111...1", "011111.11", "101111111", "011111.11", "..111...1"],
        [g.ink, g.hot],
      );
    g.burst(68, 20, t - 3.62);
    for (let i = 0; i < 3; i++)
      g.rect(108 + i * 19, 30 + 2 * Math.sin(t * Math.PI + i), 5, 2, g.blue);
    g.rect(68 + fract(t) * 4, 20, 2, 1, g.paper);
  });
}
