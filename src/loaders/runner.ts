import type { PixiLoaderScene, PixiLoaderSceneContext } from "../types";

interface Sprite {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

interface RunnerState {
  frame: number;
  dinoY: number;
  dinoVY: number;
  onGround: boolean;
  runCounter: number;
  runToggle: boolean;
  groundScroll: number;
  activeObstacles: ActiveObstacle[];
  triggeredJumps: Set<number>;
  scene: Scene;
  spriteImage: HTMLImageElement | null;
  spriteLoaded: boolean;
}

interface ActiveObstacle {
  sprite: SpriteName;
  count: number;
  x: number;
}

interface ObstacleEntry {
  spawnFrame: number;
  sprite: SpriteName;
  count: number;
}

interface JumpEntry {
  frame: number;
}

interface Scene {
  obstacles: ObstacleEntry[];
  jumps: JumpEntry[];
}

type SpriteName = keyof typeof SPRITES;

const DINO_SPRITE_URL =
  "data:image/png;base64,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";

const SPRITES = {
  ground: { x: 0, y: 104, w: 2404, h: 18 },
  trexRun1: { x: 1514, y: 0, w: 88, h: 94 },
  trexRun2: { x: 1602, y: 0, w: 88, h: 94 },
  trexJump: { x: 1338, y: 0, w: 88, h: 94 },
  trexDuck1: { x: 1866, y: 36, w: 118, h: 60 },
  trexDuck2: { x: 1984, y: 36, w: 118, h: 60 },
  cactusSmallA: { x: 446, y: 2, w: 34, h: 70 },
  cactusSmallB: { x: 548, y: 2, w: 34, h: 70 },
  cactusBigA: { x: 652, y: 2, w: 49, h: 100 },
  cactusBigB: { x: 802, y: 2, w: 49, h: 100 },
} as const;

const WORLD_WIDTH = 600;
const WORLD_HEIGHT = 150;
const GROUND_Y = 130;
const SPRITE_SCALE = 0.5;
const LOOP_FRAMES = 240;
const GRAVITY = 0.6;
const JUMP_VELOCITY = -8;
const GAME_SPEED = 6;
const RUN_FRAME_INTERVAL = 6;

const SCENES: Scene[] = [
  {
    obstacles: [
      { spawnFrame: 0, sprite: "cactusSmallA", count: 2 },
      { spawnFrame: 120, sprite: "cactusBigA", count: 1 },
    ],
    jumps: [{ frame: 77 }, { frame: 197 }],
  },
  {
    obstacles: [
      { spawnFrame: 0, sprite: "cactusBigB", count: 1 },
      { spawnFrame: 100, sprite: "cactusSmallB", count: 3 },
    ],
    jumps: [{ frame: 77 }, { frame: 177 }],
  },
  {
    obstacles: [
      { spawnFrame: 0, sprite: "cactusSmallB", count: 1 },
      { spawnFrame: 80, sprite: "cactusBigA", count: 1 },
      { spawnFrame: 130, sprite: "cactusSmallA", count: 1 },
    ],
    jumps: [{ frame: 77 }, { frame: 157 }, { frame: 207 }],
  },
  {
    obstacles: [],
    jumps: [],
  },
];

export function createRunnerLoader(): PixiLoaderScene {
  const state: RunnerState = {
    frame: -1,
    dinoY: GROUND_Y - SPRITES.trexRun1.h * SPRITE_SCALE,
    dinoVY: 0,
    onGround: true,
    runCounter: 0,
    runToggle: false,
    groundScroll: 0,
    activeObstacles: [],
    triggeredJumps: new Set(),
    scene: randomScene(),
    spriteImage: null,
    spriteLoaded: false,
  };

  let elapsed = 0;
  return {
    name: "runner",
    setup() {
      if (typeof Image === "undefined") return;

      const image = new Image();
      image.onload = () => {
        state.spriteLoaded = true;
      };
      image.src = DINO_SPRITE_URL;
      state.spriteImage = image;
    },
    update(context, deltaMs) {
      elapsed += deltaMs * context.speed;
      while (elapsed >= 1000 / 60) {
        stepRunner(state);
        elapsed -= 1000 / 60;
      }
    },
    render(context) {
      renderRunner(state, context);
    },
  };
}

function stepRunner(state: RunnerState): void {
  const speed = GAME_SPEED;
  const dinoHeight = SPRITES.trexRun1.h * SPRITE_SCALE;

  state.frame = (state.frame + 1) % LOOP_FRAMES;
  if (state.frame === 0) {
    state.triggeredJumps.clear();
    state.scene = randomScene();
  }

  for (const jump of state.scene.jumps) {
    if (state.frame === jump.frame && !state.triggeredJumps.has(jump.frame) && state.onGround) {
      state.dinoVY = JUMP_VELOCITY;
      state.onGround = false;
      state.triggeredJumps.add(jump.frame);
    }
  }

  if (!state.onGround) {
    state.dinoVY += GRAVITY;
    state.dinoY += state.dinoVY;
  }

  if (state.dinoY >= GROUND_Y - dinoHeight) {
    state.dinoY = GROUND_Y - dinoHeight;
    state.dinoVY = 0;
    state.onGround = true;
  }

  state.runCounter++;
  if (state.runCounter >= RUN_FRAME_INTERVAL) {
    state.runToggle = !state.runToggle;
    state.runCounter = 0;
  }

  state.groundScroll = (state.groundScroll + speed) % SPRITES.ground.w;

  for (const obstacle of state.scene.obstacles) {
    if (state.frame === obstacle.spawnFrame) {
      state.activeObstacles.push({
        sprite: obstacle.sprite,
        count: obstacle.count,
        x: WORLD_WIDTH,
      });
    }
  }

  for (const obstacle of state.activeObstacles) {
    obstacle.x -= speed;
  }

  state.activeObstacles = state.activeObstacles.filter((obstacle) => {
    const spriteWidth = SPRITES[obstacle.sprite].w * obstacle.count;
    return obstacle.x + spriteWidth > -20;
  });
}

function renderRunner(state: RunnerState, context: PixiLoaderSceneContext): void {
  const { ctx, width, height, palette } = context;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, width, height);

  if (!state.spriteLoaded || !state.spriteImage) {
    renderFallback(state, context);
    return;
  }

  const scale = Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT);
  const offsetX = Math.floor((width - WORLD_WIDTH * scale) / 2);
  const offsetY = Math.floor((height - WORLD_HEIGHT * scale) / 2);

  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  drawGround(ctx, state, state.spriteImage);
  drawObstacles(ctx, state, state.spriteImage);
  drawDino(ctx, state, state.spriteImage);

  ctx.restore();
}

function drawGround(
  ctx: CanvasRenderingContext2D,
  state: RunnerState,
  image: HTMLImageElement,
): void {
  const ground = SPRITES.ground;
  const groundHeight = ground.h * SPRITE_SCALE;
  const firstX = -state.groundScroll;

  ctx.drawImage(
    image,
    ground.x,
    ground.y,
    ground.w,
    ground.h,
    Math.round(firstX),
    GROUND_Y,
    ground.w,
    groundHeight,
  );
  ctx.drawImage(
    image,
    ground.x,
    ground.y,
    ground.w,
    ground.h,
    Math.round(firstX + ground.w),
    GROUND_Y,
    ground.w,
    groundHeight,
  );
}

function drawObstacles(
  ctx: CanvasRenderingContext2D,
  state: RunnerState,
  image: HTMLImageElement,
): void {
  for (const obstacle of state.activeObstacles) {
    const sprite = SPRITES[obstacle.sprite];
    const width = sprite.w * obstacle.count * SPRITE_SCALE;
    const height = sprite.h * SPRITE_SCALE;

    ctx.drawImage(
      image,
      sprite.x,
      sprite.y,
      sprite.w * obstacle.count,
      sprite.h,
      Math.round(obstacle.x),
      GROUND_Y - height,
      width,
      height,
    );
  }
}

function drawDino(
  ctx: CanvasRenderingContext2D,
  state: RunnerState,
  image: HTMLImageElement,
): void {
  const sprite = getDinoSprite(state);
  const width = sprite.w * SPRITE_SCALE;
  const height = sprite.h * SPRITE_SCALE;
  const y = isDucking(state) ? GROUND_Y - height : state.dinoY;

  ctx.drawImage(image, sprite.x, sprite.y, sprite.w, sprite.h, 60, Math.round(y), width, height);
}

function getDinoSprite(state: RunnerState): Sprite {
  if (!state.onGround) return SPRITES.trexJump;
  if (isDucking(state)) return state.runToggle ? SPRITES.trexDuck1 : SPRITES.trexDuck2;
  return state.runToggle ? SPRITES.trexRun1 : SPRITES.trexRun2;
}

function isDucking(state: RunnerState): boolean {
  const duckFrame = state.frame % 160;
  return state.onGround && duckFrame >= 35 && duckFrame <= 58;
}

function renderFallback(state: RunnerState, context: PixiLoaderSceneContext): void {
  const { ctx, width, height, palette } = context;
  const scale = Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT);
  const offsetX = Math.floor((width - WORLD_WIDTH * scale) / 2);
  const offsetY = Math.floor((height - WORLD_HEIGHT * scale) / 2);

  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  ctx.fillStyle = palette.muted;
  ctx.fillRect(0, GROUND_Y, WORLD_WIDTH, 2);
  ctx.fillStyle = palette.foreground;
  ctx.fillRect(60, Math.round(state.dinoY), 44, 47);

  ctx.restore();
}

function randomScene(): Scene {
  return SCENES[Math.floor(Math.random() * SCENES.length)];
}
