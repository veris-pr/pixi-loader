import { describe, expect, it } from "vite-plus/test";

import { createRunnerLoader } from "./runner";
import type { PixiLoaderSceneContext } from "../types";

const context: PixiLoaderSceneContext = {
  canvas: {} as HTMLCanvasElement,
  ctx: {} as CanvasRenderingContext2D,
  width: 120,
  height: 36,
  pixelSize: 3,
  speed: 1,
  palette: {
    background: "#ffffff",
    foreground: "#171717",
    muted: "#737373",
    accent: "#404040",
  },
};

describe("createRunnerLoader", () => {
  it("creates isolated scene instances", () => {
    const first = createRunnerLoader();
    const second = createRunnerLoader();

    first.update(context, 1_000);

    expect(first).not.toBe(second);
  });
});
