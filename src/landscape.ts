// A low-resolution dusk panorama, drawn once at the current viewport size.
export function paintLandscape(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = (canvas.width = Math.round(innerWidth / 3)),
    h = (canvas.height = Math.round(innerHeight / 3));
  let seed = 190;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rect = (x: number, y: number, a: number, b: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b));
  };
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.82);
  ["#100e29", "#242052", "#50408e", "#9664c1", "#ed8eae", "#ffc09e"].forEach((color, i) =>
    sky.addColorStop(i / 5, color),
  );
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 420; i++) {
    const x = rand() * w,
      y = rand() * h * 0.53;
    rect(x, y, 1, 1, rand() > 0.7 ? "#fff3df" : "#d9d1ff75");
    if (i % 26 === 0) {
      rect(x - 1, y, 3, 1, "#ffefceaa");
      rect(x, y - 2, 1, 5, "#ffefceaa");
    }
  }
  const moonX = Math.round(w * 0.135),
    moonY = Math.round(h * 0.25);
  const radius = Math.min(18, Math.round(w * 0.044));
  const glow = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, 4 * radius);
  glow.addColorStop(0, "#ffced850");
  glow.addColorStop(1, "#ffd0de00");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  for (let y = -radius; y <= radius; y++)
    for (let x = -radius; x <= radius; x++) {
      if (
        Math.hypot(x, y) <= radius &&
        Math.hypot(x - radius * 0.48, y + radius * 0.33) > radius * 0.9
      )
        rect(moonX + x, moonY + y, 1, 1, y > radius * 0.7 ? "#ffd19c" : "#fff2c6");
    }
  for (const [x, y] of [
    [0.83, 0.26],
    [0.91, 0.17],
    [0.08, 0.41],
  ]) {
    for (let i = 0; i < 19; i++)
      rect(w * x + i, h * y - i / 2, 1, 1, i < 4 ? "#ffe8ee" : i < 9 ? "#d0b4ed99" : "#d0b4ed44");
  }
  for (let i = 0; i < 23; i++) {
    const x = rand() * w,
      y = h * (0.37 + 0.3 * rand());
    const shade = rand() > 0.5 ? "#ffb9ba55" : "#ac88dc77";
    for (let k = 0; k < 8; k++)
      rect(x + rand() * 38, y - rand() * 5, 4 + rand() * 19, 1 + rand() * 1.5, shade);
  }
  const horizon = Math.floor(h * 0.8);
  function pine(x: number, y: number, size: number, color: string) {
    rect(x, y - size, 1, size + 1, color);
    for (let j = 1; j < size * 0.9; j++) {
      const r = j * (0.1 + 0.055 * Math.sin((25 * j) / size) + 0.08 * rand());
      rect(x - r, y - size + j, 2 * r + 1, 1, color);
    }
  }
  const peak = (x: number) => Math.abs(x / w - 0.5) * 2;
  for (let i = 0; i < 3; i++) {
    let jitter = 0;
    const color = ["#7451a2", "#49387d", "#282553"][i];
    for (let x = 0; x < w; x++) {
      jitter = 0.86 * jitter + rand() * 2 - 1;
      const f = x / w;
      const edge = peak(x);
      const ridge =
        Math.abs(Math.sin(f * 17 + 1 + i * 4)) * 0.08 + Math.abs(Math.sin(f * 41 + i)) * 0.025;
      const y = h * (0.68 + i * 0.06 - edge * (0.18 - i * 0.03) + ridge) + jitter;
      rect(x, y, 1, horizon - y + 1, color);
      if (i === 0) rect(x, y, 1, 1 + rand() * 3, "#b77aba");
      if (i === 2 && rand() > 0.34) pine(x, y, 3 + rand() * h * 0.055 * edge, color);
    }
  }
  const lake = ctx.createLinearGradient(0, horizon, 0, h);
  lake.addColorStop(0, "#a473c4");
  lake.addColorStop(1, "#272655");
  ctx.fillStyle = lake;
  ctx.fillRect(0, horizon, w, h - horizon);
  for (let j = 0; j < w * 1.5; j++)
    rect(
      rand() * w,
      horizon + rand() * (h - horizon),
      rand() * 9,
      1,
      rand() > 0.35 ? "#26185744" : "#ffb5d244",
    );
  for (let layer = 0; layer < 2; layer++) {
    const color = layer ? "#100f29" : "#1a183e";
    for (let x = 0; x < w; x++) {
      const y = h * (1.29 + layer * 0.07 - 0.49 * peak(x)) + Math.sin(x / 12) * 2;
      rect(x, y, 1, h, color);
      if (rand() < 0.15) pine(x, y, 5 + h * rand() * (0.08 + 0.21 * layer) * peak(x), color);
    }
  }
  for (const edge of [0, w]) {
    for (const [distance, size] of [
      [0.02, 0.31],
      [0.065, 0.185],
      [0.095, 0.14],
    ])
      pine(edge + (edge ? -1 : 1) * w * distance, h * 0.94, h * size, "#100f29");
  }
}
