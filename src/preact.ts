import { h } from "preact";
import { useEffect, useRef } from "preact/hooks";
import type { JSX, VNode } from "preact";

import { createPixiLoader } from "./core";
import type { PixiLoaderOptions } from "./types";

export interface PixiLoaderPreactProps
  extends Omit<JSX.HTMLAttributes<HTMLCanvasElement>, "children">, PixiLoaderOptions {
  readonly autoStart?: boolean;
}

export function PixiLoader({
  autoStart = true,
  type,
  theme,
  speed,
  pixelSize,
  respectReducedMotion,
  label,
  ...canvasProps
}: PixiLoaderPreactProps): VNode {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const loader = createPixiLoader(canvasRef.current, {
      type,
      theme,
      speed,
      pixelSize,
      respectReducedMotion,
      label,
    });

    if (autoStart) loader.start();

    return () => {
      loader.destroy();
    };
  }, [autoStart, type, theme, speed, pixelSize, respectReducedMotion, label]);

  return h("canvas", {
    ...canvasProps,
    ref: canvasRef,
  });
}
