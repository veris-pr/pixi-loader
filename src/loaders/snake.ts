import { createActionGameScene } from "../game/action-scene";
import type { GameAction, GameController } from "../game/action-scene";
import type { PixiLoaderPalette, PixiLoaderScene, PixiLoaderSceneContext } from "../types";

interface GridPoint {
  x: number;
  y: number;
}

interface SnakeState {
  elapsedMs: number;
  headIndex: number;
  length: number;
  foodIndex: number;
}

type SnakeActionName = "move" | "eat";

const GRID_COLUMNS = 24;
const GRID_ROWS = 12;
const CELL_SIZE = 4;
const WORLD_WIDTH = GRID_COLUMNS * CELL_SIZE;
const WORLD_HEIGHT = GRID_ROWS * CELL_SIZE;
const BASE_STEP_MS = 120;
const INITIAL_LENGTH = 5;
const MAX_LENGTH = 14;
const FOOD_DISTANCE = 11;

const SNAKE_PATH = createLoopPath();

export function createSnakeLoader(): PixiLoaderScene {
  return createActionGameScene<SnakeState, SnakeActionName>({
    name: "snake",
    createState() {
      return {
        elapsedMs: 0,
        headIndex: 0,
        length: INITIAL_LENGTH,
        foodIndex: FOOD_DISTANCE,
      };
    },
    actions: {
      move: moveSnake,
      eat: eatFood,
    },
    controller: snakeController,
    render: renderSnake,
  });
}

const snakeController: GameController<SnakeState, SnakeActionName> = {
  selectActions() {
    return ["move", "eat"];
  },
};

const moveSnake: GameAction<SnakeState> = {
  name: "move",
  update(state, context) {
    const stepMs = BASE_STEP_MS / context.speed;
    state.elapsedMs += context.deltaMs;

    while (state.elapsedMs >= stepMs) {
      state.elapsedMs -= stepMs;
      state.headIndex = nextPathIndex(state.headIndex);
    }
  },
};

const eatFood: GameAction<SnakeState> = {
  name: "eat",
  update(state) {
    if (state.headIndex === state.foodIndex) {
      state.length = state.length >= MAX_LENGTH ? INITIAL_LENGTH : state.length + 1;
      state.foodIndex = (state.headIndex + FOOD_DISTANCE + state.length) % SNAKE_PATH.length;
    }
  },
};

function renderSnake(state: SnakeState, context: PixiLoaderSceneContext): void {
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

  drawArena(ctx, palette);
  drawFood(ctx, state, palette);
  drawSnakeBody(ctx, state, palette);

  ctx.restore();
}

function drawArena(ctx: CanvasRenderingContext2D, palette: PixiLoaderPalette): void {
  ctx.fillStyle = palette.muted;
  ctx.fillRect(0, 0, WORLD_WIDTH, CELL_SIZE);
  ctx.fillRect(0, WORLD_HEIGHT - CELL_SIZE, WORLD_WIDTH, CELL_SIZE);
  ctx.fillRect(0, 0, CELL_SIZE, WORLD_HEIGHT);
  ctx.fillRect(WORLD_WIDTH - CELL_SIZE, 0, CELL_SIZE, WORLD_HEIGHT);
}

function drawFood(
  ctx: CanvasRenderingContext2D,
  state: SnakeState,
  palette: PixiLoaderPalette,
): void {
  const food = SNAKE_PATH[state.foodIndex];

  ctx.fillStyle = palette.accent;
  ctx.fillRect(food.x * CELL_SIZE, food.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
}

function drawSnakeBody(
  ctx: CanvasRenderingContext2D,
  state: SnakeState,
  palette: PixiLoaderPalette,
): void {
  for (let offset = state.length - 1; offset >= 0; offset--) {
    const index = wrapPathIndex(state.headIndex - offset);
    const segment = SNAKE_PATH[index];
    const isHead = offset === 0;

    ctx.fillStyle = isHead ? palette.foreground : palette.muted;
    ctx.fillRect(segment.x * CELL_SIZE, segment.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
  }
}

function createLoopPath(): GridPoint[] {
  const path: GridPoint[] = [];
  const minX = 1;
  const maxX = GRID_COLUMNS - 2;
  const minY = 1;
  const maxY = GRID_ROWS - 2;

  for (let x = minX; x <= maxX; x++) path.push({ x, y: minY });
  for (let y = minY + 1; y <= maxY; y++) path.push({ x: maxX, y });
  for (let x = maxX - 1; x >= minX; x--) path.push({ x, y: maxY });
  for (let y = maxY - 1; y > minY; y--) path.push({ x: minX, y });

  return path;
}

function nextPathIndex(index: number): number {
  return (index + 1) % SNAKE_PATH.length;
}

function wrapPathIndex(index: number): number {
  return (index + SNAKE_PATH.length) % SNAKE_PATH.length;
}
