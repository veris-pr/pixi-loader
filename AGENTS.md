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

When adding a loader:

1. Add its literal name to `PixiLoaderType`.
2. Add a scene factory in `src/loaders/<name>.ts`.
3. Register the factory in `src/core.ts`.
4. Export the factory from `src/index.ts`.
5. Add a small isolation test.
6. Update `README.md` and `examples/index.html`.

## Design Rules

- No runtime dependencies unless there is a strong reason.
- Keep the core framework-agnostic; adapters should be separate later.
- Use original pixel art only. Do not copy copyrighted game sprites.
- Keep scene state instance-local.
- Prefer small, explicit loader implementations over premature shared engines.
- Extract shared rendering helpers only after at least three loaders need the
  same behavior.
