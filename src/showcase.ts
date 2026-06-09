import { createPixiLoader } from "./index";
import type { PixiLoaderTheme, PixiLoaderType } from "./types";

for (const canvas of document.querySelectorAll<HTMLCanvasElement>("canvas[data-loader]")) {
  const loader = createPixiLoader(canvas, {
    type: parseLoaderType(canvas.dataset.loader),
    theme: parseLoaderTheme(canvas.dataset.theme),
    label: canvas.dataset.label,
    respectReducedMotion: false,
    speed: 1,
  });

  loader.start();
}

function parseLoaderType(value: string | undefined): PixiLoaderType | undefined {
  switch (value) {
    case "runner":
    case "snake":
    case "pacman":
      return value;
    default:
      return undefined;
  }
}

function parseLoaderTheme(value: string | undefined): PixiLoaderTheme | undefined {
  switch (value) {
    case "mono":
    case "terminal":
    case "sunset":
      return value;
    default:
      return undefined;
  }
}
