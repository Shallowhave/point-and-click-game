// All canvas painting for The Last Light of Gull Rock. One job only: draw the world
// — painted rooms, Mara, Pip the cat, hotspots, dialogue and inventory — from state.

import { VIEW_W, VIEW_H, SCENE_H, FLOOR_Y, DIALOGUE_Y, DIALOGUE_H, INVENTORY_Y, INVENTORY_H, PALETTE, makeSeededRandom } from './config.js';
import { SCENES, objectiveFor } from './scenes.js';
import { ITEMS, currentHotspots } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function stoneWall(ctx, rng) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, PALETTE.wallStoneLight);
  g.addColorStop(0.7, PALETTE.wallStone);
  g.addColorStop(1, PALETTE.wallStoneDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  // Mortar lines and speckles: the wall reads as painted stone.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 46; y < SCENE_H; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  for (let i = 0; i < 260; i++) {
    const x = rng() * VIEW_W;
    const y = rng() * SCENE_H;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,240,200,0.05)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(x, y, 2 + rng() * 5, 2 + rng() * 3);
  }
}

function woodenFloor(ctx) {
  const g = ctx.createLinearGradient(0, FLOOR_Y, 0, SCENE_H);
  g.addColorStop(0, PALETTE.floorWoodLight);
  g.addColorStop(1, PALETTE.floorWoodDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, FLOOR_Y, VIEW_W, SCENE_H - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = FLOOR_Y + 18; y < SCENE_H; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  for (let x = 90; x < VIEW_W; x += 170) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 24, SCENE_H);
    ctx.stroke();
  }
}

function seaAndRain(ctx, x, y, w, h, t, rng) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, PALETTE.skyStorm);
  g.addColorStop(0.55, PALETTE.seaNight);
  g.addColorStop(1, PALETTE.seaWave);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // Moon smothered by cloud, and the Meridian's lantern far out.
  ctx.fillStyle = 'rgba(230, 225, 200, 0.5)';
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + h * 0.22, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 210, 110, 0.9)';
  ctx.beginPath();
  ctx.arc(x + w * 0.3, y + h * 0.72, 4, 0, Math.PI * 2);
  ctx.fill();
  // Waves.
  ctx.strokeStyle = 'rgba(180, 210, 240, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const wy = y + h * (0.62 + i * 0.1);
    ctx.beginPath();
    for (let px = 0; px <= w; px += 12) {
      const py = wy + Math.sin(px * 0.05 + t * 1.4 + i * 2) * 4;
      if (px === 0) ctx.moveTo(x + px, py);
      else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(200, 220, 245, 0.4)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 26; i++) {
    const rx = x + ((i * 37 + t * 90) % w);
    const ry = y + ((i * 53 + t * 160) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 14);
    ctx.stroke();
  }
}

function drawFireplace(ctx, t) {
  ctx.fillStyle = '#2c241c';
  rr(ctx, 48, 208, 216, 260, 10);
  ctx.fill();
  ctx.fillStyle = '#17120d';
  rr(ctx, 84, 300, 144, 140, 8);
  ctx.fill();
  // Flame: three flickering tongues.
  for (let i = 0; i < 3; i++) {
    const flick = Math.sin(t * 7 + i * 2.1) * 6;
    const fx = 156 + (i - 1) * 26;
    const fh = 62 - i * 10 + flick;
    const fg = ctx.createLinearGradient(0, 440, 0, 440 - fh);
    fg.addColorStop(0, PALETTE.fireGlow);
    fg.addColorStop(1, PALETTE.fireCore);
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(fx - 14, 440);
    ctx.quadraticCurveTo(fx - 10, 440 - fh * 0.7, fx, 440 - fh);
    ctx.quadraticCurveTo(fx + 10, 440 - fh * 0.7, fx + 14, 440);
    ctx.closePath();
    ctx.fill();
  }
  // Mantel with a candle and a framed miniature.
  ctx.fillStyle = PALETTE.floorWoodDark;
  ctx.fillRect(40, 196, 232, 14);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(96, 168, 10, 28);
  ctx.fillStyle = PALETTE.fireCore;
  ctx.beginPath();
  ctx.arc(101, 164, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(196, 158, 40, 38);
  ctx.fillStyle = PALETTE.seaNight;
  ctx.fillRect(200, 162, 32, 30);
  // Warm light spilling on the floor.
  const glow = ctx.createRadialGradient(156, 400, 10, 156, 400, 260);
  glow.addColorStop(0, 'rgba(255, 154, 60, 0.22)');
  glow.addColorStop(1, 'rgba(255, 154, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 200, 420, 268);
}

function drawCat(ctx, x, y, awake, t) {
  // Pip: a curled tabby, readable by silhouette — round body, tail, ears.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#b5763a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5426';
  ctx.beginPath();
  ctx.ellipse(-14, -4, 26, 18, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#b5763a';
  ctx.beginPath();
  ctx.arc(48, -18, 20, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(34, -32);
  ctx.lineTo(38, -48);
  ctx.lineTo(48, -34);
  ctx.closePath();
  ctx.moveTo(50, -36);
  ctx.lineTo(58, -50);
  ctx.lineTo(64, -34);
  ctx.closePath();
  ctx.fill();
  // Tail, curled around the body; it twitches when awake.
  const wag = awake ? Math.sin(t * 5) * 8 : 0;
  ctx.strokeStyle = '#b5763a';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-48, 6);
  ctx.quadraticCurveTo(-70, 22 + wag, -44, 34);
  ctx.stroke();
  // Stripes.
  ctx.strokeStyle = 'rgba(90, 50, 20, 0.7)';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 14, -26);
    ctx.lineTo(i * 14 + 4, -8);
    ctx.stroke();
  }
  // Eye: shut while asleep, a green slit when awake.
  if (awake) {
    ctx.fillStyle = '#7fc97f';
    ctx.beginPath();
    ctx.ellipse(52, -20, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#4a2c12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(46, -20);
    ctx.quadraticCurveTo(52, -17, 58, -20);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMara(ctx, x, y, facing, walking, t) {
  // Mara: a young keeper in a yellow oilskin coat and hood — silhouette first.
  const bob = walking ? Math.abs(Math.sin(t * 10)) * 4 : Math.sin(t * 2) * 1.5;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Boots.
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(-14, -16, 12, 16);
  ctx.fillRect(4, -16, 12, 16);
  // Coat: a long oilskin bell.
  const coat = ctx.createLinearGradient(0, -96, 0, -10);
  coat.addColorStop(0, '#e8b93c');
  coat.addColorStop(1, '#b8892a');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-12, -96);
  ctx.quadraticCurveTo(-26, -50, -24, -12);
  ctx.lineTo(24, -12);
  ctx.quadraticCurveTo(26, -50, 12, -96);
  ctx.closePath();
  ctx.fill();
  // Coat buttons and belt.
  ctx.fillStyle = '#5a3d10';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, -78 + i * 18, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3a2a10';
  ctx.fillRect(-24, -40, 48, 6);
  // Hooded head.
  ctx.fillStyle = '#e8b93c';
  ctx.beginPath();
  ctx.arc(0, -108, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.arc(2, -108, 17, 0, Math.PI * 2);
  ctx.fill();
  // Face in shadow under the hood.
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.arc(6, -106, 11, -0.6, 1.4);
  ctx.fill();
  ctx.fillStyle = '#f2e8d5';
  ctx.beginPath();
  ctx.arc(10, -108, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Her lantern, swinging as she walks.
  const swing = walking ? Math.sin(t * 10) * 0.25 : Math.sin(t * 1.5) * 0.06;
  ctx.save();
  ctx.translate(24, -58);
  ctx.rotate(swing);
  ctx.strokeStyle = '#3a2a10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(10, 10);
  ctx.stroke();
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(4, 10, 14, 20);
  ctx.fillStyle = 'rgba(255, 210, 122, 0.95)';
  ctx.fillRect(7, 14, 8, 12);
  ctx.restore();
  // Lantern glow.
  const glow = ctx.createRadialGradient(34, -44, 4, 34, -44, 70);
  glow.addColorStop(0, 'rgba(255, 210, 122, 0.30)');
  glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-40, -120, 150, 150);
  ctx.restore();
}

function paintCottage(ctx, state, t, rng) {
  stoneWall(ctx, rng);
  woodenFloor(ctx);
  drawFireplace(ctx, t);
  // Round window with the storm sea.
  ctx.save();
  ctx.beginPath();
  ctx.arc(640, 200, 104, 0, Math.PI * 2);
  ctx.clip();
  seaAndRain(ctx, 536, 96, 208, 208, t, rng);
  ctx.restore();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(640, 200, 104, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(536, 200);
  ctx.lineTo(744, 200);
  ctx.moveTo(640, 96);
  ctx.lineTo(640, 304);
  ctx.stroke();
  // Portrait of Old Tomas.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(828, 128, 104, 148);
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(836, 136, 88, 132);
  ctx.fillStyle = '#d8c9a8';
  ctx.beginPath();
  ctx.arc(880, 178, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2d0';
  ctx.beginPath();
  ctx.arc(880, 236, 34, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#8a8578';
  ctx.beginPath();
  ctx.arc(880, 172, 24, Math.PI, 0);
  ctx.fill();
  // The drawer Pip sleeps on.
  ctx.fillStyle = '#6e4a2c';
  rr(ctx, 296, 396, 158, 72, 6);
  ctx.fill();
  ctx.fillStyle = '#452e1a';
  ctx.fillRect(300, 428, 150, 4);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(375, 432, 7, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#1c1410';
    ctx.fillRect(304, 402, 142, 26);
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.arc(330, 415, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d06048';
    ctx.fillRect(400, 408, 22, 12);
  }
  // Work table with charts and a cold mug.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(960, 396, 190, 16);
  ctx.fillStyle = '#3a2818';
  ctx.fillRect(972, 412, 12, 56);
  ctx.fillRect(1126, 412, 12, 56);
  ctx.fillStyle = '#e8e2d0';
  ctx.save();
  ctx.translate(1020, 382);
  ctx.rotate(-0.08);
  ctx.fillRect(-34, -14, 68, 28);
  ctx.strokeStyle = '#7fa8c9';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-30, 8);
  ctx.quadraticCurveTo(0, -12, 30, -6);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#7a4a2a';
  ctx.fillRect(1108, 366, 18, 26);
  // Stair door, right edge.
  ctx.fillStyle = '#3a2818';
  rr(ctx, 1176, 168, 96, 300, 8);
  ctx.fill();
  ctx.fillStyle = '#54371f';
  rr(ctx, 1184, 176, 80, 284, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1252, 330, 6, 0, Math.PI * 2);
  ctx.fill();
  // Pip, asleep on the drawer — or by the fire once fed.
  if (state.flags.catFed) drawCat(ctx, 250, 452, true, t);
  else drawCat(ctx, 375, 372, false, t);
}

function paintStairs(ctx, state, t, rng) {
  stoneWall(ctx, rng);
  woodenFloor(ctx);
  // The winding stair: steps rising to the right.
  ctx.fillStyle = PALETTE.floorWoodDark;
  for (let i = 0; i < 9; i++) {
    ctx.fillRect(180 + i * 78, 430 - i * 34, 84, 16);
  }
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(180, 420);
  ctx.lineTo(880, 130);
  ctx.stroke();
  // Back door to the cottage.
  ctx.fillStyle = '#3a2818';
  rr(ctx, 24, 168, 96, 300, 8);
  ctx.fill();
  ctx.fillStyle = '#54371f';
  rr(ctx, 32, 176, 80, 284, 6);
  ctx.fill();
  // The stair lamp, burning low.
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(612, 150, 16, 90);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(596, 240);
  ctx.lineTo(644, 240);
  ctx.lineTo(632, 300);
  ctx.lineTo(608, 300);
  ctx.closePath();
  ctx.fill();
  const flame = 0.7 + Math.sin(t * 6) * 0.15;
  ctx.fillStyle = `rgba(255, 210, 122, ${flame})`;
  ctx.beginPath();
  ctx.arc(620, 268, 12, 0, Math.PI * 2);
  ctx.fill();
  const glow = ctx.createRadialGradient(620, 268, 6, 620, 268, 150);
  glow.addColorStop(0, 'rgba(255, 210, 122, 0.25)');
  glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(470, 120, 300, 300);
  // The great iron-banded lamp-room door.
  ctx.fillStyle = '#221610';
  rr(ctx, 1000, 120, 220, 348, 110);
  ctx.fill();
  ctx.fillStyle = '#3a2818';
  rr(ctx, 1012, 132, 196, 336, 100);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(1006, 220, 208, 12);
  ctx.fillRect(1006, 340, 208, 12);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1170, 300, 9, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.doorUnlocked) {
    ctx.fillStyle = 'rgba(255, 220, 140, 0.35)';
    ctx.fillRect(1012, 132, 196, 336);
  }
}

function paintLampRoom(ctx, state, t, rng) {
  // Brass and glass: the room is darker, the sea brighter.
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#2c2418');
  g.addColorStop(1, '#1a140e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(0, FLOOR_Y, VIEW_W, SCENE_H - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let y = FLOOR_Y + 18; y < SCENE_H; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // Sea window, right.
  ctx.save();
  ctx.beginPath();
  ctx.rect(1060, 90, 196, 220);
  ctx.clip();
  seaAndRain(ctx, 1060, 90, 196, 220, t, rng);
  ctx.restore();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 8;
  ctx.strokeRect(1060, 90, 196, 220);
  // The great lens: concentric glass rings on a brass pedestal.
  const lit = state.flags.lampLit;
  const cx = 640;
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 110, 400, 220, 68);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 130, 388, 260, 16);
  for (let i = 0; i < 4; i++) {
    const r = 150 - i * 28;
    ctx.fillStyle = lit ? 'rgba(190, 227, 255, 0.9)' : 'rgba(120, 150, 180, 0.35)';
    ctx.beginPath();
    ctx.arc(cx, 230, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lit ? PALETTE.brassLight : PALETTE.brassDark;
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  if (lit) {
    // The flame at the heart of the lens.
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath();
    ctx.arc(cx, 230, 26 + Math.sin(t * 8) * 3, 0, Math.PI * 2);
    ctx.fill();
    // Beams sweeping the sea.
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffe9a8';
    const sweep = Math.sin(t * 0.5) * 0.35;
    ctx.beginPath();
    ctx.moveTo(cx, 230);
    ctx.lineTo(VIEW_W, 120 + sweep * 200);
    ctx.lineTo(VIEW_W, 320 + sweep * 200);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(cx, 230, 20, cx, 230, 420);
    glow.addColorStop(0, 'rgba(255, 220, 140, 0.4)');
    glow.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(220, 0, 840, SCENE_H);
  } else {
    ctx.fillStyle = '#0e1420';
    ctx.beginPath();
    ctx.arc(cx, 230, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  // The turning crank.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(360, 414, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(360, 414);
  ctx.lineTo(360 + Math.cos(t * (lit ? 1.2 : 0)) * 44, 414 + Math.sin(t * (lit ? 1.2 : 0)) * 44);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(360, 414, 8, 0, Math.PI * 2);
  ctx.fill();
  // The oil tank.
  ctx.fillStyle = '#4a4a52';
  rr(ctx, 880, 340, 150, 128, 10);
  ctx.fill();
  ctx.fillStyle = '#33333c';
  rr(ctx, 892, 352, 126, 104, 8);
  ctx.fill();
  if (state.flags.tankFilled) {
    ctx.fillStyle = '#8a6d1c';
    ctx.fillRect(900, 400, 110, 48);
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(940, 320, 30, 24);
  ctx.fillStyle = '#c9c9d2';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.flags.tankFilled ? 'FULL' : 'EMPTY', 955, 386);
  // Stair down, left.
  ctx.fillStyle = '#241a12';
  rr(ctx, 24, 300, 130, 168, 8);
  ctx.fill();
  ctx.fillStyle = '#54371f';
  ctx.fillRect(40, 316, 98, 140);
}

function paintHotspots(ctx, state, t) {
  const spots = currentHotspots(state);
  const pulse = 0.45 + Math.sin(t * 2.4) * 0.2;
  for (const h of spots) {
    const r = h.rect;
    const hovered = state.hovered === h.id;
    ctx.save();
    ctx.strokeStyle = hovered ? PALETTE.hotspotGlow : `rgba(240, 208, 96, ${pulse * 0.55})`;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -t * 14;
    rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    if (hovered) {
      ctx.fillStyle = 'rgba(240, 208, 96, 0.08)';
      rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
      ctx.fill();
    }
    ctx.restore();
  }
}

function paintDialogue(ctx, state) {
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(0, DIALOGUE_Y, VIEW_W, DIALOGUE_H);
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, DIALOGUE_Y);
  ctx.lineTo(VIEW_W, DIALOGUE_Y);
  ctx.stroke();
  ctx.fillStyle = PALETTE.speakerText;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  const label = state.speaker ? `${state.speaker}: ` : '';
  ctx.fillText(label, 28, DIALOGUE_Y + 28);
  ctx.fillStyle = PALETTE.dialogueText;
  ctx.font = '18px Georgia, serif';
  wrapText(ctx, state.dialogue, 28 + ctx.measureText(label).width, DIALOGUE_Y + 28, VIEW_W - 56 - ctx.measureText(label).width, 24);
  // Objective, top right of the dialogue bar.
  ctx.fillStyle = PALETTE.objectiveText;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`✦ ${objectiveFor(state)}`, VIEW_W - 28, DIALOGUE_Y + 72);
  ctx.textAlign = 'left';
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

function paintInventory(ctx, state) {
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, INVENTORY_H);
  ctx.strokeStyle = PALETTE.inventoryBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, INVENTORY_Y);
  ctx.lineTo(VIEW_W, INVENTORY_Y);
  ctx.stroke();
  ctx.fillStyle = PALETTE.itemLabel;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 28, INVENTORY_Y + 30);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#8a93a8';
  ctx.fillText('click an object, then click where to use it', 28, INVENTORY_Y + 54);
  let x = 330;
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const selected = state.selectedItem === id;
    ctx.fillStyle = selected ? '#3a3220' : '#1e2432';
    rr(ctx, x, INVENTORY_Y + 12, 150, 56, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brassLight : PALETTE.inventoryBorder;
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, x, INVENTORY_Y + 12, 150, 56, 8);
    ctx.stroke();
    ctx.fillStyle = item.color;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(item.glyph, x + 12, INVENTORY_Y + 47);
    ctx.fillStyle = PALETTE.itemLabel;
    ctx.font = '15px Georgia, serif';
    ctx.fillText(item.label, x + 58, INVENTORY_Y + 47);
    x += 164;
  }
  // Scene title, right side of the strip.
  ctx.fillStyle = PALETTE.objectiveText;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(SCENES[state.scene].title, VIEW_W - 28, INVENTORY_Y + 47);
  ctx.textAlign = 'left';
}

function paintTooltip(ctx, state) {
  if (!state.hovered || !state.mouse) return;
  const spot = currentHotspots(state).find((h) => h.id === state.hovered);
  if (!spot) return;
  const label = state.selectedItem
    ? `Use ${ITEMS[state.selectedItem].label} on ${spot.label}`
    : spot.label;
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  const x = Math.min(Math.max(state.mouse.x + 14, 8), VIEW_W - w - 8);
  const y = Math.min(state.mouse.y + 14, VIEW_H - 40);
  ctx.fillStyle = PALETTE.tooltipBg;
  rr(ctx, x, y, w, 30, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.tooltipText;
  ctx.fillText(label, x + 12, y + 20);
}

function paintEnding(ctx, state) {
  ctx.fillStyle = 'rgba(8, 10, 16, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = PALETTE.titleGold;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT HOLDS', VIEW_W / 2, 250);
  ctx.fillStyle = PALETTE.titleCream;
  ctx.font = '22px Georgia, serif';
  ctx.fillText('The Meridian turns for home, and Gull Rock keeps its promise.', VIEW_W / 2, 300);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = PALETTE.objectiveText;
  ctx.fillText('Click anywhere to play again.', VIEW_W / 2, 340);
  ctx.textAlign = 'left';
}

export function paint(ctx, state) {
  const t = state.time;
  const rng = makeSeededRandom(20261206);
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.scene === 'cottage') paintCottage(ctx, state, t, rng);
  else if (state.scene === 'stairs') paintStairs(ctx, state, t, rng);
  else paintLampRoom(ctx, state, t, rng);
  drawMara(ctx, state.maraX, FLOOR_Y + 88, state.facing, state.walking, t);
  paintHotspots(ctx, state, t);
  paintDialogue(ctx, state);
  paintInventory(ctx, state);
  paintTooltip(ctx, state);
  if (state.flags.won) paintEnding(ctx, state);
}
