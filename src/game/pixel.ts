import { createActionGameScene } from "./action-scene";
import type { PixiLoaderSceneContext, PixiLoaderType } from "../types";

// Short deterministic choreographies. Coordinates are logical pixels, time is seconds.
export function pixelLoop(
  name: PixiLoaderType,
  duration: number,
  draw: (g: Pixels, t: number) => void,
) {
  return createActionGameScene<{ time: number }, "advance">({
    name,
    createState: () => ({ time: 0 }),
    actions: {
      advance: {
        name: "advance",
        update(state, { speed, deltaMs }) {
          state.time = (state.time + (deltaMs * speed) / 1000) % duration;
        },
      },
    },
    controller: { selectActions: () => ["advance"] },
    render({ time }, scene) {
      const { ctx, width, height, palette } = scene;
      ctx.fillStyle = palette.background;
      ctx.fillRect(0, 0, width, height);
      const scale = Math.min(width / 180, height / 36);
      ctx.save();
      // Snap both edges of adjacent tiles to the same physical pixel.
      const ratio = ctx.getTransform().a;
      const unit = ratio * scale;
      ctx.setTransform(
        1,
        0,
        0,
        1,
        Math.round(((width - 180 * scale) * ratio) / 2),
        Math.round(((height - 36 * scale) * ratio) / 2),
      );
      ctx.beginPath();
      ctx.rect(0, 0, Math.round(180 * unit), Math.round(36 * unit));
      ctx.clip();
      draw(new Pixels(scene, unit), time);
      ctx.restore();
    },
  });
}

export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const fract = (n: number) => n - Math.floor(n);
export const arc = (p: number) => 4 * p * (1 - p);
export const triangle = (p: number) => 1 - Math.abs(2 * fract(p) - 1);
export function path(points: readonly (readonly number[])[], step: number) {
  const i = Math.floor(step) % points.length;
  const [x, y] = points[i],
    [u, v] = points[(i + 1) % points.length];
  return [mix(x, u, fract(step)), mix(y, v, fract(step))];
}

export class Pixels {
  readonly ink: string;
  readonly paper: string;
  readonly dim: string;
  readonly pop: string;
  readonly gold: string;
  readonly leaf: string;
  readonly hot: string;
  readonly blue: string;
  readonly pale: string;
  private ctx: CanvasRenderingContext2D;

  constructor(
    { ctx, palette: p }: PixiLoaderSceneContext,
    private unit: number,
  ) {
    this.ctx = ctx;
    this.ink = p.foreground;
    this.paper = p.background;
    this.dim = p.muted;
    this.pop = p.accent;
    this.gold = p.arcade?.gold ?? p.accent;
    this.leaf = p.arcade?.leaf ?? p.muted;
    this.hot = p.arcade?.hot ?? p.accent;
    this.blue = p.arcade?.blue ?? p.muted;
    this.pale = p.arcade?.pale ?? p.muted;
  }
  rect(x: number, y: number, w: number, h: number, color = this.ink) {
    this.ctx.fillStyle = color;
    const x0 = Math.round(x),
      y0 = Math.round(y);
    const left = Math.round(x0 * this.unit),
      top = Math.round(y0 * this.unit);
    const right = Math.round((x0 + Math.round(w)) * this.unit),
      bottom = Math.round((y0 + Math.round(h)) * this.unit);
    this.ctx.fillRect(left, top, right - left, bottom - top);
  }
  line(x: number, y: number, u: number, v: number, c = this.ink) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y))));
    for (let i = 0; i <= n; i++) this.rect(mix(x, u, i / n), mix(y, v, i / n), 1, 1, c);
  }
  sprite(x: number, y: number, rows: string[], colors: string[]) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") this.rect(x + i, y + j, 1, 1, colors[Number(row[i])]);
      }
    });
  }
  disk(x: number, y: number, r: number, c = this.ink) {
    for (let j = -r; j <= r; j++) {
      const d = Math.floor(Math.sqrt(r * r - j * j));
      this.rect(x - d, y + j, 2 * d + 1, 1, c);
    }
  }
  stars(offset = 0) {
    for (let i = 0; i < 32; i++) {
      const x = 180 * fract(i * 0.613 - offset / 180),
        y = ((i * i * 7 + i * 5) % 31) + 2;
      this.rect(x, y, 1, 1, this.pale);
      if (i % 8 === 2) this.spark(x, y, this.dim);
    }
  }
  spark(x: number, y: number, c = this.gold) {
    this.rect(x - 1, y, 3, 1, c);
    this.rect(x, y - 1, 1, 3, c);
  }
  burst(x: number, y: number, age: number) {
    if (age < 0 || age > 0.36) return;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      this.rect(
        x + Math.cos(a) * age * 24,
        y + Math.sin(a) * age * 22 + age * age * 12,
        1,
        age < 0.16 ? 2 : 1,
        i % 2 ? this.gold : this.hot,
      );
    }
  }
  clouds(offset: number) {
    for (let i = 0; i < 5; i++) {
      const x = 206 * fract(i * 0.213 - offset / 206) - 23,
        y = 3 + ((i * 5) % 8);
      this.rect(x, y + 3, 17, 1, this.pale);
      this.rect(x + 3, y + 1, 11, 2, this.pale);
      this.rect(x + 6, y - 1, 5, 2, this.pale);
    }
  }
  tree(x: number, y: number) {
    this.rect(x, y - 3, 1, 4);
    for (let j = 0; j < 3; j++) this.rect(x - j - 1, y - 7 + 2 * j, j * 2 + 3, 2, this.leaf);
    this.rect(x, y - 8, 1, 1, this.leaf);
  }
}
