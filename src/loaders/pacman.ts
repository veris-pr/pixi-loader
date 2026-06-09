import { createActionGameScene } from "../game/action-scene";
import type { GameAction, GameController } from "../game/action-scene";
import type { PixiLoaderPalette, PixiLoaderScene, PixiLoaderSceneContext } from "../types";

interface PacmanState {
  distance: number;
  mouthElapsedMs: number;
  spriteImage: HTMLImageElement | null;
  spriteLoaded: boolean;
}

type PacmanActionName = "advance";

interface Sprite {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

const WORLD_WIDTH = 160;
const WORLD_HEIGHT = 56;
const SPRITE_COLUMNS = 7;
const SPRITE_SIZE = 24;
const PIXEL = SPRITE_SIZE / SPRITE_COLUMNS;
const TRACK_Y = Math.floor((WORLD_HEIGHT - SPRITE_SIZE) / 2);
const BASE_SPEED_PX_PER_MS = 0.048;
const MOUTH_CYCLE_MS = 220;
const GHOST_GAP = 44;
const PELLET_SPACING = 16;
const PELLET_OFFSET = 12;
const PELLET_RADIUS = 2;
const PACMAN_SPRITE_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAA1wAAAGeCAYAAACAWgBSAAAws0lEQVR42u3d7XNV1cH///4B9mEf9En/lI4gWAnV4h1jscoYdQAVbysoMiK1dNBRBrG2KlWQindDLahFRdBiuRFboIDiDdCEQBJCoBJriKCwri6uoUNTkrOSLLL3Oef1m/k8+M33GvI+2evsfV7Bhu+EEL6Tc//85z+zTp8+ffr06dOnT58+ffqqtc8F0adPnz59+vTp06dPnz7g0qdPnz59+vTp06dPnz7gckH06dOnT58+ffr06dOnD7j06dOnT58+ffr06dOnD7j06dOnT58+ffr06dOnD7hcEH369OnTp0+fPn369OkDLn369OnTp0+fPn369OkDLn369OnTp0+fPn369OkDLhdEnz59+vTp06dPnz59+oBLnz59+vTp06dPnz59+oBLnz59+vTp06dPnz59+oDLBdGnT58+ffr06dOnT58+4NKnT58+ffr06dOnT58+4HJg9OnTp0+fPn369OnTB1wuiD59+vTp06dPnz59+vQBlz59+vTp06dPnz59+vQBlwOjT58+ffr06dOnT58+4HJB9OnTp0+fPn369OnTpw+49OnTp0+fPn369OnTp2/4wOUbqE+fPn369OnTp0+fPn3nps8F0adPnz59+vTp06dPnz7g0qdPnz59+vTp06dPnz7gckH06dOnT58+ffr06dOnD7j06dOnT58+ffr06dOnD7j06dOnT58+ffr06dOnD7hcEH369OnTp0+fPn369OkDLn369OnTp0+fPn369OkDLn369OnTp0+fPn369OkDLhdEnz59+vTp06dPnz59+oBLnz59+vTp06dPnz59+oBLnz59+vTp06dPnz59+oDLBdGnT58+ffr06dOnT58+4NKnT58+ffr06dOnT58+4HJg9OnTp0+fPn369OnTB1wuiD59+vTp06dPnz59+vQBlz59+vTp06dPnz59+vQBlwOjT58+ffr06dOnT58+4HJB9OnTp0+fPn369OnTpw+49OnTp0+fPn369OnTp2/4wOUbOPS+adOmhfPPP7/UW7duXXB9q7tv/PjxpT9nH330UXB966Nv8uTJpT+PW7ZsCa5vffQ98MADpT+Pq1atCq5vffQtXLgw/OQnPyn1Xn311VAr1/fdd98N3/k3aVJW1PnzhgMu1xe4gEsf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tdImTJgAXG5Y+vTp06dPnz59+oDr3K+joyOkXJBp06aV/rWsW7cupFy/ZcuWAZcblj59+vTp06dPnz7gAi7gckPQp0+fPn369OnTB1zABVzApU+fPn369OnTpw+4gAu4gMsNS58+ffr06dOnTx9wARdwuSHo06dPnz59+vTpAy7gAi7g0qdPnz59+vTp0wdcwAVcwOWGpU+fPn369OnTpw+4gAu43BD06dOnT58+ffr0ARdwARdw6dOnT58+ffr06QMu4AIu4HJD0KdPnz59+vTp01cz4ErdHXfckfXD+uTJk0NRF+TFF1/Mjo/W1tZQxIHesmVL9tfy3nvvBTcEffr06dOnT58+fcAFXMAFXPr06dOnT58+ffr0ARdwAZcbgj59+vTp06dPnz7gAi7gAi59+vTp06dPnz59wAVcwAVc+vTp06dPnz59+vQBF3ABlxuCPn369OnTp0+fviLBVfbAqVOnZv1Qf8stt4SiLvCzzz6bHSnd3d2hiAO4e/fu7K/ljTfeCN7A+vTp06dPnz59+mqpD7iAC7jcEPTp06dPnz59+vQBF3ABlxuCPn369OnTp0+fPuACLuACLn369OnTp0+fPn36qgFcW7duDevXr8+2CIWiLsiuXbsq9m3fvn1AO3HiRCHg6unpGXDr2Xbma29ubgYuffr06dOnT58+fcDlgujTp0+fPn369OnTp08fcOnTp0+fPn369OnTp08fcLkg+vTp06dPnz59+vTpAy4XRJ8+ffr06dOnT58+ffqAS58+ffr06dOnT58+ffqAywXRp0+fPn369OnTp08fcLkg+vTp06dPnz59+vTp0wdc+vTp06dPnz59+vTp0wdcLog+ffr06dOnT58+ffqAq+4uSPy/P3z4cOhvra2tWVfp6w10p//cQ4cOBde3uvuOHDlSteev9zo7O4PrW86+HNe3LOdvsOesXs7fokWLwtNPP93nFixYkHWn/9xly5aF3N+/9evXhxUrVgxpb7/99qD29ddfh5zX9x//+EfYuHHj/2zr1q1Zd7avEb92zvPX09MTVq1aNai99tprQ9qGDRuC54c+4KqCC9LU1HTq5lML6+joAK4q72tpaamZ89je3g5cJew7efJkzZyxuIMHDwJXP2toaAjnn3/+sK+xsTE7uBYvXhxmzJhRyL788sus4Nq+fXt4/vnnC1n82jnPX/ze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qvK++G9XVev5672vv/4auEral+P6luX85brvOX/69OnTpw+49OnTp0+fPn369OnTpw+4XBB9+vTp06dPnz59+vQBlwuiT58+ffr06dOnT58+fcClT58+ffr06dOnT58+fcDlgujTp0+fPn369OnTpw+4XBB9+vTp06dPnz59+vTpAy59+vTp06dPnz59+vTpAy4XRJ8+ffr06dOnT58+fcDlgujTp0+fPn369OnTp09fdYNr5cqVIWVHjhwJDow+ffr06dOnT58+ffqAawAv+N//X0jZu+++C1z69OnTp0+fPn369OkDLuDSp0+fPn369OnTp0+fvjPAVVRgKrhWrFgRXGB9+vTp06dPnz59+vRVYx9wOTD69OnTp0+fPn369OkDLgdGnz59+vTp06dPnz59wAVc+vTp06dPnz59+vTp0wdcDow+ffr06dOnT58+ffqAy4HRp0+fPn369OnTp08fcAGXPn369OnTp0+fPn369AGXA6NPnz59+vTp06dPn77aBJcLok+fPn369OnTp0+fPuByQfTp06dPnz59+vTp06cPuPTp06dPnz59+vTp06cPuFwQffr06dOnT58+ffr0AZcLok+fPn369OnTp0+fPn3ApU+fPn369OnTp0+fPn3A5YLo06dPnz59+vTp06cPuFwQffr06dOnT58+ffr06QMuffr06dOnT58+ffr06QMuF0SfPn369OnTp0+fPn3A5YLo06dPnz59+vTp06dPH3Dp06dPnz59+vTp06dPXznB5RuoT58+ffr06dOnT58+feemzwXRp0+fPn369OnTp0+fPuDSp0+fPn369OnTp0+fPuByQfTp06dPnz59+vTp06cPuPTp06dPnz59+vTp06cPuPTp06dPnz59+vTp06cPuFwQffr06dOnT58+ffr06QMuffr06dOnT58+ffr06QMuffr06dOnT58+ffr06QMuF0SfPn369OnTp0+fPn36gEufPn369OnTp0+fPn36gEufPn369OnTp0+fPn36gMsF0adPnz59+vTp06dPnz7g0qdPnz59+vTp06dPn75h6Ps/KjEdHMyFRncAAAAASUVORK5CYII=";

const SPRITES = {
  ghost: { x: 30, y: 40, w: 144, h: 144 },
  pacmanOpen: { x: 30, y: 234, w: 93, h: 134 },
  pacmanHalf: { x: 194, y: 234, w: 124, h: 134 },
  pacmanClosed: { x: 347, y: 234, w: 135, h: 134 },
} as const satisfies Record<string, Sprite>;

const PACMAN_OPEN = [
  "0111100",
  "1111000",
  "1110000",
  "1100000",
  "1110000",
  "1111000",
  "0111100",
] as const;

const PACMAN_HALF = [
  "0111110",
  "1111100",
  "1111000",
  "1110000",
  "1111000",
  "1111100",
  "0111110",
] as const;

const PACMAN_CLOSED = [
  "0111110",
  "1111111",
  "1111111",
  "1111111",
  "1111111",
  "1111111",
  "0111110",
] as const;

const GHOST = [
  "0111110",
  "1111111",
  "1111111",
  "1111111",
  "1111111",
  "1111111",
  "1010101",
] as const;

export function createPacmanLoader(): PixiLoaderScene {
  return createActionGameScene<PacmanState, PacmanActionName>({
    name: "pacman",
    createState() {
      return {
        distance: 0,
        mouthElapsedMs: 0,
        spriteImage: null,
        spriteLoaded: false,
      };
    },
    actions: {
      advance,
    },
    controller,
    setup(state) {
      if (typeof Image === "undefined") return;

      const image = new Image();
      image.onload = () => {
        state.spriteLoaded = true;
      };
      image.src = PACMAN_SPRITE_URL;
      state.spriteImage = image;
    },
    render: renderPacman,
  });
}

const controller: GameController<PacmanState, PacmanActionName> = {
  selectActions() {
    return ["advance"];
  },
};

const advance: GameAction<PacmanState> = {
  name: "advance",
  update(state, context) {
    state.distance = wrapWorld(
      state.distance + context.deltaMs * context.speed * BASE_SPEED_PX_PER_MS,
    );
    state.mouthElapsedMs =
      (state.mouthElapsedMs + context.deltaMs * context.speed) % MOUTH_CYCLE_MS;
  },
};

function renderPacman(state: PacmanState, context: PixiLoaderSceneContext): void {
  const { ctx, width, height, palette } = context;
  const scale = Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT);
  const offsetX = Math.floor((width - WORLD_WIDTH * scale) / 2);
  const offsetY = Math.floor((height - WORLD_HEIGHT * scale) / 2);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  drawMaze(ctx, palette);
  drawPellets(ctx, state, palette);
  drawWrappedActor(ctx, state.distance - SPRITE_SIZE / 2, (x) => {
    drawPacman(ctx, x, TRACK_Y, state, palette);
  });
  drawWrappedActor(ctx, wrapWorld(state.distance - GHOST_GAP) - SPRITE_SIZE / 2, (x) => {
    drawGhost(ctx, x, TRACK_Y, state, palette);
  });

  ctx.restore();
}

function drawMaze(ctx: CanvasRenderingContext2D, palette: PixiLoaderPalette): void {
  ctx.fillStyle = palette.muted;
  ctx.fillRect(0, TRACK_Y - PIXEL, WORLD_WIDTH, PIXEL);
  ctx.fillRect(0, TRACK_Y + SPRITE_SIZE, WORLD_WIDTH, PIXEL);
}

function drawPellets(
  ctx: CanvasRenderingContext2D,
  state: PacmanState,
  palette: PixiLoaderPalette,
): void {
  ctx.fillStyle = palette.accent;

  for (let x = PELLET_OFFSET; x < WORLD_WIDTH; x += PELLET_SPACING) {
    const distanceAhead = wrapWorld(x - state.distance);

    if (distanceAhead <= SPRITE_SIZE / 2 || distanceAhead > WORLD_WIDTH - GHOST_GAP) continue;

    ctx.fillRect(
      x - PELLET_RADIUS,
      WORLD_HEIGHT / 2 - PELLET_RADIUS,
      PELLET_RADIUS * 2,
      PELLET_RADIUS * 2,
    );
  }
}

function drawPacman(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  state: PacmanState,
  palette: PixiLoaderPalette,
): void {
  const sprite = selectPacmanSprite(state);

  if (state.spriteLoaded && state.spriteImage) {
    drawSprite(ctx, state.spriteImage, sprite, x, y);
    return;
  }

  drawBitmap(
    ctx,
    sprite === SPRITES.pacmanOpen
      ? PACMAN_OPEN
      : sprite === SPRITES.pacmanClosed
        ? PACMAN_CLOSED
        : PACMAN_HALF,
    x,
    y,
    palette.foreground,
  );
}

function drawGhost(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  state: PacmanState,
  palette: PixiLoaderPalette,
): void {
  if (state.spriteLoaded && state.spriteImage) {
    drawSprite(ctx, state.spriteImage, SPRITES.ghost, x, y);
    return;
  }

  drawBitmap(ctx, GHOST, x, y, palette.muted);

  ctx.fillStyle = palette.background;
  ctx.fillRect(x + PIXEL, y + PIXEL * 2, PIXEL, PIXEL);
  ctx.fillRect(x + PIXEL * 4, y + PIXEL * 2, PIXEL, PIXEL);
  ctx.fillStyle = palette.foreground;
  ctx.fillRect(x + PIXEL * 2, y + PIXEL * 2, PIXEL, PIXEL);
  ctx.fillRect(x + PIXEL * 5, y + PIXEL * 2, PIXEL, PIXEL);
}

function selectPacmanSprite(state: PacmanState): Sprite {
  const progress = state.mouthElapsedMs / MOUTH_CYCLE_MS;

  if (progress < 0.25) return SPRITES.pacmanOpen;
  if (progress < 0.5) return SPRITES.pacmanHalf;
  if (progress < 0.75) return SPRITES.pacmanClosed;
  return SPRITES.pacmanHalf;
}

function drawSprite(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  sprite: Sprite,
  x: number,
  y: number,
): void {
  const height = SPRITE_SIZE;
  const width = Math.round((sprite.w / sprite.h) * height);

  ctx.drawImage(image, sprite.x, sprite.y, sprite.w, sprite.h, x, y, width, height);
}

function drawBitmap(
  ctx: CanvasRenderingContext2D,
  rows: readonly string[],
  x: number,
  y: number,
  color: string,
): void {
  ctx.fillStyle = color;

  rows.forEach((row, rowIndex) => {
    for (let columnIndex = 0; columnIndex < row.length; columnIndex++) {
      if (row[columnIndex] === "1") {
        ctx.fillRect(x + columnIndex * PIXEL, y + rowIndex * PIXEL, PIXEL, PIXEL);
      }
    }
  });
}

function drawWrappedActor(
  ctx: CanvasRenderingContext2D,
  x: number,
  draw: (wrappedX: number) => void,
): void {
  for (const wrappedX of [x - WORLD_WIDTH, x, x + WORLD_WIDTH]) {
    if (wrappedX > -SPRITE_SIZE && wrappedX < WORLD_WIDTH) {
      draw(wrappedX);
    }
  }
}

function wrapWorld(value: number): number {
  return (value + WORLD_WIDTH) % WORLD_WIDTH;
}
