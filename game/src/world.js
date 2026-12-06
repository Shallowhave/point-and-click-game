// Game state and puzzle logic for The Last Light of Gull Rock. One job only: what
// is true about the world, and what happens when Mara uses, takes, talks to or
// walks through something. Rendering lives in render.js, input in input.js.

import { SCENES, STORY } from './scenes.js';

export const ITEMS = {
  fish: { id: 'fish', label: 'Dried fish', color: '#c98f4e', glyph: '><>' },
  oilcan: { id: 'oilcan', label: 'Oil can', color: '#7fa8c9', glyph: 'OIL' },
  key: { id: 'key', label: 'Brass key', color: '#f0d060', glyph: 'KEY' },
  matches: { id: 'matches', label: 'Matches', color: '#d06048', glyph: '||| ' },
};

export function newGame() {
  return {
    scene: 'cottage',
    maraX: 640,
    facing: 1,
    walking: false,
    dialogue: STORY.intro,
    speaker: 'Mara',
    selectedItem: null,
    hovered: null,
    inventory: ['fish', 'oilcan'],
    flags: {
      catFed: false,
      drawerOpen: false,
      hasKey: false,
      hasMatches: false,
      doorUnlocked: false,
      tankFilled: false,
      lampLit: false,
      won: false,
    },
    pendingAction: null,
    time: 0,
  };
}

export function currentHotspots(state) {
  return SCENES[state.scene].hotspots
    .filter((h) => {
      if (state.scene === 'cottage' && h.id === 'drawer' && state.flags.drawerOpen) return false;
      return true;
    })
    .map((h) => {
      // Once fed, Pip pads over to the fireplace, and his hotspot moves with him —
      // so the drawer underneath becomes clickable.
      if (h.id === 'cat' && state.flags.catFed) {
        return { ...h, rect: { x: 180, y: 400, w: 150, h: 80 }, standX: 250 };
      }
      return h;
    });
}

export function say(state, text, speaker) {
  state.dialogue = text;
  state.speaker = speaker || '';
}

function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

// What happens when Mara arrives at a hotspot and uses it with no item selected,
// or with the selected item. Returns nothing; it rewrites state.
export function useHotspot(state, hotspot, itemId) {
  const f = state.flags;

  // Using an inventory item on a hotspot.
  if (itemId) {
    if (hotspot.id === 'cat' && itemId === 'fish' && !f.catFed) {
      f.catFed = true;
      state.inventory = state.inventory.filter((i) => i !== 'fish');
      say(state, STORY.catFed, 'Pip');
      return 'feed-cat';
    }
    if (hotspot.id === 'lampdoor' && itemId === 'key' && !f.doorUnlocked) {
      f.doorUnlocked = true;
      state.scene = 'lamp';
      state.maraX = 200;
      say(state, STORY.doorUnlocked, 'Mara');
      return 'unlock';
    }
    if (hotspot.id === 'tank' && itemId === 'oilcan' && !f.tankFilled) {
      f.tankFilled = true;
      say(state, STORY.tankFilled, 'Mara');
      return 'fill-tank';
    }
    if (hotspot.id === 'lens' && itemId === 'matches' && f.tankFilled && !f.lampLit) {
      f.lampLit = true;
      f.won = true;
      say(state, STORY.lampLit, 'Mara');
      return 'light-lamp';
    }
    if (hotspot.id === 'lens' && itemId === 'matches' && !f.tankFilled) {
      say(state, STORY.tankNeedsOil, 'Mara');
      return 'nope';
    }
    say(state, STORY.noUse, 'Mara');
    return 'nope';
  }

  // No item: the hotspot's own action.
  switch (hotspot.id) {
    case 'cat':
      say(state, f.catFed ? STORY.catRemembers : hotspot.look, f.catFed ? 'Pip' : 'Mara');
      return 'talk';
    case 'drawer':
      if (!f.catFed) {
        say(state, 'Pip is asleep on the drawer, and he is heavier than he looks.', 'Mara');
        return 'talk';
      }
      if (!f.drawerOpen) {
        f.drawerOpen = true;
        f.hasKey = true;
        f.hasMatches = true;
        giveItem(state, 'key');
        giveItem(state, 'matches');
        say(state, STORY.drawerOpened, 'Mara');
        return 'open-drawer';
      }
      say(state, 'Empty now, except for the smell of oilcloth and salt.', 'Mara');
      return 'talk';
    case 'lampdoor':
      if (!f.doorUnlocked) {
        say(state, f.hasKey ? STORY.needKeyFirst : STORY.doorStillLocked, 'Mara');
        return 'locked';
      }
      state.scene = 'lamp';
      state.maraX = 200;
      say(state, 'The lamp room. Brass, glass, and the smell of cold sea air.', 'Mara');
      return 'go';
    case 'door':
    case 'back':
    case 'down':
      state.scene = hotspot.goTo;
      state.maraX = hotspot.goTo === 'cottage' ? 1150 : hotspot.goTo === 'stairs' ? 150 : 640;
      if (hotspot.goTo === 'stairs') say(state, 'The stair winds up, cold and close. Ninety-one steps, Tomas used to count.', 'Mara');
      if (hotspot.goTo === 'cottage') say(state, 'Back in the warm cottage. The fire has not gone out.', 'Mara');
      if (hotspot.goTo === 'lamp') say(state, STORY.doorUnlocked, 'Mara');
      return 'go';
    case 'lens':
      if (f.lampLit) {
        say(state, 'Light pours out of the lens in a slow, sure sweep. Beautiful. Necessary.', 'Mara');
      } else if (f.tankFilled) {
        say(state, 'The tank is full. It only wants a spark now.', 'Mara');
      } else {
        say(state, hotspot.look, 'Mara');
      }
      return 'talk';
    case 'tank':
      say(state, f.tankFilled ? 'Full to the brim. It only wants a spark now.' : hotspot.look, 'Mara');
      return 'talk';
    case 'crank':
      say(state, f.lampLit ? 'The lens turns, slow and sure, sweeping the dark.' : STORY.crankIdle, 'Mara');
      return 'talk';
    case 'seawindow':
      say(state, f.lampLit ? 'The Meridian is turning, her lantern dipping in thanks. She is safe.' : hotspot.look, 'Mara');
      return 'talk';
    default:
      say(state, hotspot.look, 'Mara');
      return 'talk';
  }
}

// Restart after the ending.
export function restart(state) {
  const fresh = newGame();
  Object.assign(state, fresh);
}
