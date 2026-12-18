import { pixelLoop, fract } from "../game/pixel";

export function createAsteroidFieldLoader() {
  return pixelLoop("asteroid-field", 8, (g, t) => {
    g.stars(t * 22.5);
    const altitude = (s: number) => 18 + 10 * Math.sin((s * Math.PI) / 2);
    const sy = altitude(t);
    g.sprite(
      18,
      sy - 4,
      ["00.......", "01100....", ".011100..", "..0111100", ".011100..", "01100....", "00......."],
      [g.ink, g.blue],
    );
    g.rect(15, sy - 1, 5, 2, g.hot);
    for (let i = -1; i <= 2; i++) {
      const fire = Math.floor(t) + i,
        age = t - fire;
      const y = altitude(fire),
        x = 152 - age * 88;
      // A shot travels 80 pixels while the target travels 44.
      if (age < 0.5) {
        const r = 5;
        g.disk(x, y, r, g.dim);
        g.disk(x + 2 * Math.cos(t * Math.PI), y + 2 * Math.sin(t * Math.PI), 2, g.ink);
        g.rect(x - 1, y - r, 3, 1, g.pale);
        if (age >= 0) g.rect(28 + age * 160, y, 4, 1, g.hot);
      } else g.burst(108, y, age - 0.5);
    }
    for (let i = 0; i < 3; i++) {
      const x = 190 - 204 * fract(t / 2 + i / 3);
      g.disk(x, i === 1 ? 32 : 3, 2, g.pale);
    }
  });
}
