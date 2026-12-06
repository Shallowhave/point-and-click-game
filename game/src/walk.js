// Mara's walk: she crosses the floor toward a point, then the waiting action fires.
// One job only: movement and facing.

import { WALK_SPEED } from './config.js';

// Point Mara at a floor position; when she arrives, `onArrive` runs once.
export function walkTo(state, x, onArrive) {
  const dx = x - state.maraX;
  if (Math.abs(dx) < 6) {
    onArrive();
    return;
  }
  state.facing = dx > 0 ? 1 : -1;
  state.walking = true;
  state.pendingAction = { targetX: x, onArrive };
}

// Advance one frame (dt in seconds). Returns true while still walking.
export function stepWalk(state, dt) {
  const pending = state.pendingAction;
  if (!pending) {
    state.walking = false;
    return false;
  }
  const dx = pending.targetX - state.maraX;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    state.maraX = pending.targetX;
    state.walking = false;
    state.pendingAction = null;
    const action = pending.onArrive;
    action();
    return false;
  }
  state.maraX += Math.sign(dx) * step;
  state.facing = dx > 0 ? 1 : -1;
  return true;
}
