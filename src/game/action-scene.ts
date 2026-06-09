import type { PixiLoaderScene, PixiLoaderSceneContext, PixiLoaderType } from "../types";

export interface SpriteFrame {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export type SpriteAtlas<FrameName extends string = string> = Record<FrameName, SpriteFrame>;

export interface GameActionContext {
  readonly scene: PixiLoaderSceneContext;
  readonly deltaMs: number;
  readonly speed: number;
}

export interface GameAction<State> {
  readonly name: string;
  update(state: State, context: GameActionContext): void;
}

export interface GameController<State, ActionName extends string> {
  selectActions(state: State, context: GameActionContext): readonly ActionName[];
}

export interface ActionGameSceneConfig<State, ActionName extends string> {
  readonly name: PixiLoaderType;
  createState(): State;
  readonly actions: Record<ActionName, GameAction<State>>;
  readonly controller: GameController<State, ActionName>;
  setup?(state: State, context: PixiLoaderSceneContext): void;
  render(state: State, context: PixiLoaderSceneContext): void;
  destroy?(state: State): void;
}

export function createActionGameScene<State, ActionName extends string>(
  config: ActionGameSceneConfig<State, ActionName>,
): PixiLoaderScene {
  const state = config.createState();

  return {
    name: config.name,
    setup(context) {
      config.setup?.(state, context);
    },
    update(sceneContext, deltaMs) {
      const actionContext: GameActionContext = {
        scene: sceneContext,
        deltaMs,
        speed: sceneContext.speed,
      };

      for (const actionName of config.controller.selectActions(state, actionContext)) {
        config.actions[actionName].update(state, actionContext);
      }
    },
    render(context) {
      config.render(state, context);
    },
    destroy() {
      config.destroy?.(state);
    },
  };
}
