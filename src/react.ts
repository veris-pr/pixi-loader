import { createElement, useEffect, useRef } from "react";
import type { CanvasHTMLAttributes, ReactElement } from "react";

import { createPixiLoader } from "./core";
import type { PixiLoaderOptions } from "./types";

export interface PixiLoaderReactProps
  extends Omit<CanvasHTMLAttributes<HTMLCanvasElement>, "children">, PixiLoaderOptions {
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
}: PixiLoaderReactProps): ReactElement {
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

  return createElement("canvas", {
    ...canvasProps,
    ref: canvasRef,
  });
}
