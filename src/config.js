export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;

export const MAX_DELTA_TIME = 0.05; // Clamp dt to 50ms to prevent physics jumps

export const GAME_STATES = Object.freeze({
  MENU: 'MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  WIN: 'WIN',
  GAME_OVER: 'GAME_OVER',
});

export const THEME = Object.freeze({
  walnutDark: '#19100a',
  walnutMid: '#2a1b12',
  mahogany: '#3d2416',
  parchment: '#efe1c4',
  parchmentShadow: '#d8c39b',
  brassBright: '#e0b84c',
  brassMid: '#b58d33',
  brassDark: '#6e521b',
  copper: '#b86b3a',
  verdigris: '#4f7f70',
  crimsonEnamel: '#9b2d27',
  ink: '#221710',
  gridLine: 'rgba(110, 82, 27, 0.16)',
});
