# pixi-loader

Framework-independent retro game loaders for web projects.

`pixi-loader` renders tiny gamified loading animations to a plain `<canvas>`.
The core has no framework runtime dependency, so it can be used from vanilla JS,
React, Preact, Vue, Svelte, or any other browser UI layer.

## Arcade chat demo

Run `vp install` and `vp dev`. The showcase plays animations regardless of system motion preferences. Pause or resume using the button beside Stop. This override is specific to the demo and its copied snippet. The chat starts with a simulated reply in progress. The loader occupies the composer while the response is pending. Stop it or let it finish, then send a message to try it again. Replies are local examples. Nothing is sent to a model.

Use the game name to preview all 21 loaders, the arrows to cycle, or the palette and speed controls to adjust the active animation. **Get code** copies a snippet for a project with the package installed. Link directly to a game with `?game=platform-jumper`.

## Usage

```html
<canvas id="loader" width="300" height="90" aria-label="Loading"></canvas>

<script type="module">
  import { createPixiLoader } from "pixi-loader";

  const loader = createPixiLoader(document.querySelector("#loader"), {
    type: "snake",
    theme: "mono",
    speed: 1,
    pixelSize: 3,
  });

  loader.start();

  // Later:
  // loader.stop();
  // loader.destroy();
</script>
```

## Using a loader while an agent responds

Reserve a stable slot for the composer and the canvas. Start after unhiding the canvas. Use the actual request lifecycle, including cancellation and failure, to restore the composer.

```ts
import { createPixiLoader } from "pixi-loader";

async function duringReply<T>(
  canvas: HTMLCanvasElement,
  composer: HTMLFormElement,
  request: () => Promise<T>,
) {
  composer.hidden = true;
  canvas.hidden = false;
  const loader = createPixiLoader(canvas, {
    type: "platform-jumper",
    theme: "arcade",
    label: "Thinking",
  });
  try {
    loader.start();
    return await request();
  } finally {
    loader.destroy();
    canvas.hidden = true;
    composer.hidden = false;
  }
}
```

## Current loaders

The 18 new scenes are original, autonomous pixel animations drawn in code. They loop on a 180 × 36 logical grid and fit inside the canvas. The exported `loaders` registry contains each title and factory.

| Family   | Loader IDs                                                                    |
| -------- | ----------------------------------------------------------------------------- |
| Arcade   | `platform-jumper`, `brick-breaker`, `paddle-duel`, `pinball`, `bouncing-ball` |
| Travel   | `retro-racing`, `road-crossing`, `cave-escape`                                |
| Space    | `space-shooter`, `asteroid-field`, `lunar-lander`                             |
| Puzzles  | `falling-blocks`, `bubble-shooter`, `maze-explorer`                           |
| Building | `tower-stacking`, `city-builder`                                              |
| Leisure  | `pixel-fishing`, `mini-golf`                                                  |

### Original three loaders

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

| Option                 | Type              | Default     | Description                                                         |
| ---------------------- | ----------------- | ----------- | ------------------------------------------------------------------- |
| `type`                 | `PixiLoaderType`  | `"runner"`  | Loader animation to render.                                         |
| `theme`                | `PixiLoaderTheme` | `"mono"`    | `mono`, `terminal`, `sunset` or `arcade`.                           |
| `speed`                | `number`          | `1`         | Animation speed multiplier.                                         |
| `pixelSize`            | `number`          | `3`         | Available to scene implementations. Fixed-grid scenes scale to fit. |
| `respectReducedMotion` | `boolean`         | `true`      | Pauses motion when the user prefers reduced motion.                 |
| `label`                | `string`          | `"Loading"` | Accessible canvas label.                                            |

## Creating a loader

1. Define one recognizable automatic loop. Add the factory in `src/loaders/<name>.ts`. For scripted movement, use `pixelLoop` from `src/game/pixel.ts` as in the bouncing ball. For more complex state, use `createActionGameScene` as in Snake. Keep mutable state per instance and rendering pure.
2. Add the ID, title and factory in `src/registry.ts`. The public type and both demos follow the registry. Export the factory in `src/index.ts`.
3. Document the ID here and credit any new assets. The parameterized tests in `src/loaders/pixel.test.ts` cover clock isolation and speed for pixel loops. Give custom scenes dedicated coverage.
4. Check the demo on narrow and wide screens, including the first static frame under reduced motion. Run `vp check`, `vp test`, and `vp pack`.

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

Use `vp pack` for the library and declarations. Use `vp build --config vite.pages.config.ts` for the GitHub Pages demo.
