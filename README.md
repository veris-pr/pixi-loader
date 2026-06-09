# pixi-loader

Framework-independent retro game loaders for web projects.

`pixi-loader` renders tiny gamified loading animations to a plain `<canvas>`.
The core has no framework runtime dependency, so it can be used from vanilla JS,
React, Preact, Vue, Svelte, or any other browser UI layer.

## Loaders

### pac-man

<img width="400" alt="Screenshot 2026-06-09 at 5 25 07 PM" src="https://github.com/user-attachments/assets/aa8eda2a-b8a3-46d8-992d-4662ac5615a9" />

### snake

<img width="400" alt="Screenshot 2026-06-09 at 5 25 01 PM" src="https://github.com/user-attachments/assets/88609a07-2e54-48e1-a3d4-ca6c20704bb9" />

### dino

<img width="400" alt="Screenshot 2026-06-09 at 5 24 54 PM" src="https://github.com/user-attachments/assets/db7b9de1-2b4c-49e3-84f2-95a8b208613c" />

## Usage

```html
<canvas id="loader" width="300" height="90" aria-label="Loading"></canvas>

<script type="module">
  import { createPixiLoader } from "pixi-loader";

  const loader = createPixiLoader(document.querySelector("#loader"), {
    type: "snake",
    theme: "mono",
    respectReducedMotion: false,
    speed: 1,
    pixelSize: 3,
  });

  loader.start();

  // Later:
  // loader.stop();
  // loader.destroy();
</script>
```

## Current loaders

| Loader   | Status    | Description                                                      |
| -------- | --------- | ---------------------------------------------------------------- |
| `runner` | Available | A Chrome Dino-style runner using the bundled dino sprite sheet.  |
| `snake`  | Available | A looping pixel snake that grows as it catches food.             |
| `pacman` | Available | A Pac-style chase that eats pellets while a ghost trails behind. |

The Pacman loader uses a bundled sprite sheet derived from the user-provided
`111-1117023_pixel-art-pac-man-png-download-pacman-sprite-modified.png` asset.

## Design goals

- **Framework independent**: canvas-first, no React/Preact assumptions.
- **Dependency free**: no runtime dependencies.
- **Accessible by default**: supports labels and reduced-motion behavior.
- **Bundled assets**: game sprites are embedded so consumers do not manage files.
- **Tiny API**: create, start, stop, destroy.

## API

```js
import { createPixiLoader } from "pixi-loader";

const loader = createPixiLoader(canvas, {
  type: "runner",
  theme: "mono",
  speed: 1,
});
```

### React

```tsx
import { PixiLoader } from "pixi-loader/react";

export function LoadingState() {
  return <PixiLoader type="pacman" theme="mono" aria-label="Loading games" />;
}
```

### Preact

```tsx
import { PixiLoader } from "pixi-loader/preact";

export function LoadingState() {
  return <PixiLoader type="snake" theme="terminal" aria-label="Loading games" />;
}
```

### Options

| Option                 | Type                               | Default     | Description                                         |
| ---------------------- | ---------------------------------- | ----------- | --------------------------------------------------- |
| `type`                 | `"runner" \| "snake" \| "pacman"`  | `"runner"`  | Loader animation to render.                         |
| `theme`                | `"mono" \| "terminal" \| "sunset"` | `"mono"`    | Color palette.                                      |
| `speed`                | `number`                           | `1`         | Animation speed multiplier.                         |
| `pixelSize`            | `number`                           | `3`         | Pixel block size in canvas units.                   |
| `respectReducedMotion` | `boolean`                          | `true`      | Pauses motion when the user prefers reduced motion. |
| `label`                | `string`                           | `"Loading"` | Accessible canvas label.                            |

## Roadmap

- Tetris loader
- Car racing loader
- Pong loader
- Demo gallery

## Creating a new loader

This is the full path from idea to a working loader in the demo.

### Before you start

Install dependencies and run the demo:

```sh
vp install
vp dev
```

Open `http://localhost:5173/`. Keep this running while you build the loader.

Most loaders should use the action-scene framework:

```txt
state + actions + controller + renderer = loader
```

The framework owns the `PixiLoaderScene` wrapper. Your loader owns the game loop:
what state exists, which actions run, and how one frame is drawn.

### Files you will touch

For a loader named `tetris`, expect to edit or add:

| File                         | Change                                          |
| ---------------------------- | ----------------------------------------------- |
| `src/types.ts`               | Add `"tetris"` to `PixiLoaderType`.             |
| `src/loaders/tetris.ts`      | Implement state, actions, controller, renderer. |
| `src/core.ts`                | Register `tetris: createTetrisLoader`.          |
| `src/index.ts`               | Export `createTetrisLoader`.                    |
| `src/loaders/tetris.test.ts` | Add an isolation test.                          |
| `index.html`                 | Add the loader to the local demo.               |
| `examples/index.html`        | Add the loader to the examples page.            |
| `README.md`                  | Add the loader to the current loaders table.    |

### 1. Pick the game loop

Write down the minimal loop before coding:

| Game      | Loop example                                          |
| --------- | ----------------------------------------------------- |
| Tetris    | Piece falls, lands, clears line, next piece appears.  |
| Racing    | Road scrolls, car shifts lanes, obstacles pass by.    |
| Pong      | Ball bounces, paddles track it, score blinks.         |
| Pac-style | Character follows path, eats dots, ghost passes near. |

Keep the loader non-interactive and deterministic enough to loop forever.

Good loader loops are short and visible within 1-3 seconds. Avoid long intros.

### 2. Name the state, actions, and controller

Before writing code, decide these three pieces:

```txt
State:      What changes over time?
Actions:    What verbs mutate that state?
Controller: Which actions run each frame?
```

Example for snake:

```txt
State:      headIndex, length, foodIndex, elapsedMs
Actions:    move, eat
Controller: always run move, then eat
```

Example for racing:

```txt
State:      roadOffset, carLane, obstacleY
Actions:    scrollRoad, swayCar, moveObstacle, resetObstacle
Controller: run all actions every frame
```

### 3. Add the loader type

Update `src/types.ts`:

```ts
export type PixiLoaderType = "runner" | "snake" | "tetris";
```

### 4. Create the scene file

Create `src/loaders/tetris.ts`:

```ts
import { createActionGameScene } from "../game/action-scene";
import type { GameAction, GameController } from "../game/action-scene";
import type { PixiLoaderScene, PixiLoaderSceneContext } from "../types";

interface TetrisState {
  elapsedMs: number;
  activePieceY: number;
}

type TetrisActionName = "fall" | "land";

export function createTetrisLoader(): PixiLoaderScene {
  return createActionGameScene<TetrisState, TetrisActionName>({
    name: "tetris",
    createState() {
      return {
        elapsedMs: 0,
        activePieceY: 0,
      };
    },
    actions: {
      fall: fallPiece,
      land: landPiece,
    },
    controller: tetrisController,
    render: renderTetris,
  });
}

const tetrisController: GameController<TetrisState, TetrisActionName> = {
  selectActions() {
    return ["fall", "land"];
  },
};

const fallPiece: GameAction<TetrisState> = {
  name: "fall",
  update(state, context) {
    state.elapsedMs += context.deltaMs * context.speed;
    if (state.elapsedMs >= 120) {
      state.elapsedMs = 0;
      state.activePieceY += 1;
    }
  },
};

const landPiece: GameAction<TetrisState> = {
  name: "land",
  update(state) {
    if (state.activePieceY > 12) state.activePieceY = 0;
  },
};

function renderTetris(state: TetrisState, context: PixiLoaderSceneContext): void {
  const { ctx, width, height, palette } = context;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, width, height);

  // Draw the current frame from state.activePieceY here.
}
```

Important: keep state inside `createTetrisLoader()` so each canvas gets its own
animation state.

### 5. Define actions and controllers

Use actions for small verbs: `fall`, `land`, `eat`, `turn`, `bounce`, `scroll`,
`spawn`, `jump`, `duck`.

Use the controller to decide which actions run each frame:

```ts
const controller: GameController<State, ActionName> = {
  selectActions(state) {
    return state.isPaused ? [] : ["move", "eat"];
  },
};
```

For loaders, controllers are usually scripted. They should not wait for keyboard
or pointer input.

Rules:

- Actions may mutate state.
- Renderers should not mutate state.
- Controllers should choose action names, not directly mutate state.
- Use `context.deltaMs` and `context.speed` for motion.
- Keep mutable state inside `createState()`.

### 6. Register and export it

Update `src/core.ts`:

```ts
import { createTetrisLoader } from "./loaders/tetris";

const LOADERS = {
  runner: createRunnerLoader,
  snake: createSnakeLoader,
  tetris: createTetrisLoader,
};
```

Update `src/index.ts`:

```ts
export { createTetrisLoader } from "./loaders/tetris";
```

### 7. Add it to the demo

Update `index.html` and `examples/index.html`:

```html
<canvas data-loader="tetris" aria-label="Tetris loading animation"></canvas>
```

The demo sets `respectReducedMotion: false` so examples always animate locally.

### 8. Add a small test

Create `src/loaders/tetris.test.ts`:

```ts
import { describe, expect, it } from "vite-plus/test";

import { createTetrisLoader } from "./tetris";

describe("createTetrisLoader", () => {
  it("creates isolated scene instances", () => {
    expect(createTetrisLoader()).not.toBe(createTetrisLoader());
  });
});
```

### 9. Update docs

Add the loader to the current loaders table:

```md
| `tetris` | Available | Falling tetromino blocks that clear and reset. |
```

If it uses a bundled sprite sheet, document where the asset came from.

### 10. Validate

```sh
vp check
vp test
vp pack
```

Then run the demo:

```sh
vp dev
```

Open `http://localhost:5173/` and confirm the loader visibly animates.

### Done checklist

Before calling a loader ready:

- [ ] It appears in the local demo.
- [ ] It starts automatically.
- [ ] It visibly animates without user input.
- [ ] It loops forever.
- [ ] It respects `speed`.
- [ ] It uses greyscale `mono` colors unless it intentionally uses sprites.
- [ ] It has isolated state per canvas instance.
- [ ] It has a test file.
- [ ] `vp check` passes.
- [ ] `vp test` passes.
- [ ] `vp pack` passes.

## License

MIT

## Development

This project uses [Vite+](https://viteplus.dev/) through the `vp` CLI.

```sh
vp install
vp dev
vp check
vp test
vp pack
```

Open the demo at `http://localhost:5173/` after running `vp dev`. The demo
sets `respectReducedMotion: false` so the examples always animate while you are
checking them locally.

For this library, `vp pack` is the production package build. `vp build` is the
Vite application build command and is mainly useful once the demo gallery grows
into a full site.
