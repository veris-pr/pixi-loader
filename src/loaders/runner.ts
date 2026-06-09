import type { PixiLoaderPalette, PixiLoaderScene, PixiLoaderSceneContext } from "../types";

interface RunnerState {
  time: number;
  runnerY: number;
  velocityY: number;
  onGround: boolean;
  nextJumpAt: number;
  obstacles: Obstacle[];
}

interface Obstacle {
  x: number;
  width: number;
  height: number;
}

const WORLD_WIDTH = 120;
const WORLD_HEIGHT = 36;
const GROUND_Y = 28;
const RUNNER_X = 18;
const GRAVITY = 0.08;
const JUMP_VELOCITY = -1.55;
const BASE_SPEED = 0.038;

export function createRunnerLoader(): PixiLoaderScene {
  const state: RunnerState = {
    time: 0,
    runnerY: GROUND_Y - 8,
    velocityY: 0,
    onGround: true,
    nextJumpAt: 900,
    obstacles: [
      { x: 92, width: 4, height: 6 },
      { x: 142, width: 6, height: 8 },
    ],
  };

  return {
    name: "runner",
    update(context, deltaMs) {
      updateRunner(state, context, deltaMs);
    },
    render(context) {
      renderRunner(state, context);
    },
  };
}

function updateRunner(state: RunnerState, context: PixiLoaderSceneContext, deltaMs: number): void {
  const speed = BASE_SPEED * context.speed;
  state.time += deltaMs;

  if (state.time >= state.nextJumpAt && state.onGround) {
    state.velocityY = JUMP_VELOCITY;
    state.onGround = false;
    state.nextJumpAt = state.time + 1250;
  }

  if (!state.onGround) {
    state.velocityY += GRAVITY;
    state.runnerY += state.velocityY;
  }

  if (state.runnerY >= GROUND_Y - 8) {
    state.runnerY = GROUND_Y - 8;
    state.velocityY = 0;
    state.onGround = true;
  }

  for (const obstacle of state.obstacles) {
    obstacle.x -= deltaMs * speed;

    if (obstacle.x < -obstacle.width) {
      obstacle.x = WORLD_WIDTH + 18 + Math.random() * 22;
    }
  }
}

function renderRunner(state: RunnerState, context: PixiLoaderSceneContext): void {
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

  drawGround(ctx, state, palette);
  drawObstacles(ctx, state, palette);
  drawRunner(ctx, state, palette);

  ctx.restore();
}

function drawGround(
  ctx: CanvasRenderingContext2D,
  state: RunnerState,
  palette: PixiLoaderPalette,
): void {
  ctx.fillStyle = palette.muted;
  ctx.fillRect(0, GROUND_Y, WORLD_WIDTH, 1);

  const scroll = Math.floor((state.time * BASE_SPEED) % 8);
  for (let x = -scroll; x < WORLD_WIDTH; x += 8) {
    ctx.fillRect(x, GROUND_Y + 4, 3, 1);
  }
}

function drawObstacles(
  ctx: CanvasRenderingContext2D,
  state: RunnerState,
  palette: PixiLoaderPalette,
): void {
  ctx.fillStyle = palette.accent;

  for (const obstacle of state.obstacles) {
    ctx.fillRect(
      Math.round(obstacle.x),
      GROUND_Y - obstacle.height,
      obstacle.width,
      obstacle.height,
    );
  }
}

function drawRunner(
  ctx: CanvasRenderingContext2D,
  state: RunnerState,
  palette: PixiLoaderPalette,
): void {
  const y = Math.round(state.runnerY);
  const legFrame = Math.floor(state.time / 120) % 2;

  ctx.fillStyle = palette.foreground;
  ctx.fillRect(RUNNER_X + 2, y, 5, 4);
  ctx.fillRect(RUNNER_X + 1, y + 4, 7, 5);
  ctx.fillRect(RUNNER_X + 7, y + 1, 2, 2);

  if (state.onGround && legFrame === 0) {
    ctx.fillRect(RUNNER_X + 1, y + 9, 2, 3);
    ctx.fillRect(RUNNER_X + 6, y + 9, 2, 2);
  } else if (state.onGround) {
    ctx.fillRect(RUNNER_X + 2, y + 9, 2, 2);
    ctx.fillRect(RUNNER_X + 5, y + 9, 2, 3);
  } else {
    ctx.fillRect(RUNNER_X + 1, y + 8, 2, 2);
    ctx.fillRect(RUNNER_X + 6, y + 8, 2, 2);
  }

  ctx.fillStyle = palette.background;
  ctx.fillRect(RUNNER_X + 5, y + 1, 1, 1);
}
