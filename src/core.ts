import { createRunnerLoader } from "./loaders/runner";
import { createPacmanLoader } from "./loaders/pacman";
import { createSnakeLoader } from "./loaders/snake";
import type {
  PixiLoaderInstance,
  PixiLoaderOptions,
  PixiLoaderPalette,
  PixiLoaderSceneContext,
  PixiLoaderSceneFactory,
  PixiLoaderTheme,
  PixiLoaderType,
} from "./types";

interface NormalizedOptions {
  readonly type: PixiLoaderType;
  readonly theme: PixiLoaderTheme;
  readonly speed: number;
  readonly pixelSize: number;
  readonly respectReducedMotion: boolean;
  readonly label: string;
}

const DEFAULT_OPTIONS: NormalizedOptions = {
  type: "runner",
  theme: "mono",
  speed: 1,
  pixelSize: 3,
  respectReducedMotion: true,
  label: "Loading",
};

const PALETTES: Record<PixiLoaderTheme, PixiLoaderPalette> = {
  mono: {
    background: "#ffffff",
    foreground: "#171717",
    muted: "#737373",
    accent: "#404040",
  },
  terminal: {
    background: "#06130b",
    foreground: "#7cff9b",
    muted: "#2e8f48",
    accent: "#d7ff64",
  },
  sunset: {
    background: "#24131d",
    foreground: "#ffd166",
    muted: "#ef476f",
    accent: "#06d6a0",
  },
};

const LOADERS: Record<PixiLoaderType, PixiLoaderSceneFactory> = {
  runner: createRunnerLoader,
  snake: createSnakeLoader,
  pacman: createPacmanLoader,
};

export function createPixiLoader(
  canvas: HTMLCanvasElement,
  options: PixiLoaderOptions = {},
): PixiLoaderInstance {
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new TypeError("pixi-loader requires an HTMLCanvasElement.");
  }

  const settings = normalizeOptions(options);
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("pixi-loader could not create a 2D canvas context.");
  }

  const scene = LOADERS[settings.type]();
  let animationFrame = 0;
  let lastFrameTime = 0;
  let running = false;
  let destroyed = false;
  let context = createSceneContext(canvas, ctx, settings);

  const reducedMotionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)") ?? null;

  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", settings.label);

  scene.setup?.(context);
  renderStillFrame();

  const resizeObserver = new ResizeObserver(() => {
    context = createSceneContext(canvas, ctx, settings);
    renderStillFrame();
  });
  resizeObserver.observe(canvas);

  function start(): void {
    if (destroyed || running || shouldReduceMotion()) return;

    running = true;
    lastFrameTime = performance.now();
    animationFrame = requestAnimationFrame(tick);
  }

  function stop(): void {
    running = false;
    cancelAnimationFrame(animationFrame);
  }

  function destroy(): void {
    stop();
    destroyed = true;
    resizeObserver.disconnect();
    scene.destroy?.();
  }

  function tick(now: number): void {
    if (!running) return;

    const deltaMs = Math.min(now - lastFrameTime, 50);
    lastFrameTime = now;

    scene.update(context, deltaMs);
    scene.render(context);

    animationFrame = requestAnimationFrame(tick);
  }

  function renderStillFrame(): void {
    scene.render(context);
  }

  function shouldReduceMotion(): boolean {
    return settings.respectReducedMotion && Boolean(reducedMotionQuery?.matches);
  }

  return {
    canvas,
    start,
    stop,
    destroy,
  };
}

function normalizeOptions(options: PixiLoaderOptions): NormalizedOptions {
  return {
    type: normalizeType(options.type),
    theme: normalizeTheme(options.theme),
    speed: clampNumber(options.speed ?? DEFAULT_OPTIONS.speed, 0.25, 4),
    pixelSize: clampNumber(options.pixelSize ?? DEFAULT_OPTIONS.pixelSize, 1, 12),
    respectReducedMotion: options.respectReducedMotion ?? DEFAULT_OPTIONS.respectReducedMotion,
    label: options.label ?? DEFAULT_OPTIONS.label,
  };
}

function normalizeType(type: PixiLoaderOptions["type"]): PixiLoaderType {
  return type && type in LOADERS ? type : DEFAULT_OPTIONS.type;
}

function normalizeTheme(theme: PixiLoaderOptions["theme"]): PixiLoaderTheme {
  return theme && theme in PALETTES ? theme : DEFAULT_OPTIONS.theme;
}

function createSceneContext(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  settings: NormalizedOptions,
): PixiLoaderSceneContext {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const width = Math.max(1, Math.round(rect.width || canvas.width || 300));
  const height = Math.max(1, Math.round(rect.height || canvas.height || 90));

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;

  return {
    canvas,
    ctx,
    width,
    height,
    pixelSize: settings.pixelSize,
    speed: settings.speed,
    palette: PALETTES[settings.theme],
  };
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
