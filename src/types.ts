export type PixiLoaderType = keyof typeof import("./registry").loaders;
export type PixiLoaderTheme = "mono" | "terminal" | "sunset" | "arcade";

export interface PixiLoaderOptions {
  readonly type?: PixiLoaderType;
  readonly theme?: PixiLoaderTheme;
  readonly speed?: number;
  readonly pixelSize?: number;
  readonly respectReducedMotion?: boolean;
  readonly label?: string;
}

export interface PixiLoaderInstance {
  readonly canvas: HTMLCanvasElement;
  start(): void;
  stop(): void;
  destroy(): void;
}

export interface PixiLoaderScene {
  readonly name: PixiLoaderType;
  setup?(context: PixiLoaderSceneContext): void;
  update(context: PixiLoaderSceneContext, deltaMs: number): void;
  render(context: PixiLoaderSceneContext): void;
  destroy?(): void;
}

export type PixiLoaderSceneFactory = () => PixiLoaderScene;

export interface PixiLoaderSceneContext {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
  readonly pixelSize: number;
  readonly speed: number;
  readonly palette: PixiLoaderPalette;
}

export interface PixiLoaderPalette {
  readonly background: string;
  readonly foreground: string;
  readonly muted: string;
  readonly accent: string;
  readonly arcade?: Readonly<{
    gold: string;
    leaf: string;
    hot: string;
    blue: string;
    pale: string;
  }>;
}
