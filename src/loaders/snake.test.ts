import { describe, expect, it } from "vite-plus/test";

import { createSnakeLoader } from "./snake";

describe("createSnakeLoader", () => {
  it("creates isolated scene instances", () => {
    const first = createSnakeLoader();
    const second = createSnakeLoader();

    expect(first).not.toBe(second);
  });
});
