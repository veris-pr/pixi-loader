# AGENTS.md - pixi-loader

## Purpose

`pixi-loader` is a framework-independent browser library for retro game loading
animations. The public API should stay small: create a loader for a canvas, start
it, stop it, and destroy it.

## Tooling

Use Vite+ through the `vp` CLI.

```sh
vp install
vp check
vp test
vp pack
```

For this library, `vp pack` is the publish build because it emits declarations.
`vp build` is available for the Vite demo/build path.

## Architecture

- `src/core.ts` owns canvas lifecycle, DPR scaling, accessibility attributes,
  reduced-motion handling, and the animation loop.
- `src/types.ts` owns public contracts.
- `src/loaders/*` owns individual loader scenes.
- `examples/index.html` is a lightweight manual demo.

Each loader exports a scene factory, for example `createRunnerLoader()`. Factories
must return fresh scene state so multiple canvases never share animation state.

## Loader Contract

A loader scene implements:

```ts
interface PixiLoaderScene {
  readonly name: PixiLoaderType;
  setup?(context: PixiLoaderSceneContext): void;
  update(context: PixiLoaderSceneContext, deltaMs: number): void;
  render(context: PixiLoaderSceneContext): void;
  destroy?(): void;
}
```

Most new loaders should not implement that object manually. Prefer the
action-scene framework in `src/game/action-scene.ts`:

```txt
state + actions + controller + renderer = PixiLoaderScene
```

## Repeatable Loader Authoring Workflow

Use these steps for every new pixel game loader.

1. Define the visual loop in one sentence: "The loader shows X doing Y forever."
2. Add the loader literal to `PixiLoaderType` in `src/types.ts`.
3. Create `src/loaders/<name>.ts`.
4. Define a private state interface in that file.
5. Define action names as a string union, for example `"move" | "eat"`.
6. Define one `GameAction<State>` per verb.
7. Define a `GameController<State, ActionName>` that selects action order.
8. Export `create<Name>Loader(): PixiLoaderScene` using `createActionGameScene`.
9. Keep all mutable state inside `createState()`, not at module scope.
10. Render from state only; do not mutate state from render functions.
11. Use `context.palette` for colors unless the loader intentionally uses bundled sprites.
12. Register the factory in `LOADERS` in `src/core.ts`.
13. Export the factory from `src/index.ts`.
14. Add `<canvas data-loader="<name>">` to `index.html` and `examples/index.html`.
15. Add `src/loaders/<name>.test.ts` with at least an isolation test.
16. Update `README.md` current loaders and usage docs.
17. Run `vp check`, `vp test`, and `vp pack`.

### Scene Skeleton

```ts
import { createActionGameScene } from "../game/action-scene";
import type { GameAction, GameController } from "../game/action-scene";
import type { PixiLoaderScene, PixiLoaderSceneContext } from "../types";

interface ExampleState {
  elapsedMs: number;
}

type ExampleActionName = "advance";

export function createExampleLoader(): PixiLoaderScene {
  return createActionGameScene<ExampleState, ExampleActionName>({
    name: "example",
    createState() {
      return { elapsedMs: 0 };
    },
    actions: {
      advance,
    },
    controller,
    render: renderExample,
  });
}

const controller: GameController<ExampleState, ExampleActionName> = {
  selectActions() {
    return ["advance"];
  },
};

const advance: GameAction<ExampleState> = {
  name: "advance",
  update(state, context) {
    state.elapsedMs += context.deltaMs * context.speed;
  },
};

function renderExample(state: ExampleState, context: PixiLoaderSceneContext): void {
  const { ctx, width, height, palette } = context;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, width, height);
}
```

### Acceptance Criteria for a Loader

- It animates without user input.
- It loops indefinitely.
- It uses isolated state per canvas instance.
- It respects `context.speed`.
- It works with the `mono` theme unless using embedded sprite assets.
- It does not introduce runtime dependencies.
- It is visible in the local demo.
- It passes `vp check`, `vp test`, and `vp pack`.

## Design Rules

- No runtime dependencies unless there is a strong reason.
- Keep the core framework-agnostic; adapters should be separate later.
- Document bundled asset provenance when adding sprite sheets.
- Keep scene state instance-local.
- Prefer small, explicit loader implementations over premature shared engines.
- Extract shared rendering helpers only after at least three loaders need the
  same behavior.
