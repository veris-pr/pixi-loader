import { describe, expect, it } from "vite-plus/test";

import { createPacmanLoader } from "./pacman";

describe("createPacmanLoader", () => {
  it("creates isolated scene instances", () => {
    const first = createPacmanLoader();
    const second = createPacmanLoader();

    expect(first).not.toBe(second);
  });
});
