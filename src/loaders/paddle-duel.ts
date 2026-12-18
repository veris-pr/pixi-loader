import { pixelLoop, triangle, fract, mix } from "../game/pixel";

export function createPaddleDuelLoader() {
  return pixelLoop("paddle-duel", 6, (g, t) => {
    const leg = t / 1.5,
      x = 11 + 158 * triangle(leg / 2);
    const yAt = (s: number) => 3 + 29 * triangle(s * 0.75 + 0.12);
    for (let i = 0; i < 6; i++) g.rect(90, 2 + 6 * i, 1, 3, g.pale);
    // Each paddle meets the ball at impact and eases to the next intercept.
    const aim = (side: number) => {
      const previous = side + Math.floor((leg - side) / 2) * 2;
      const phase = (leg - previous) / 2;
      return mix(yAt(previous), yAt(previous + 2), phase * phase * (3 - 2 * phase));
    };
    g.rect(7, Math.max(0, Math.min(25, aim(0) - 5)), 2, 11);
    g.rect(171, Math.max(0, Math.min(25, aim(1) - 5)), 2, 11, g.pop);
    for (let i = 3; i >= 0; i--)
      g.disk(
        11 + 158 * triangle((leg - i * 0.015) / 2),
        yAt(leg - i * 0.015),
        1,
        i ? g.pale : g.hot,
      );
    g.burst(x < 90 ? 10 : 170, yAt(Math.floor(leg)), fract(leg) * 1.5);
  });
}
