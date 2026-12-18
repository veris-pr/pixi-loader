import { describe, expect, it } from "vite-plus/test";
import { loaders } from "../registry";
import type { PixiLoaderSceneContext } from "../types";

function drawing() {
  const pixels: string[] = [];
  const ctx = {
    fillStyle: "",
    fillRect(x: number, y: number, w: number, h: number) {
      if (![x, y, w, h].every(Number.isFinite)) throw Error("Non-finite coordinates");
      pixels.push([x, y, w, h, this.fillStyle].join(","));
    },
    save() {},
    getTransform() {
      return { a: 1 };
    },
    setTransform() {},
    beginPath() {},
    rect() {},
    clip() {},
    restore() {},
  };
  const context: PixiLoaderSceneContext = {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    canvas: {} as HTMLCanvasElement,
    width: 180,
    height: 36,
    pixelSize: 1,
    speed: 1,
    palette: { background: "white", foreground: "black", muted: "grey", accent: "blue" },
  };
  return { context, pixels };
}
describe("Pixel scene clocks", () => {
  for (const [name, { create }] of Object.entries(loaders)) {
    if (["runner", "snake", "pacman"].includes(name)) continue;
    it(name + " isolates instances and scales elapsed time", () => {
      const a = create(),
        b = create();
      expect(a.name).toBe(name);
      const initial = drawing(),
        moved = drawing(),
        still = drawing(),
        fast = drawing();
      a.render(initial.context);
      for (let i = 0; i < 9; i++) a.update(moved.context, 37);
      a.render(moved.context);
      b.render(still.context);
      expect(still.pixels).toEqual(initial.pixels);
      expect(moved.pixels).not.toEqual(initial.pixels);
      b.update({ ...fast.context, speed: 3 }, 111);
      b.render(fast.context);
      expect(fast.pixels).toEqual(moved.pixels);
    });
  }
});
