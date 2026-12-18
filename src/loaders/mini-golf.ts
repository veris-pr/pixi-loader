import { pixelLoop, arc, mix } from "../game/pixel";

function hill(x: number) {
  return (
    27 - 6 * Math.max(0, 1 - Math.abs(x - 116) / 21) - 3 * Math.max(0, 1 - Math.abs(x - 61) / 12)
  );
}
export function createMiniGolfLoader() {
  return pixelLoop("mini-golf", 6, (g, t) => {
    g.clouds(0);
    for (let x = 0; x < 180; x++) {
      const h = hill(x);
      g.rect(x, h, 1, 36 - h, g.leaf);
      g.rect(x, h, 1, 1, g.ink);
    }
    g.tree(5, 26);
    g.tree(170, 26);
    g.rect(150, 26, 5, 4);
    g.rect(154, 9, 1, 18);
    g.rect(155, 9, 9, 5, g.hot);
    const flight = Math.min(1, Math.max(t - 0.2, 0) / 1.8),
      roll = Math.min(1, Math.max(0, t - 2) / 2);
    const x = 18 + 75 * flight + 59 * (1 - (1 - roll) ** 2);
    const y =
      (flight < 1 ? 27 : hill(x)) -
      2 -
      19 * arc(flight) -
      4 * arc(Math.min(1, roll * 2)) +
      Math.max(0, t - 4) * 6;
    if (t < 4.55) g.disk(x, y, 1, g.pop);
    g.burst(152, 25, t - 4);
    g.line(12, 16, mix(8, 20, Math.min(1, t * 4)), 25);
    g.rect(16, 25, 4, 1);
  });
}
