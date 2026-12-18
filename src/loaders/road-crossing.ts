import { pixelLoop, fract, arc } from "../game/pixel";

export function createRoadCrossingLoader() {
  return pixelLoop("road-crossing", 6, (g, t) => {
    g.rect(0, 0, 180, 5, g.leaf);
    g.rect(0, 31, 180, 5, g.leaf);
    for (let lane = 0; lane < 3; lane++) {
      const y = 6 + lane * 8,
        dir = lane === 1 ? -1 : 1;
      for (let i = 0; i < 4; i++) {
        const x = 220 * fract(i / 4 + (dir * (t - (2.65 - lane))) / 6 + 0.095) - 20;
        g.rect(x, y + 1, 13, 4, [g.hot, g.blue, g.pop][lane]);
        g.rect(x + 3, y, 7, 2, g.ink);
        g.rect(x + 4, y, 5, 2, g.paper);
        g.rect(x + 1, y + 4, 3, 2);
        g.rect(x + 9, y + 4, 3, 2);
      }
      if (lane < 2) for (let i = 0; i < 15; i++) g.rect(i * 12, y + 7, 6, 1, g.pale);
    }
    const jump = t < 4 ? Math.min(1, fract(t) * 3) : 0;
    const y = 34 - 7.5 * Math.min(4, Math.floor(t) + jump) - arc(jump);
    if (t < 4.6)
      g.sprite(
        86,
        y - 4,
        [".00...00.", ".01...01.", "022222220", "020000020", ".0222220.", "00.....00"],
        [g.ink, g.paper, g.gold],
      );
    else g.burst(90, 3, t - 4.6);
  });
}
