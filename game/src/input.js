// Pointer and keyboard input for The Last Light of Gull Rock. One job only: turn
// clicks and hovers into walks, uses and selections, and keep the cursor honest.

import { VIEW_W, VIEW_H, INVENTORY_Y, INVENTORY_H } from './config.js';
import { currentHotspots, useHotspot, restart } from './world.js';
import { walkTo } from './walk.js';

function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function hotspotAt(state, pos) {
  for (const h of currentHotspots(state)) {
    const r = h.rect;
    if (pos.x >= r.x && pos.x <= r.x + r.w && pos.y >= r.y && pos.y <= r.y + r.h) return h;
  }
  return null;
}

function inventorySlotAt(state, pos) {
  if (pos.y < INVENTORY_Y + 12 || pos.y > INVENTORY_Y + 68) return null;
  let x = 330;
  for (const id of state.inventory) {
    if (pos.x >= x && pos.x <= x + 150) return id;
    x += 164;
  }
  return null;
}

export function attachInput(canvas, state, sounds) {
  canvas.addEventListener('pointermove', (event) => {
    const pos = canvasPos(canvas, event);
    state.mouse = pos;
    const spot = hotspotAt(state, pos);
    state.hovered = spot ? spot.id : null;
    const slot = inventorySlotAt(state, pos);
    canvas.style.cursor = spot || slot ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    state.mouse = null;
    state.hovered = null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const pos = canvasPos(canvas, event);
    if (state.flags.won) {
      restart(state);
      return;
    }
    sounds.unlock();
    const slot = inventorySlotAt(state, pos);
    if (slot) {
      state.selectedItem = state.selectedItem === slot ? null : slot;
      sounds.click();
      return;
    }
    const spot = hotspotAt(state, pos);
    if (!spot) {
      // Clicking empty floor: Mara walks there, nothing more.
      state.selectedItem = null;
      walkTo(state, Math.max(60, Math.min(VIEW_W - 60, pos.x)), () => {});
      return;
    }
    const item = state.selectedItem;
    state.selectedItem = null;
    walkTo(state, spot.standX, () => {
      const result = useHotspot(state, spot, item);
      if (result === 'feed-cat' || result === 'open-drawer' || result === 'unlock' || result === 'fill-tank') sounds.chime();
      else if (result === 'light-lamp') sounds.fanfare();
      else if (result === 'locked' || result === 'nope') sounds.thud();
      else sounds.step();
    });
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') state.selectedItem = null;
    if (event.key === ' ' || event.key === 'Enter') {
      const spot = currentHotspots(state)[0];
      if (spot) walkTo(state, spot.standX, () => useHotspot(state, spot, state.selectedItem));
    }
  });
}
