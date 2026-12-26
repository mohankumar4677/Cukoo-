import { GAME_STATES, LOGICAL_WIDTH, LOGICAL_HEIGHT } from './config.js';
import { AudioManager } from './core/AudioManager.js';
import { GameLoop } from './core/GameLoop.js';
import { InputManager } from './core/InputManager.js';
import { StateManager } from './core/StateManager.js';
import { GameOverState } from './states/GameOverState.js';
import { LevelSelectState } from './states/LevelSelectState.js';
import { MenuState } from './states/MenuState.js';
import { PausedState } from './states/PausedState.js';
import { PlayingState } from './states/PlayingState.js';
import { WinState } from './states/WinState.js';

function initGame() {
  try {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) {
      throw new Error('Canvas element #game-canvas not found.');
    }

    canvas.width = LOGICAL_WIDTH;
    canvas.height = LOGICAL_HEIGHT;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D rendering context unavailable.');
    }

    const input = new InputManager(canvas);

    const app = {
      canvas,
      ctx,
      input,
      audio: new AudioManager(),
      stateManager: null,
      loop: null,
    };

    const stateManager = new StateManager(app);
    app.stateManager = stateManager;

    stateManager.register(GAME_STATES.MENU, new MenuState(app));
    stateManager.register(GAME_STATES.LEVEL_SELECT, new LevelSelectState(app));
    stateManager.register(GAME_STATES.PLAYING, new PlayingState(app));
    stateManager.register(GAME_STATES.PAUSED, new PausedState(app));
    stateManager.register(GAME_STATES.WIN, new WinState(app));
    stateManager.register(GAME_STATES.GAME_OVER, new GameOverState(app));

    const loop = new GameLoop(
      (dt) => {
        stateManager.update(dt);
        input.endFrame();
      },
      () => {
        ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
        stateManager.render(ctx);
      }
    );
    app.loop = loop;

    stateManager.setState(GAME_STATES.MENU);
    loop.start();
  } catch (err) {
    console.error('Failed to initialize G0665: Cuckoo Pantograph:', err);
  }
}

window.addEventListener('DOMContentLoaded', initGame);
