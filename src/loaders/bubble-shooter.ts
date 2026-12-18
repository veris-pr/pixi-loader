import { pixelLoop, fract, mix } from "../game/pixel";

export function createBubbleShooterLoader() {
  return pixelLoop("bubble-shooter", 6, (g, t) => {
    const col = Math.floor(t),
      p = fract(t);
    const colors = [g.hot, g.pop, g.leaf, g.gold, g.blue, g.dim];
    const bubble = (x: number, y: number, c: string) => {
      g.disk(x, y, 3, c);
      g.rect(x - 1, y - 1, 2, 1, g.paper);
    };
    for (let i = 0; i < 6; i++) {
      const x = 50 + i * 16,
        c = colors[i];
      if (i < col || (i === col && p > 0.68)) continue;
      bubble(x - 4, 5, c);
      bubble(x + 4, 5, c);
    }
    const end = 50 + col * 16;
    if (p <= 0.68) bubble(mix(90, end, p / 0.68), mix(29, 11, p / 0.68), colors[col]);
    else {
      g.burst(end, 9, p - 0.68);
      g.burst(end - 5, 5, p - 0.68);
      g.burst(end + 5, 5, p - 0.68);
    }
    g.line(90, 31, mix(90, end, 0.25), 26);
    g.disk(90, 32, 4);
    g.rect(82, 34, 17, 2);
    bubble(103, 32, colors[(col + 1) % 6]);
  });
}
