# pixi-loader

Framework-independent retro game loaders for web projects.

`pixi-loader` renders tiny gamified loading animations to a plain `<canvas>`.
The core has no framework runtime dependency, so it can be used from vanilla JS,
React, Preact, Vue, Svelte, or any other browser UI layer.

## Install

```sh
npm install pixi-loader
```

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

| Loader   | Status    | Description                                                     |
| -------- | --------- | --------------------------------------------------------------- |
| `runner` | Available | A Chrome Dino-style runner using the bundled dino sprite sheet. |
| `snake`  | Available | A looping pixel snake that grows as it catches food.            |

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

### Options

| Option                 | Type                               | Default     | Description                                         |
| ---------------------- | ---------------------------------- | ----------- | --------------------------------------------------- |
| `type`                 | `"runner" \| "snake"`              | `"runner"`  | Loader animation to render.                         |
| `theme`                | `"mono" \| "terminal" \| "sunset"` | `"mono"`    | Color palette.                                      |
| `speed`                | `number`                           | `1`         | Animation speed multiplier.                         |
| `pixelSize`            | `number`                           | `3`         | Pixel block size in canvas units.                   |
| `respectReducedMotion` | `boolean`                          | `true`      | Pauses motion when the user prefers reduced motion. |
| `label`                | `string`                           | `"Loading"` | Accessible canvas label.                            |

## Roadmap

- Tetris loader
- Car racing loader
- Pong loader
- React and Preact adapters
- Demo gallery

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
