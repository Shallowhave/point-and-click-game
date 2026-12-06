// Scene layout for The Last Light of Gull Rock: every room's hotspots, where Mara
// stands to use them, and the lines the game speaks. One job only: what is where,
// and what it says. The rules of what happens live in world.js.

export const SCENES = {
  cottage: {
    title: "The Keeper's Cottage",
    hotspots: [
      {
        id: 'fireplace',
        rect: { x: 48, y: 208, w: 216, h: 260 },
        standX: 190,
        label: 'The fireplace',
        look: 'A low fire mutters in the grate. It will not light a lamp, but it keeps the cold honest.',
      },
      {
        id: 'cat',
        rect: { x: 300, y: 330, w: 150, h: 138 },
        standX: 375,
        label: 'Pip the cat',
        look: 'Pip the cat guards the drawer, tail curled tight. He smells the dried fish in your pocket.',
      },
      {
        id: 'drawer',
        rect: { x: 296, y: 396, w: 158, h: 72 },
        standX: 375,
        label: 'The drawer',
        look: 'A sea-chest drawer, swollen shut by salt air. Pip is asleep on top of it.',
      },
      {
        id: 'window',
        rect: { x: 520, y: 96, w: 240, h: 208 },
        standX: 640,
        label: 'The round window',
        look: 'Rain hammers the glass. Out past the breakers a lantern bobs — the Meridian, running late, running blind.',
      },
      {
        id: 'portrait',
        rect: { x: 828, y: 128, w: 104, h: 148 },
        standX: 880,
        label: "Old Tomas's portrait",
        look: "Old Tomas, who kept this light forty years. 'Feed the light before you feed yourself,' he used to say.",
      },
      {
        id: 'table',
        rect: { x: 960, y: 330, w: 190, h: 138 },
        standX: 1055,
        label: 'The work table',
        look: 'Charts, a cold mug, and the smell of lamp oil. Everything a keeper needs, except time.',
      },
      {
        id: 'door',
        rect: { x: 1176, y: 168, w: 96, h: 300 },
        standX: 1180,
        label: 'The stair door',
        goTo: 'stairs',
        look: 'The stair winds up to the lamp room. The lamp is dark. The night is not waiting.',
      },
    ],
  },
  stairs: {
    title: 'The Winding Stair',
    hotspots: [
      {
        id: 'back',
        rect: { x: 24, y: 168, w: 96, h: 300 },
        standX: 110,
        label: 'Back to the cottage',
        goTo: 'cottage',
        look: 'The cottage door, warm light spilling under it.',
      },
      {
        id: 'walllamp',
        rect: { x: 560, y: 150, w: 120, h: 160 },
        standX: 620,
        label: 'The stair lamp',
        look: 'A small oil lamp, burning low. Tomas trimmed it every dusk, whether the sea was kind or not.',
      },
      {
        id: 'lampdoor',
        rect: { x: 1000, y: 120, w: 220, h: 348 },
        standX: 1080,
        label: 'The lamp-room door',
        goTo: 'lamp',
        locked: true,
        look: 'Iron-banded oak, locked. The lamp-room key is brass, and somewhere below.',
      },
    ],
  },
  lamp: {
    title: 'The Lamp Room',
    hotspots: [
      {
        id: 'down',
        rect: { x: 24, y: 300, w: 130, h: 168 },
        standX: 110,
        label: 'Down the stair',
        goTo: 'stairs',
        look: 'The stair winds down into the warm dark of the cottage.',
      },
      {
        id: 'crank',
        rect: { x: 300, y: 360, w: 120, h: 108 },
        standX: 360,
        label: 'The turning crank',
        look: 'The crank that turns the lens. It only matters once the lamp is lit.',
      },
      {
        id: 'lens',
        rect: { x: 480, y: 60, w: 320, h: 360 },
        standX: 640,
        label: 'The great lens',
        look: 'Rings of glass taller than Mara, dark as a held breath. It is waiting for a flame.',
      },
      {
        id: 'tank',
        rect: { x: 880, y: 340, w: 150, h: 128 },
        standX: 950,
        label: 'The oil tank',
        look: 'The tank is dry as a bone. It drinks a full can of oil.',
      },
      {
        id: 'seawindow',
        rect: { x: 1060, y: 90, w: 196, h: 220 },
        standX: 1150,
        label: 'The sea window',
        look: 'The Meridian wallows in the troughs, her lantern swinging. She has one hour of sea-room, maybe less.',
      },
    ],
  },
};

// The lines Mara speaks when the story moves.
export const STORY = {
  intro:
    'The storm is rising over Gull Rock. If the lamp stays dark tonight, the Meridian will find the rocks, not the harbour.',
  catFed:
    'Pip purrs and pads to the fireplace. He remembers the fish — and the drawer sighs open.',
  drawerOpened:
    'Inside, wrapped in oilcloth: a brass key, and a box of matches kept dry. Tomas thought of everything.',
  keyTaken: 'The brass key is warm from the drawer. It fits the lamp-room door, or nothing does.',
  doorUnlocked: 'The brass key turns. Salt air and cold iron — the lamp room at last.',
  doorStillLocked: 'Locked fast. The key is brass, and it is not in my hand yet.',
  tankFilled: 'Oil glugs into the tank. One spark, and the night gets an answer.',
  tankNeedsOil: 'The tank needs oil first. A dry lamp takes no spark.',
  lampLit:
    'The lens catches fire — light sweeps the sea, and the Meridian turns for home.',
  ending:
    'THE LIGHT HOLDS — The Meridian turns for home, and Gull Rock keeps its promise. Click to play again.',
  catRemembers:
    'Pip twines around your ankles. He remembers the fish, and he remembers you.',
  noUse: 'That will not help here.',
  needKeyFirst: 'The door is locked. I need the brass key.',
  crankIdle: 'The crank turns the lens — but a dark lens turns for no one.',
};

// What the top bar tells the player to do next.
export function objectiveFor(state) {
  if (state.flags.lampLit) return 'The light holds. Gull Rock is safe tonight.';
  if (state.flags.tankFilled) return 'Light the lamp — the matches are in your pocket.';
  if (state.flags.doorUnlocked) return 'Fill the lamp tank with oil, then light it.';
  if (state.flags.hasKey) return 'Unlock the lamp-room door at the top of the stair.';
  if (state.flags.drawerOpen) return 'Take what the drawer was hiding.';
  if (state.flags.catFed) return 'The drawer is open. See what is inside.';
  return 'Light the lamp before the Meridian reaches the rocks.';
}
