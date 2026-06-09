import { describe, expect, it } from "vite-plus/test";

import { createActionGameScene } from "./action-scene";
import type { GameAction, GameController } from "./action-scene";
import type { PixiLoaderSceneContext } from "../types";

interface TestState {
  count: number;
}

type TestActionName = "increment" | "double";

const context: PixiLoaderSceneContext = {
  canvas: {} as HTMLCanvasElement,
  ctx: {} as CanvasRenderingContext2D,
  width: 100,
  height: 100,
  pixelSize: 1,
  speed: 2,
  palette: {
    background: "#ffffff",
    foreground: "#000000",
    muted: "#737373",
    accent: "#404040",
  },
};

describe("createActionGameScene", () => {
  it("runs controller-selected actions in order", () => {
    const actionLog: number[] = [];

    const increment: GameAction<TestState> = {
      name: "increment",
      update(state, actionContext) {
        state.count += actionContext.speed;
        actionLog.push(state.count);
      },
    };

    const double: GameAction<TestState> = {
      name: "double",
      update(state) {
        state.count *= 2;
        actionLog.push(state.count);
      },
    };

    const controller: GameController<TestState, TestActionName> = {
      selectActions() {
        return ["increment", "double"];
      },
    };

    const scene = createActionGameScene<TestState, TestActionName>({
      name: "snake",
      createState: () => ({ count: 1 }),
      actions: { increment, double },
      controller,
      render: () => {},
    });

    scene.update(context, 16);

    expect(actionLog).toEqual([3, 6]);
  });
});
