// Boot and game loop for The Last Light of Gull Rock. One job only: start the game,
// keep time, and set up the fixed states the screenshots are taken from (?shot=).

import { VIEW_W, VIEW_H } from './config.js';
import { STORY } from './scenes.js';
import { newGame, say } from './world.js';
import { paint } from './render.js';
import { attachInput } from './input.js';
import { stepWalk } from './walk.js';
import { makeSounds } from './audio.js';

// Fixed states for the screenshots, so each one shows the game at its best:
// 1 the cottage at the start, 2 the drawer open after feeding Pip, 3 the lamp
// room before the lamp is lit, 4 the lamp lit and the ship safe.
const SHOTS = {
  '1': (s) => {
    s.scene = 'cottage';
    s.maraX = 640;
    say(s, STORY.intro, 'Mara');
  },
  '2': (s) => {
    s.scene = 'cottage';
    s.flags.catFed = true;
    s.flags.drawerOpen = true;
    s.flags.hasKey = true;
    s.flags.hasMatches = true;
    s.inventory = ['oilcan', 'key', 'matches'];
    s.maraX = 430;
    say(s, STORY.drawerOpened, 'Mara');
  },
  '3': (s) => {
    s.scene = 'lamp';
    s.flags.catFed = true;
    s.flags.drawerOpen = true;
    s.flags.hasKey = true;
    s.flags.hasMatches = true;
    s.flags.doorUnlocked = true;
    s.inventory = ['oilcan', 'key', 'matches'];
    s.maraX = 950;
    say(s, 'The tank is dry as a bone. It drinks a full can of oil.', 'Mara');
  },
  '4': (s) => {
    s.scene = 'lamp';
    s.flags.catFed = true;
    s.flags.drawerOpen = true;
    s.flags.hasKey = true;
    s.flags.hasMatches = true;
    s.flags.doorUnlocked = true;
    s.flags.tankFilled = true;
    s.flags.lampLit = true;
    s.flags.won = true;
    s.inventory = ['oilcan', 'key', 'matches'];
    s.maraX = 640;
    say(s, STORY.ending, '');
  },
};

function applyShot(state, shot) {
  const setup = SHOTS[shot];
  if (setup) setup(state);
  state.time = 1.2;
}

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const state = newGame();
const sounds = makeSounds();
attachInput(canvas, state, sounds);

const params = new URLSearchParams(window.location.search);
applyShot(state, params.get('shot') || '');

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  state.time += dt;
  stepWalk(state, dt);
  paint(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A hook the screenshot run uses to know the first frame is painted, and to read
// state while play-testing.
window.__gameReady = true;
window.__state = state;
