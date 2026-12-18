import { createPlatformJumperLoader } from "./loaders/platform-jumper";
import { createBrickBreakerLoader } from "./loaders/brick-breaker";
import { createRetroRacingLoader } from "./loaders/retro-racing";
import { createSpaceShooterLoader } from "./loaders/space-shooter";
import { createPixelFishingLoader } from "./loaders/pixel-fishing";
import { createCaveEscapeLoader } from "./loaders/cave-escape";
import { createFallingBlocksLoader } from "./loaders/falling-blocks";
import { createPaddleDuelLoader } from "./loaders/paddle-duel";
import { createLunarLanderLoader } from "./loaders/lunar-lander";
import { createBubbleShooterLoader } from "./loaders/bubble-shooter";
import { createRoadCrossingLoader } from "./loaders/road-crossing";
import { createTowerStackingLoader } from "./loaders/tower-stacking";
import { createAsteroidFieldLoader } from "./loaders/asteroid-field";
import { createMazeExplorerLoader } from "./loaders/maze-explorer";
import { createMiniGolfLoader } from "./loaders/mini-golf";
import { createPinballLoader } from "./loaders/pinball";
import { createCityBuilderLoader } from "./loaders/city-builder";
import { createBouncingBallLoader } from "./loaders/bouncing-ball";
import { createRunnerLoader } from "./loaders/runner";
import { createSnakeLoader } from "./loaders/snake";
import { createPacmanLoader } from "./loaders/pacman";

export const loaders = {
  "platform-jumper": { title: "Platform Jumper", create: createPlatformJumperLoader },
  "brick-breaker": { title: "Brick Breaker", create: createBrickBreakerLoader },
  "retro-racing": { title: "Retro Racing", create: createRetroRacingLoader },
  "space-shooter": { title: "Space Shooter", create: createSpaceShooterLoader },
  "pixel-fishing": { title: "Pixel Fishing", create: createPixelFishingLoader },
  "cave-escape": { title: "Cave Escape", create: createCaveEscapeLoader },
  "falling-blocks": { title: "Falling Blocks", create: createFallingBlocksLoader },
  "paddle-duel": { title: "Paddle Duel", create: createPaddleDuelLoader },
  "lunar-lander": { title: "Lunar Lander", create: createLunarLanderLoader },
  "bubble-shooter": { title: "Bubble Shooter", create: createBubbleShooterLoader },
  "road-crossing": { title: "Road Crossing", create: createRoadCrossingLoader },
  "tower-stacking": { title: "Tower Stacking", create: createTowerStackingLoader },
  "asteroid-field": { title: "Asteroid Field", create: createAsteroidFieldLoader },
  "maze-explorer": { title: "Maze Explorer", create: createMazeExplorerLoader },
  "mini-golf": { title: "Mini Golf", create: createMiniGolfLoader },
  pinball: { title: "Pinball", create: createPinballLoader },
  "city-builder": { title: "City Builder", create: createCityBuilderLoader },
  "bouncing-ball": { title: "Bouncing Ball", create: createBouncingBallLoader },
  runner: { title: "Runner", create: createRunnerLoader },
  snake: { title: "Snake", create: createSnakeLoader },
  pacman: { title: "Pacman", create: createPacmanLoader },
};
