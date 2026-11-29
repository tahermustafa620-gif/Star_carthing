import { RookAnimState } from './types';

const PAL = {
  ink: '#07060B',
  void: '#0D0B14',
  darkPurple: '#171321',
  purpleMid: '#29203D',
  royalPurple: '#493477',
  voidGlow: '#9A78F5',
  voidBright: '#D6C4FF',
  crimsonDark: '#471021',
  crimson: '#711E36',
  crimsonBright: '#C7385B',
  crimsonHot: '#FF6B8B',
  scarfDark: '#5C1327',
  scarfMid: '#8E233E',
  scarfLight: '#C43B5D',
  furShadow: '#15141C',
  furDark: '#21202B',
  furMid: '#333142',
  furLight: '#4E4B63',
  coatShadow: '#100F17',
  coatMid: '#1C1A29',
  coatLight: '#2E2B40',
  hatDark: '#12101A',
  hatMid: '#232033',
  hatLight: '#3B3652',
  silverDark: '#6A657A',
  silver: '#A7A2B5',
  silverBright: '#EBE7F5',
  goldDark: '#7D5C22',
  gold: '#C49A45',
  goldBright: '#F7DC88',
  woodShadow: '#1A1117',
  woodDark: '#2B1C24',
  woodMid: '#432D36',
  woodLight: '#61434E',
  woodHi: '#7A5864',
  stoneShadow: '#12101B',
  stoneDark: '#1E1B2C',
  stoneMid: '#2E2A42',
  stoneLight: '#464161',
  stoneHi: '#5D577D',
  mossDark: '#192E2B',
  mossLight: '#2D524B',
  boneShadow: '#7A7285',
  bone: '#B8B0C2',
  boneLight: '#E3DCEB',
  ivory: '#FFF7EB',
  eyeRed: '#FF2E54',
  white: '#FFFFFF',
  tealDark: '#2C5C59',
  tealGhost: '#5BA39E',
  tealBright: '#A3F0E7',
  skinShadow: '#9E8E88',
  skinLight: '#DECFC8',
};

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Add crisp 1px dark-ink outline around opaque pixels for true 16-bit sprite pop
function addOutline(canvas: HTMLCanvasElement, outlineColor = PAL.ink): HTMLCanvasElement {
  const w = canvas.width;
  const h = canvas.height;
  const [out, octx] = makeCanvas(w, h);
  const srcCtx = canvas.getContext('2d')!;
  const img = srcCtx.getImageData(0, 0, w, h);
  const d = img.data;

  octx.fillStyle = outlineColor;
  const isSolid = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return false;
    return d[(y * w + x) * 4 + 3] > 20;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (isSolid(x, y)) continue;
      if (isSolid(x - 1, y) || isSolid(x + 1, y) || isSolid(x, y - 1) || isSolid(x, y + 1)) {
        octx.fillRect(x, y, 1, 1);
      }
    }
  }
  octx.drawImage(canvas, 0, 0);
  return out;
}

export interface SpriteBank {
  rook: Record<RookAnimState, HTMLCanvasElement[]>;
  pirate: { idle: HTMLCanvasElement[]; walk: HTMLCanvasElement[]; windup: HTMLCanvasElement[]; attack: HTMLCanvasElement[] };
  hollow: { idle: HTMLCanvasElement[]; lunge: HTMLCanvasElement[] };
  guardian: { idle: HTMLCanvasElement[]; walk: HTMLCanvasElement[]; windup: HTMLCanvasElement[]; attack: HTMLCanvasElement[] };
  shadow: { fly: HTMLCanvasElement[]; windup: HTMLCanvasElement[]; attack: HTMLCanvasElement[] };
  marksman: { idle: HTMLCanvasElement[]; walk: HTMLCanvasElement[]; windup: HTMLCanvasElement[]; attack: HTMLCanvasElement[] };
  berserker: { idle: HTMLCanvasElement[]; walk: HTMLCanvasElement[]; windup: HTMLCanvasElement[]; attack: HTMLCanvasElement[] };
  juggernaut: { idle: HTMLCanvasElement[]; walk: HTMLCanvasElement[]; windup: HTMLCanvasElement[]; attack: HTMLCanvasElement[] };
  acolyte: { fly: HTMLCanvasElement[]; windup: HTMLCanvasElement[]; attack: HTMLCanvasElement[] };
  warden: { idle: HTMLCanvasElement[]; walk: HTMLCanvasElement[]; windup: HTMLCanvasElement[]; attack: HTMLCanvasElement[]; defeat: HTMLCanvasElement[] };
  boss: { idle: HTMLCanvasElement[]; walk: HTMLCanvasElement[]; windup: HTMLCanvasElement[]; attack: HTMLCanvasElement[]; defeat: HTMLCanvasElement[] };
  clockWarden: { idle: HTMLCanvasElement[]; walk: HTMLCanvasElement[]; windup: HTMLCanvasElement[]; attack: HTMLCanvasElement[]; defeat: HTMLCanvasElement[] };
  veyr: { idle: HTMLCanvasElement[]; walk: HTMLCanvasElement[]; windup: HTMLCanvasElement[]; attack: HTMLCanvasElement[]; defeat: HTMLCanvasElement[] };
  voidWarden: { idle: HTMLCanvasElement[]; walk: HTMLCanvasElement[]; windup: HTMLCanvasElement[]; attack: HTMLCanvasElement[]; defeat: HTMLCanvasElement[] };
  tideHeart: { idle: HTMLCanvasElement[]; walk: HTMLCanvasElement[]; windup: HTMLCanvasElement[]; attack: HTMLCanvasElement[]; defeat: HTMLCanvasElement[] };
  mira: HTMLCanvasElement[];
  tiles: {
    stoneTop: HTMLCanvasElement;
    stoneTopAlt: HTMLCanvasElement;
    stoneFill: HTMLCanvasElement;
    woodPlank: HTMLCanvasElement;
    woodPlankAlt: HTMLCanvasElement;
    platformDeck: HTMLCanvasElement;
    ladder: HTMLCanvasElement;
    spikes: HTMLCanvasElement;
    crate: HTMLCanvasElement;
    breakableCrate: HTMLCanvasElement;
    cursedBarrel: HTMLCanvasElement;
    fragilePlank: HTMLCanvasElement;
    movingDeck: HTMLCanvasElement;
    barrel: HTMLCanvasElement;
    banner: HTMLCanvasElement[];
    piling: HTMLCanvasElement;
    chestClosed: HTMLCanvasElement;
    chestOpen: HTMLCanvasElement;
    lanternOff: HTMLCanvasElement;
    lanternOn: HTMLCanvasElement[];
    tablet: HTMLCanvasElement;
    coin: HTMLCanvasElement[];
    portal: HTMLCanvasElement[];
  };
}

// Detailed 48x48 ROOK sprite (feet rest at y = 45, centered around x = 22)
function drawRookFrame(opts: {
  bobY?: number;
  leanX?: number;
  legPhase?: number;
  armPose?: 'idle' | 'run' | 'raise' | 'slash1' | 'slash2' | 'slash3' | 'climb1' | 'climb2' | 'special' | 'hurt';
  scarfWave?: number;
  eyeBright?: boolean;
  flameAura?: boolean;
  collapse?: number;
}): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(48, 48);
  const {
    bobY = 0,
    leanX = 0,
    legPhase = -1,
    armPose = 'idle',
    scarfWave = 0,
    eyeBright = true,
    flameAura = false,
    collapse = 0,
  } = opts;

  if (collapse > 0) {
    const drop = Math.min(collapse * 3, 14);
    ctx.globalAlpha = Math.max(0.25, 1 - collapse * 0.16);
    // Fallen tricorn hat
    px(ctx, 11 - collapse, 32 + drop * 0.4, PAL.hatMid, 13, 3);
    px(ctx, 14 - collapse, 29 + drop * 0.4, PAL.hatDark, 7, 3);
    px(ctx, 16 - collapse, 30 + drop * 0.4, PAL.gold, 2, 2);
    // Collapsed coat & scarf
    px(ctx, 12, 36 + Math.min(drop, 5), PAL.coatMid, 18, 6);
    px(ctx, 14, 37 + Math.min(drop, 5), PAL.coatLight, 12, 2);
    px(ctx, 9, 38 + Math.min(drop, 5), PAL.scarfMid, 10, 3);
    px(ctx, 26, 40 + Math.min(drop, 5), PAL.silver, 9, 2);
    if (collapse >= 3) {
      px(ctx, 18, 30 - collapse, PAL.voidGlow, 2, 3);
      px(ctx, 24, 27 - collapse, PAL.crimsonBright, 2, 2);
    }
    ctx.globalAlpha = 1;
    return addOutline(raw);
  }

  const cx = 22 + leanX;
  const topY = 9 + bobY;

  // Hollow Flame aura
  if (flameAura) {
    px(ctx, cx - 10, topY + 2, PAL.royalPurple, 20, 29);
    px(ctx, cx - 8, topY - 2, PAL.voidGlow, 16, 6);
    px(ctx, cx - 12, topY + 12, PAL.voidGlow, 3, 12);
    px(ctx, cx + 9, topY + 10, PAL.voidBright, 3, 14);
  }

  // Torn Flowing Coat Tails (back layer with subtle cursed violet hem)
  px(ctx, cx - 8, topY + 21, PAL.coatShadow, 6, 11);
  px(ctx, cx - 9, topY + 27, PAL.coatMid, 4, 6);
  px(ctx, cx - 10, topY + 31, PAL.purpleMid, 2, 3);
  px(ctx, cx - 7, topY + 30, PAL.coatLight, 2, 3);

  // Flowing Dark Red Scarf (layered shaded multi-segment tail)
  const sw = scarfWave;
  px(ctx, cx - 9, topY + 14 + sw, PAL.scarfDark, 6, 4);
  px(ctx, cx - 9, topY + 14 + sw, PAL.scarfMid, 5, 2);
  px(ctx, cx - 13, topY + 15 + (sw > 0 ? 1 : -1), PAL.scarfMid, 5, 3);
  px(ctx, cx - 14, topY + 15 + (sw > 0 ? 1 : -1), PAL.scarfLight, 4, 1);
  px(ctx, cx - 17, topY + 16 + (sw > 0 ? 0 : 1), PAL.scarfLight, 4, 2);

  // Legs & Pirate Boots
  if (legPhase === -1) {
    // Idle muscular stance
    px(ctx, cx - 4, topY + 26, PAL.furShadow, 4, 7);
    px(ctx, cx + 1, topY + 26, PAL.furDark, 4, 7);
    // Cuffed dark boots with metallic trim
    px(ctx, cx - 5, topY + 31, PAL.coatLight, 5, 2);
    px(ctx, cx - 5, topY + 33, PAL.coatShadow, 5, 3);
    px(ctx, cx + 1, topY + 31, PAL.coatLight, 5, 2);
    px(ctx, cx + 1, topY + 33, PAL.coatShadow, 6, 3);
    px(ctx, cx - 4, topY + 34, PAL.goldDark, 2, 1);
    px(ctx, cx + 2, topY + 34, PAL.gold, 2, 1);
  } else if (legPhase === -2) {
    // Jump tucked
    px(ctx, cx - 5, topY + 25, PAL.furDark, 4, 5);
    px(ctx, cx + 2, topY + 23, PAL.furMid, 4, 5);
    px(ctx, cx - 5, topY + 29, PAL.coatShadow, 5, 3);
    px(ctx, cx + 2, topY + 27, PAL.coatShadow, 5, 3);
  } else if (legPhase === -3) {
    // Fall splayed
    px(ctx, cx - 6, topY + 26, PAL.furDark, 4, 6);
    px(ctx, cx + 2, topY + 26, PAL.furMid, 4, 6);
    px(ctx, cx - 6, topY + 31, PAL.coatShadow, 5, 3);
    px(ctx, cx + 2, topY + 31, PAL.coatShadow, 5, 3);
  } else {
    const strides = [
      [-6, 4, 26, 27],
      [-4, 5, 27, 25],
      [-1, 1, 26, 27],
      [4, -5, 27, 26],
      [5, -4, 25, 27],
      [1, -1, 27, 26],
    ];
    const [lx, rx, ly, ry] = strides[legPhase % 6];
    px(ctx, cx + lx, topY + ly, PAL.furShadow, 4, 6);
    px(ctx, cx + rx, topY + ry, PAL.furMid, 4, 6);
    px(ctx, cx + lx, topY + ly + 5, PAL.coatShadow, 5, 3);
    px(ctx, cx + rx, topY + ry + 5, PAL.coatShadow, 5, 3);
  }

  // Torso: Torn Black Pirate Coat + Crimson Vest Trim + Belt + Royal Silver Emblem
  px(ctx, cx - 5, topY + 14, PAL.coatMid, 11, 13);
  px(ctx, cx - 5, topY + 14, PAL.coatShadow, 2, 13);
  px(ctx, cx + 4, topY + 15, PAL.coatLight, 2, 11);
  // Subtle shoulder lapel & cursed purple inner lining
  px(ctx, cx - 5, topY + 14, PAL.coatLight, 3, 3);
  px(ctx, cx + 3, topY + 14, PAL.hatLight, 3, 2);
  // Crimson inner sash / vest
  px(ctx, cx - 1, topY + 15, PAL.crimson, 3, 7);
  px(ctx, cx, topY + 16, PAL.crimsonBright, 1, 5);
  // Silver Astraval Royal Emblem on chest
  px(ctx, cx + 2, topY + 16, PAL.silverBright, 2, 2);
  px(ctx, cx + 2, topY + 18, PAL.silver, 1, 1);
  // Heavy Leather Belt & Gold Buckle
  px(ctx, cx - 5, topY + 22, PAL.woodShadow, 11, 2);
  px(ctx, cx - 1, topY + 21, PAL.gold, 3, 3);
  px(ctx, cx, topY + 22, PAL.goldBright, 1, 1);

  // Neck Scarf Collar
  px(ctx, cx - 5, topY + 12, PAL.scarfMid, 11, 3);
  px(ctx, cx - 3, topY + 13, PAL.scarfLight, 7, 1);

  // Head: Sharp Feline/Wolf Pirate Silhouette with clear cheek scar & brow
  px(ctx, cx - 4, topY + 5, PAL.furDark, 9, 8);
  px(ctx, cx - 3, topY + 6, PAL.furMid, 7, 6);
  px(ctx, cx - 2, topY + 7, PAL.furLight, 4, 3); // cheek fur highlight
  px(ctx, cx, topY + 9, PAL.silver, 2, 1); // cheek scar glint
  // Snout & Whisker Cheek
  px(ctx, cx + 4, topY + 8, PAL.furMid, 4, 4);
  px(ctx, cx + 5, topY + 9, PAL.furLight, 2, 2);
  px(ctx, cx + 7, topY + 9, PAL.ink, 1, 1);
  // Pointed Ears with inner ear shading
  px(ctx, cx - 4, topY + 2, PAL.furDark, 2, 3);
  px(ctx, cx - 3, topY + 3, PAL.furLight, 1, 2);
  px(ctx, cx + 2, topY + 2, PAL.furDark, 2, 3);
  px(ctx, cx + 2, topY + 3, PAL.furLight, 1, 2);

  // Deep brow shadow + Glowing Crimson Eyes with crisp white glint
  px(ctx, cx + 1, topY + 6, PAL.ink, 4, 3);
  px(ctx, cx + 2, topY + 7, eyeBright ? PAL.eyeRed : PAL.crimson, 3, 2);
  if (eyeBright) {
    px(ctx, cx + 3, topY + 7, PAL.white, 1, 1);
  }

  // Detailed Tricorn Pirate Hat with Gold Braid Trim & Silver Crest
  px(ctx, cx - 9, topY + 4, PAL.hatDark, 18, 2);
  px(ctx, cx - 7, topY + 3, PAL.hatMid, 15, 2);
  px(ctx, cx - 4, topY, PAL.hatMid, 9, 4);
  px(ctx, cx - 3, topY + 1, PAL.hatLight, 7, 2);
  // Gold brim trim & royal crest pin
  px(ctx, cx - 7, topY + 3, PAL.gold, 13, 1);
  px(ctx, cx + 2, topY + 1, PAL.goldBright, 2, 2);
  px(ctx, cx + 2, topY + 1, PAL.silverBright, 1, 1);

  // Arms & Old Cursed Cutlass (shaded metallic blade + faint violet cursed rune glint)
  if (armPose === 'idle' || armPose === 'run') {
    const swg = armPose === 'run' ? (legPhase % 2 === 0 ? 1 : -1) : 0;
    px(ctx, cx + 3, topY + 15 + swg, PAL.coatLight, 3, 6);
    px(ctx, cx + 4, topY + 20 + swg, PAL.furLight, 2, 2);
    // Brass basket hilt + curved cursed cutlass
    px(ctx, cx + 6, topY + 19 + swg, PAL.goldBright, 2, 3);
    px(ctx, cx + 8, topY + 19 + swg, PAL.silverDark, 6, 2);
    px(ctx, cx + 10, topY + 19 + swg, PAL.voidGlow, 2, 1);
    px(ctx, cx + 10, topY + 18 + swg, PAL.silverBright, 6, 1);
    px(ctx, cx + 15, topY + 17 + swg, PAL.silverBright, 2, 1);
  } else if (armPose === 'raise') {
    px(ctx, cx + 3, topY + 12, PAL.coatLight, 3, 5);
    px(ctx, cx + 5, topY + 10, PAL.goldBright, 3, 2);
    px(ctx, cx + 6, topY + 2, PAL.silver, 2, 9);
    px(ctx, cx + 7, topY + 2, PAL.silverBright, 1, 8);
    px(ctx, cx + 6, topY + 5, PAL.voidGlow, 1, 2);
  } else if (armPose === 'slash1') {
    px(ctx, cx + 4, topY + 15, PAL.coatLight, 5, 3);
    px(ctx, cx + 9, topY + 15, PAL.goldBright, 2, 2);
    px(ctx, cx + 11, topY + 14, PAL.silverBright, 10, 2);
    // Crescent slash arc
    px(ctx, cx + 14, topY + 6, PAL.silverBright, 7, 2);
    px(ctx, cx + 18, topY + 8, PAL.crimsonBright, 5, 11);
    px(ctx, cx + 20, topY + 10, PAL.silverBright, 3, 7);
    px(ctx, cx + 13, topY + 19, PAL.crimson, 7, 2);
  } else if (armPose === 'slash2') {
    px(ctx, cx + 4, topY + 16, PAL.coatLight, 5, 3);
    px(ctx, cx + 9, topY + 16, PAL.goldBright, 2, 2);
    px(ctx, cx + 11, topY + 13, PAL.silverBright, 9, 2);
    px(ctx, cx + 13, topY + 18, PAL.crimsonBright, 8, 2);
    px(ctx, cx + 18, topY + 8, PAL.silverBright, 5, 10);
  } else if (armPose === 'slash3') {
    px(ctx, cx + 5, topY + 15, PAL.coatLight, 6, 3);
    px(ctx, cx + 11, topY + 14, PAL.goldBright, 2, 3);
    px(ctx, cx + 13, topY + 14, PAL.silverBright, 12, 2);
    px(ctx, cx + 15, topY + 13, PAL.voidGlow, 9, 1);
    px(ctx, cx + 15, topY + 16, PAL.crimsonHot, 10, 1);
  } else if (armPose === 'climb1' || armPose === 'climb2') {
    const up = armPose === 'climb1';
    px(ctx, cx - 5, topY + (up ? 10 : 16), PAL.furMid, 3, 5);
    px(ctx, cx + 4, topY + (up ? 16 : 10), PAL.furMid, 3, 5);
  } else if (armPose === 'special') {
    px(ctx, cx + 4, topY + 14, PAL.coatLight, 5, 3);
    px(ctx, cx + 9, topY + 13, PAL.voidGlow, 5, 5);
    px(ctx, cx + 13, topY + 11, PAL.voidBright, 3, 8);
  } else if (armPose === 'hurt') {
    px(ctx, cx - 6, topY + 14, PAL.crimsonBright, 3, 5);
    px(ctx, cx + 4, topY + 17, PAL.coatLight, 3, 5);
  }

  return addOutline(raw);
}

function drawPirateEnemy(
  pose:
    | 'idle1'
    | 'idle2'
    | 'idle3'
    | 'idle4'
    | 'walk1'
    | 'walk2'
    | 'walk3'
    | 'walk4'
    | 'windup1'
    | 'windup2'
    | 'attack1'
    | 'attack2'
    | 'attack3'
): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(44, 44);
  const bob =
    pose === 'idle2' || pose === 'idle3' || pose === 'walk2' || pose === 'walk4' ? -1 : 0;
  const lean =
    pose === 'attack1' || pose === 'attack2'
      ? 3
      : pose === 'attack3'
      ? 2
      : pose === 'windup1'
      ? -1
      : pose === 'windup2'
      ? -3
      : 0;
  const cx = 18 + lean;
  const scarfFlap = pose === 'idle2' || pose === 'walk2' || pose === 'attack2' ? -1 : pose === 'idle4' ? 1 : 0;

  // Tattered crimson pirate coat tail
  px(ctx, cx - 7, 22 + bob, PAL.crimsonDark, 5, 10);
  px(ctx, cx - 8 - (scarfFlap < 0 ? 1 : 0), 28 + bob, PAL.crimson, 3, 6);

  // Torn Tricorn / Bandana & Trailing Sash
  px(ctx, cx - 6, 5 + bob, PAL.hatDark, 14, 3);
  px(ctx, cx - 4, 2 + bob, PAL.hatMid, 10, 4);
  px(ctx, cx - 2, 2 + bob, PAL.hatLight, 6, 1);
  px(ctx, cx + 3, 4 + bob, PAL.gold, 2, 1);
  px(ctx, cx - 4, 7 + bob, PAL.crimson, 11, 3);
  px(ctx, cx - 3, 7 + bob, PAL.crimsonBright, 7, 1);
  px(ctx, cx - 10, 8 + bob + scarfFlap, PAL.crimsonBright, 6, 2);
  px(ctx, cx - 12, 9 + bob + scarfFlap, PAL.crimson, 3, 2);

  // High-Contrast Spectral Skull Face (clear brow, eye socket, nose & grinning teeth)
  px(ctx, cx - 3, 10 + bob, PAL.boneShadow, 10, 8);
  px(ctx, cx - 2, 10 + bob, PAL.boneLight, 8, 5);
  px(ctx, cx - 1, 10 + bob, PAL.ivory, 6, 2); // brow ridge highlight
  // Deep dark eye socket + bright glowing eye + white pupil glint
  px(ctx, cx + 1, 12 + bob, PAL.ink, 5, 3);
  const pirateEye =
    pose === 'windup2' || pose === 'attack1' || pose === 'attack2'
      ? PAL.eyeRed
      : pose === 'idle4'
      ? PAL.tealGhost
      : PAL.tealBright;
  px(ctx, cx + 2, 12 + bob, pirateEye, 3, 2);
  px(ctx, cx + 3, 12 + bob, PAL.white, 1, 1);
  // Nasal notch
  px(ctx, cx + 6, 14 + bob, PAL.ink, 1, 2);
  // Distinct jaw + teeth
  px(ctx, cx - 1, 16 + bob, PAL.ink, 7, 2);
  px(ctx, cx, 16 + bob, PAL.ivory, 1, 2);
  px(ctx, cx + 2, 16 + bob, PAL.ivory, 1, 2);
  px(ctx, cx + 4, 16 + bob, PAL.ivory, 1, 2);

  // Naval Doublet + Ribbed Sash + Gold Buckle
  px(ctx, cx - 4, 18 + bob, PAL.coatMid, 12, 12);
  px(ctx, cx - 3, 19 + bob, PAL.coatLight, 5, 9);
  px(ctx, cx + 3, 19 + bob, PAL.gold, 2, 1);
  px(ctx, cx + 3, 22 + bob, PAL.gold, 2, 1);
  px(ctx, cx - 4, 26 + bob, PAL.crimson, 12, 3);
  px(ctx, cx + 1, 26 + bob, PAL.goldBright, 3, 3);

  // Articulated Boots
  const strideMap: Record<string, [number, number]> = {
    idle1: [-3, 3],
    idle2: [-3, 3],
    idle3: [-3, 3],
    idle4: [-3, 3],
    walk1: [-5, 4],
    walk2: [-2, 1],
    walk3: [4, -5],
    walk4: [1, -2],
    windup1: [-4, 2],
    windup2: [-5, 2],
    attack1: [-4, 5],
    attack2: [-3, 6],
    attack3: [-2, 4],
  };
  const [lx, rx] = strideMap[pose];
  px(ctx, cx + lx, 30, PAL.coatShadow, 4, 9);
  px(ctx, cx + rx, 30, PAL.coatMid, 4, 9);
  px(ctx, cx + lx, 37, PAL.ink, 5, 3);
  px(ctx, cx + rx, 37, PAL.ink, 5, 3);

  // Cursed Cutlass & Arm
  if (pose === 'windup1') {
    px(ctx, cx - 4, 13, PAL.crimson, 4, 7);
    px(ctx, cx - 6, 4, PAL.silver, 3, 10);
  } else if (pose === 'windup2') {
    px(ctx, cx - 5, 11, PAL.crimsonBright, 4, 8);
    px(ctx, cx - 7, 2, PAL.silverBright, 3, 11);
    px(ctx, cx - 9, 1, PAL.crimsonHot, 7, 2);
  } else if (pose === 'attack1') {
    px(ctx, cx + 5, 15, PAL.coatLight, 5, 3);
    px(ctx, cx + 10, 10, PAL.silverBright, 10, 3);
    px(ctx, cx + 14, 7, PAL.crimsonBright, 6, 9);
  } else if (pose === 'attack2') {
    px(ctx, cx + 6, 19, PAL.coatLight, 6, 3);
    px(ctx, cx + 12, 18, PAL.silverBright, 12, 2);
    px(ctx, cx + 15, 12, PAL.crimsonBright, 8, 13);
    px(ctx, cx + 18, 14, PAL.silverBright, 4, 9);
  } else if (pose === 'attack3') {
    px(ctx, cx + 5, 22, PAL.coatLight, 5, 3);
    px(ctx, cx + 9, 24, PAL.silver, 10, 2);
    px(ctx, cx + 13, 25, PAL.crimsonDark, 7, 4);
  } else {
    const sway = pose === 'idle3' || pose === 'idle4' ? -1 : 0;
    px(ctx, cx + 6, 20 + bob, PAL.coatLight, 4, 6);
    px(ctx, cx + 8, 22 + bob + sway, PAL.goldBright, 2, 3);
    px(ctx, cx + 10, 22 + bob + sway, PAL.silver, 9, 2);
    px(ctx, cx + 13, 21 + bob + sway, PAL.silverBright, 6, 1);
  }
  return addOutline(raw);
}

function drawHollowCreature(frame: number, lungePhase: 0 | 1 | 2): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(38, 34);
  const sq = lungePhase === 1 ? 2 : lungePhase === 2 ? -1 : frame % 2 === 0 ? 0 : 1;
  const pulse = frame === 1 || frame === 3 || lungePhase > 0;
  // Shadowy void quadruped + tendrils
  px(ctx, 4, 15 + sq, PAL.darkPurple, 6, 7);
  px(ctx, 7, 11 + sq, PAL.void, 21, 14 - sq);
  px(ctx, 9, 9 + sq, PAL.darkPurple, 17, 12);
  px(ctx, 11, 11 + sq, PAL.royalPurple, 11, 7);
  // Glowing Violet Core
  px(ctx, 14, 13 + sq, pulse ? PAL.voidBright : PAL.voidGlow, 5, 4);
  px(ctx, 15, 14 + sq, PAL.white, 2, 2);
  // Dorsal Spines
  px(ctx, 10, 6 + sq, PAL.royalPurple, 3, 4);
  px(ctx, 15, 4 + sq, PAL.voidGlow, 3, 5);
  px(ctx, 16, 4 + sq, PAL.voidBright, 1, 3);
  px(ctx, 20, 6 + sq, PAL.royalPurple, 3, 4);
  // Crisp Horned Skull Mask, Eye Cavity & Snapping Fangs
  px(ctx, 22, 9 + sq, PAL.boneShadow, 10, 10);
  px(ctx, 23, 9 + sq, PAL.boneLight, 8, 7);
  px(ctx, 24, 9 + sq, PAL.ivory, 6, 2); // brow highlight
  // Curved horns
  px(ctx, 21, 5 + sq, PAL.boneShadow, 3, 5);
  px(ctx, 20, 4 + sq, PAL.ivory, 2, 2);
  // Deep socket + sharp crimson eye
  px(ctx, 25, 11 + sq, PAL.ink, 5, 3);
  px(ctx, 26, 11 + sq, PAL.eyeRed, 3, 2);
  px(ctx, 27, 11 + sq, PAL.white, 1, 1);
  // Nasal notch & teeth
  px(ctx, 30, 14 + sq, PAL.ink, 2, 2);
  px(ctx, 25, 17 + sq, PAL.ink, 7, 2);
  px(ctx, 26, 17 + sq, PAL.ivory, 1, 2);
  px(ctx, 28, 17 + sq, PAL.ivory, 1, 2);
  px(ctx, 30, 17 + sq, PAL.ivory, 1, 2);
  if (lungePhase > 0) {
    px(ctx, 27, 18 + sq, PAL.ink, lungePhase === 2 ? 7 : 5, 4);
    px(ctx, 28, 18 + sq, PAL.ivory, 1, 2);
    px(ctx, 30, 18 + sq, PAL.ivory, 1, 2);
    px(ctx, 29, 20 + sq, PAL.ivory, 2, 2);
    px(ctx, 27, 16 + sq, PAL.crimsonBright, 5, 2);
  }
  // Articulated Void Claws
  const cOff = frame % 2 === 0 ? 0 : 2;
  px(ctx, 8 - cOff, 24, PAL.royalPurple, 4, 7);
  px(ctx, 22 + (lungePhase === 2 ? 4 : cOff), 24, PAL.voidGlow, 4, 7);
  return addOutline(raw);
}

function drawCursedGuardian(
  pose:
    | 'idle1'
    | 'idle2'
    | 'idle3'
    | 'idle4'
    | 'walk1'
    | 'walk2'
    | 'walk3'
    | 'walk4'
    | 'windup1'
    | 'windup2'
    | 'attack1'
    | 'attack2'
    | 'attack3'
): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(50, 52);
  const bob =
    pose === 'idle2' || pose === 'idle3' || pose === 'walk2' || pose === 'walk4' ? -1 : 0;
  const capeSway = pose === 'idle3' || pose === 'walk3' || pose === 'attack2' ? -2 : 0;
  // Tattered Crimson Back Cloak
  px(ctx, 10 + capeSway, 18 + bob, PAL.crimsonDark, 7, 22);
  px(ctx, 8 + capeSway, 30 + bob, PAL.crimson, 5, 12);
  // Sculpted Horned Iron Helm & Recessed Glowing Eyes
  px(ctx, 16, 6 + bob, PAL.stoneMid, 18, 13);
  px(ctx, 18, 4 + bob, PAL.stoneLight, 14, 3);
  px(ctx, 20, 4 + bob, PAL.stoneHi, 10, 2);
  // Prominent curved bone horns
  px(ctx, 14, 3 + bob, PAL.bone, 3, 6);
  px(ctx, 13, 1 + bob, PAL.ivory, 2, 3);
  px(ctx, 33, 3 + bob, PAL.bone, 3, 6);
  px(ctx, 35, 1 + bob, PAL.ivory, 2, 3);
  // Deep dark visor recess with distinct twin blazing eyes & iron nose bridge
  px(ctx, 19, 10 + bob, PAL.ink, 12, 5);
  const eyeGlow = pose === 'windup2' ? PAL.voidBright : PAL.eyeRed;
  px(ctx, 20, 11 + bob, eyeGlow, 4, 2);
  px(ctx, 26, 11 + bob, eyeGlow, 4, 2);
  px(ctx, 21, 11 + bob, PAL.white, 1, 1);
  px(ctx, 27, 11 + bob, PAL.white, 1, 1);
  px(ctx, 24, 10 + bob, PAL.stoneHi, 2, 5); // central helm bar
  // Jaw grille teeth slots
  px(ctx, 20, 16 + bob, PAL.stoneDark, 10, 2);
  px(ctx, 21, 16 + bob, PAL.stoneHi, 2, 2);
  px(ctx, 27, 16 + bob, PAL.stoneHi, 2, 2);

  // Heavy Pauldrons & Engraved Breastplate
  px(ctx, 11, 19 + bob, PAL.stoneDark, 28, 17);
  px(ctx, 11, 19 + bob, PAL.stoneLight, 8, 6);
  px(ctx, 12, 20 + bob, PAL.gold, 2, 2);
  px(ctx, 31, 19 + bob, PAL.stoneLight, 8, 6);
  px(ctx, 36, 20 + bob, PAL.gold, 2, 2);
  px(ctx, 21, 22 + bob, PAL.royalPurple, 8, 9);
  const coreBright = pose === 'idle3' || pose === 'windup2' || pose === 'attack2';
  px(ctx, 23, 24 + bob, coreBright ? PAL.voidBright : PAL.voidGlow, 4, 5);
  px(ctx, 24, 25 + bob, PAL.white, 2, 3);

  // Heavy Greaves
  const lo =
    pose === 'walk1' ? -3 : pose === 'walk2' ? -1 : pose === 'walk3' ? 3 : pose === 'walk4' ? 1 : 0;
  px(ctx, 15 + lo, 36, PAL.stoneDark, 7, 13);
  px(ctx, 28 - lo, 36, PAL.stoneDark, 7, 13);
  px(ctx, 16 + lo, 38, PAL.stoneMid, 5, 9);
  px(ctx, 29 - lo, 38, PAL.stoneMid, 5, 9);

  // Giant Cursed Claymore
  if (pose === 'windup1') {
    px(ctx, 32, 10, PAL.silver, 4, 20);
    px(ctx, 30, 8, PAL.crimson, 8, 3);
  } else if (pose === 'windup2') {
    px(ctx, 31, 4, PAL.silverBright, 5, 22);
    px(ctx, 29, 2, PAL.crimsonHot, 9, 4);
  } else if (pose === 'attack1') {
    px(ctx, 31, 15, PAL.silverBright, 14, 6);
    px(ctx, 35, 11, PAL.crimsonBright, 10, 12);
  } else if (pose === 'attack2') {
    px(ctx, 32, 23, PAL.silverBright, 16, 6);
    px(ctx, 37, 17, PAL.crimsonBright, 11, 16);
    px(ctx, 41, 19, PAL.voidBright, 5, 10);
  } else if (pose === 'attack3') {
    px(ctx, 33, 30, PAL.silver, 13, 5);
    px(ctx, 36, 33, PAL.crimsonDark, 9, 4);
  } else {
    px(ctx, 34, 20 + bob, PAL.silver, 4, 22);
    px(ctx, 35, 21 + bob, PAL.silverBright, 1, 19);
    px(ctx, 32, 19 + bob, PAL.goldBright, 8, 3);
  }
  return addOutline(raw);
}

function drawFlyingShadow(mode: 'fly' | 'windup' | 'attack', frame: number): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(38, 32);
  if (mode === 'windup') {
    const pulse = frame % 2 === 1;
    // Tucked wings charging crimson/purple energy
    px(ctx, 14, 19, PAL.darkPurple, 10, 7);
    px(ctx, 11, 8, PAL.void, 16, 13);
    px(ctx, 13, 9, PAL.royalPurple, 12, 10);
    // Bone mask face + bright eyes + fangs
    px(ctx, 14, 10, PAL.bone, 10, 7);
    px(ctx, 14, 12, PAL.ink, 4, 3);
    px(ctx, 20, 12, PAL.ink, 4, 3);
    px(ctx, 15, 12, pulse ? PAL.voidBright : PAL.eyeRed, 3, 2);
    px(ctx, 20, 12, pulse ? PAL.voidBright : PAL.eyeRed, 3, 2);
    px(ctx, 16, 12, PAL.white, 1, 1);
    px(ctx, 21, 12, PAL.white, 1, 1);
    px(ctx, 16, 16, PAL.ink, 6, 2);
    px(ctx, 16, 16, PAL.ivory, 1, 2);
    px(ctx, 21, 16, PAL.ivory, 1, 2);
    px(ctx, 7, 10, PAL.darkPurple, 5, 10);
    px(ctx, 26, 10, PAL.darkPurple, 5, 10);
    return addOutline(raw);
  }
  if (mode === 'attack') {
    const streak = frame % 2 === 1 ? 2 : 0;
    // Swept-back diving talons + fierce skull face
    px(ctx, 12, 17, PAL.darkPurple, 14, 7);
    px(ctx, 12, 8, PAL.void, 14, 12);
    px(ctx, 13, 9, PAL.crimsonDark, 12, 9);
    px(ctx, 14, 10, PAL.boneLight, 10, 7);
    px(ctx, 3, 6 + streak, PAL.royalPurple, 10, 5);
    px(ctx, 25, 6 + streak, PAL.royalPurple, 10, 5);
    px(ctx, 14, 12, PAL.ink, 4, 3);
    px(ctx, 20, 12, PAL.ink, 4, 3);
    px(ctx, 15, 12, PAL.eyeRed, 3, 2);
    px(ctx, 20, 12, PAL.eyeRed, 3, 2);
    px(ctx, 16, 12, PAL.white, 1, 1);
    px(ctx, 21, 12, PAL.white, 1, 1);
    px(ctx, 16, 16, PAL.ink, 6, 2);
    px(ctx, 17, 16, PAL.ivory, 1, 2);
    px(ctx, 20, 16, PAL.ivory, 1, 2);
    px(ctx, 15, 22, PAL.crimsonBright, 2, 5);
    px(ctx, 21, 22, PAL.crimsonBright, 2, 5);
    return addOutline(raw);
  }
  const wy = frame === 0 ? 4 : frame === 1 ? 9 : frame === 2 ? 15 : 10;
  // Tattered spectral tail
  px(ctx, 14, 20, PAL.darkPurple, 10, 6);
  px(ctx, 16, 25, PAL.royalPurple, 6, 4);
  // Horned Wraith Body + Clear Phantom Skull Face
  px(ctx, 12, 9, PAL.void, 14, 12);
  px(ctx, 13, 10, PAL.purpleMid, 12, 9);
  px(ctx, 12, 5, PAL.bone, 3, 5);
  px(ctx, 23, 5, PAL.bone, 3, 5);
  px(ctx, 14, 11, PAL.bone, 10, 7);
  px(ctx, 15, 11, PAL.boneLight, 8, 2);
  // Layered Bat-Phantom Wings with bright bone-violet ridges
  px(ctx, 2, wy, PAL.royalPurple, 11, 5);
  px(ctx, 25, wy, PAL.royalPurple, 11, 5);
  px(ctx, 3, wy, PAL.voidBright, 8, 1);
  px(ctx, 27, wy, PAL.voidBright, 8, 1);
  px(ctx, 4, wy + 4, PAL.darkPurple, 8, 4);
  px(ctx, 26, wy + 4, PAL.darkPurple, 8, 4);
  px(ctx, 1, wy + 2, PAL.voidGlow, 3, 2);
  px(ctx, 34, wy + 2, PAL.voidGlow, 3, 2);
  // Deep sockets + glowing twin crimson eyes + snarling fangs
  px(ctx, 14, 12, PAL.ink, 4, 3);
  px(ctx, 20, 12, PAL.ink, 4, 3);
  px(ctx, 15, 12, PAL.eyeRed, 3, 2);
  px(ctx, 20, 12, PAL.eyeRed, 3, 2);
  px(ctx, 16, 12, PAL.white, 1, 1);
  px(ctx, 21, 12, PAL.white, 1, 1);
  px(ctx, 16, 16, PAL.ink, 6, 2);
  px(ctx, 17, 16, PAL.ivory, 1, 2);
  px(ctx, 20, 16, PAL.ivory, 1, 2);
  return addOutline(raw);
}

// 38x38 New Enemy: Abyssal Marksman (Plumed Sea-Hunter with crimson targeting monocle & long cursed rifle)
function drawAbyssalMarksman(
  pose: 'idle1' | 'idle2' | 'walk1' | 'walk2' | 'windup1' | 'windup2' | 'attack1' | 'attack2'
): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(38, 38);
  const bob = pose === 'idle2' || pose === 'walk2' ? -1 : 0;
  const lo = pose === 'walk1' ? -2 : pose === 'walk2' ? 2 : 0;

  // Plumed Tall Hunter Hat
  px(ctx, 10, 6 + bob, PAL.hatDark, 18, 3);
  px(ctx, 13, 2 + bob, PAL.hatMid, 12, 5);
  px(ctx, 10, 3 + bob, PAL.crimsonBright, 5, 2); // crimson feather
  px(ctx, 15, 5 + bob, PAL.goldBright, 6, 1);

  // Hooded Skull + Glowing Targeting Scope Eye
  px(ctx, 14, 9 + bob, PAL.bone, 10, 8);
  px(ctx, 16, 12 + bob, PAL.ink, 3, 2);
  px(ctx, 20, 12 + bob, PAL.gold, 4, 3);
  px(ctx, 21, 12 + bob, pose.startsWith('windup') || pose.startsWith('attack') ? PAL.crimsonHot : PAL.eyeRed, 2, 2);
  px(ctx, 13, 16 + bob, PAL.scarfDark, 12, 3); // high collar

  // Coat & Stride
  px(ctx, 12, 18 + bob, PAL.coatShadow, 13, 11);
  px(ctx, 14, 19 + bob, PAL.tealDark, 9, 8);
  px(ctx, 16, 25 + bob, PAL.gold, 6, 2);
  px(ctx, 14 + lo, 29, PAL.coatShadow, 4, 8);
  px(ctx, 20 - lo, 29, PAL.coatShadow, 4, 8);

  // Long Brass-Trimmed Cursed Musket
  if (pose === 'windup1' || pose === 'windup2') {
    px(ctx, 14, 18, PAL.woodMid, 10, 3);
    px(ctx, 22, 18, PAL.silverBright, 14, 2);
    px(ctx, 34, 17, pose === 'windup2' ? PAL.crimsonHot : PAL.goldBright, 3, 4);
  } else if (pose === 'attack1' || pose === 'attack2') {
    px(ctx, 12, 17, PAL.woodMid, 10, 3);
    px(ctx, 20, 17, PAL.silverBright, 13, 2);
    px(ctx, 32, 14, PAL.crimsonHot, 5, 8);
    px(ctx, 34, 16, PAL.white, 3, 4);
  } else {
    px(ctx, 14, 21 + bob, PAL.woodMid, 9, 3);
    px(ctx, 22, 20 + bob, PAL.silver, 12, 2);
    px(ctx, 24, 20 + bob, PAL.gold, 3, 2);
  }
  return addOutline(raw);
}

// 38x38 New Enemy: Plague Berserker (Agile crimson cultist with jagged hood & twin serrated daggers)
function drawPlagueBerserker(
  pose: 'idle1' | 'idle2' | 'walk1' | 'walk2' | 'windup1' | 'windup2' | 'attack1' | 'attack2'
): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(38, 38);
  const crouch = pose.startsWith('windup') || pose.startsWith('attack') ? 2 : pose === 'idle2' ? 1 : 0;
  const lo = pose === 'walk1' ? -3 : pose === 'walk2' ? 3 : 0;

  // Jagged Crimson Cultist Hood
  px(ctx, 13, 6 + crouch, PAL.crimsonDark, 12, 10);
  px(ctx, 15, 4 + crouch, PAL.crimson, 8, 4);
  px(ctx, 11, 10 + crouch, PAL.scarfDark, 4, 5); // flowing hood tail
  px(ctx, 15, 10 + crouch, PAL.ink, 8, 5);
  px(ctx, 17, 11 + crouch, PAL.crimsonHot, 2, 2);
  px(ctx, 21, 11 + crouch, PAL.crimsonHot, 2, 2);

  // Agile Bandaged Torso + Tattered Scarf
  px(ctx, 13, 16 + crouch, PAL.void, 11, 11);
  px(ctx, 15, 17 + crouch, PAL.crimson, 7, 8);
  px(ctx, 10, 17 + crouch, PAL.scarfLight, 5, 3);
  px(ctx, 14 + lo, 27, PAL.coatShadow, 4, 9);
  px(ctx, 20 - lo, 27, PAL.coatShadow, 4, 9);

  // Twin Serrated Blood-Daggers
  if (pose === 'windup1' || pose === 'windup2') {
    px(ctx, 7, 15 + crouch, PAL.crimsonHot, 7, 3);
    px(ctx, 23, 14 + crouch, PAL.crimsonHot, 7, 3);
  } else if (pose === 'attack1' || pose === 'attack2') {
    px(ctx, 20, 14, PAL.silverBright, 15, 3);
    px(ctx, 22, 20, PAL.crimsonHot, 15, 3);
    px(ctx, 32, 12, PAL.white, 4, 12);
  } else {
    px(ctx, 9, 21 + crouch, PAL.silver, 5, 2);
    px(ctx, 23, 21 + crouch, PAL.silverBright, 7, 2);
    px(ctx, 28, 20 + crouch, PAL.crimsonHot, 3, 2);
  }
  return addOutline(raw);
}

// 46x46 New Enemy: Iron Juggernaut (Heavy tower-shield brute that blocks light frontal strikes)
function drawIronJuggernaut(
  pose: 'idle1' | 'idle2' | 'walk1' | 'walk2' | 'windup1' | 'windup2' | 'attack1' | 'attack2'
): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(46, 46);
  const bob = pose === 'walk2' || pose === 'idle2' ? -1 : pose === 'windup2' ? -2 : 0;
  const lo = pose === 'walk1' ? -2 : pose === 'walk2' ? 2 : 0;

  // Horned Iron Bastion Helm
  px(ctx, 14, 3 + bob, PAL.silverDark, 3, 6);
  px(ctx, 26, 3 + bob, PAL.silverDark, 3, 6);
  px(ctx, 16, 7 + bob, PAL.stoneDark, 12, 10);
  px(ctx, 17, 11 + bob, PAL.ink, 10, 3);
  px(ctx, 19, 12 + bob, pose.startsWith('windup') ? PAL.crimsonHot : PAL.goldBright, 6, 2);

  // Heavy Plate Cuirass + Legs
  px(ctx, 12, 17 + bob, PAL.stoneShadow, 18, 15);
  px(ctx, 14, 18 + bob, PAL.stoneMid, 14, 12);
  px(ctx, 14 + lo, 32, PAL.stoneShadow, 6, 12);
  px(ctx, 22 - lo, 32, PAL.stoneShadow, 6, 12);

  // Rear Heavy Mace
  if (pose === 'windup1' || pose === 'windup2') {
    px(ctx, 9, 4, PAL.silverBright, 4, 18);
    px(ctx, 6, 2, PAL.crimsonHot, 9, 6);
  } else if (pose === 'attack1' || pose === 'attack2') {
    px(ctx, 24, 19, PAL.silverBright, 18, 5);
    px(ctx, 36, 15, PAL.crimsonHot, 8, 12);
  } else {
    px(ctx, 8, 18 + bob, PAL.silver, 3, 14);
    px(ctx, 6, 28 + bob, PAL.stoneLight, 7, 6);
  }

  // Towering Spiked Front Tower-Shield (facing right)
  const shX = pose.startsWith('attack') ? 21 : 25;
  px(ctx, shX, 11 + bob, PAL.stoneLight, 8, 25);
  px(ctx, shX + 1, 13 + bob, PAL.silverBright, 2, 21);
  px(ctx, shX + 3, 17 + bob, PAL.crimson, 4, 11);
  px(ctx, shX + 4, 21 + bob, PAL.goldBright, 2, 3);
  px(ctx, shX + 7, 15 + bob, PAL.silverBright, 2, 2);
  px(ctx, shX + 7, 29 + bob, PAL.silverBright, 2, 2);
  return addOutline(raw);
}

// 38x38 New Enemy: Void Acolyte (Floating horned obsidian priest casting twin void bolts)
function drawVoidAcolyte(state: 'fly' | 'windup' | 'attack', frame: number): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(38, 38);
  const hover = frame % 2 === 0 ? 0 : -2;

  // Floating Horned Crown & Bone Mask
  px(ctx, 12, 2 + hover, PAL.voidGlow, 3, 6);
  px(ctx, 23, 2 + hover, PAL.voidGlow, 3, 6);
  px(ctx, 14, 6 + hover, PAL.darkPurple, 10, 9);
  px(ctx, 15, 8 + hover, PAL.boneLight, 8, 6);
  px(ctx, 16, 10 + hover, PAL.ink, 2, 2);
  px(ctx, 20, 10 + hover, PAL.ink, 2, 2);
  px(ctx, 18, 9 + hover, state === 'windup' ? PAL.crimsonHot : PAL.voidBright, 2, 2);

  // Flowing Tattered Void Robes
  px(ctx, 12, 15 + hover, PAL.void, 14, 14);
  px(ctx, 14, 16 + hover, PAL.royalPurple, 10, 11);
  px(ctx, 17, 18 + hover, PAL.gold, 4, 6);
  px(ctx, 13, 29 + hover, PAL.royalPurple, 3, 5 + (frame % 2));
  px(ctx, 18, 29 + hover, PAL.voidGlow, 3, 6 - (frame % 2));
  px(ctx, 22, 29 + hover, PAL.royalPurple, 3, 5 + (frame % 2));

  // Orbiting Spell Sigil Orb
  const orbColor = state === 'attack' ? PAL.crimsonHot : state === 'windup' ? PAL.white : PAL.voidGlow;
  px(ctx, 27, 14 + hover, PAL.royalPurple, 7, 7);
  px(ctx, 29, 16 + hover, orbColor, 3, 3);
  return addOutline(raw);
}

type BossPose =
  | 'idle1'
  | 'idle2'
  | 'idle3'
  | 'idle4'
  | 'walk1'
  | 'walk2'
  | 'walk3'
  | 'walk4'
  | 'windup1'
  | 'windup2'
  | 'attack1'
  | 'attack2'
  | 'defeat';

function buildBossFrames(
  drawFn: (pose: BossPose) => HTMLCanvasElement
): {
  idle: HTMLCanvasElement[];
  walk: HTMLCanvasElement[];
  windup: HTMLCanvasElement[];
  attack: HTMLCanvasElement[];
  defeat: HTMLCanvasElement[];
} {
  return {
    idle: [drawFn('idle1'), drawFn('idle2'), drawFn('idle3'), drawFn('idle4')],
    walk: [drawFn('walk1'), drawFn('walk2'), drawFn('walk3'), drawFn('walk4')],
    windup: [drawFn('windup1'), drawFn('windup2')],
    attack: [drawFn('attack1'), drawFn('attack2')],
    defeat: [drawFn('defeat')],
  };
}

// Grand 120x120 Boss Sprite: The Drowned Captain (Towering Skeletal Sovereign of the Ghost Fleet)
function drawBossDrownedCaptain(pose: BossPose): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(120, 120);
  if (pose === 'defeat') {
    px(ctx, 24, 92, PAL.darkPurple, 72, 18);
    px(ctx, 36, 84, PAL.tealDark, 48, 10);
    px(ctx, 46, 95, PAL.goldBright, 24, 5);
    px(ctx, 48, 78, PAL.bone, 20, 10);
    return addOutline(raw);
  }
  const bob =
    pose === 'windup2'
      ? -5
      : pose === 'windup1' || pose === 'idle2' || pose === 'idle3' || pose === 'walk2' || pose === 'walk4'
      ? -2
      : 0;
  const capeWave = pose === 'walk1' || pose === 'idle2' ? -3 : pose === 'attack1' || pose === 'attack2' ? 4 : 0;

  // Sweeping Tattered Ghost-Admiral Cape + Crimson Lining
  px(ctx, 14 + capeWave, 38 + bob, PAL.void, 34, 58);
  px(ctx, 18 + capeWave, 42 + bob, PAL.crimsonDark, 24, 50);
  px(ctx, 12 + capeWave, 82 + bob, PAL.crimson, 12, 16);
  px(ctx, 28 + capeWave, 88 + bob, PAL.tealDark, 14, 12);

  // Towering Gold-Crowned Barnacle Tricorn & Spectral Plumes
  px(ctx, 24, 14 + bob, PAL.hatDark, 68, 9);
  px(ctx, 31, 6 + bob, PAL.hatMid, 54, 10);
  px(ctx, 42, 1 + bob, PAL.royalPurple, 32, 6);
  px(ctx, 22, 4 + bob, PAL.tealBright, 16, 5);
  px(ctx, 51, 7 + bob, PAL.goldBright, 14, 7);
  px(ctx, 55, 9 + bob, PAL.crimsonHot, 6, 3);
  px(ctx, 30, 12 + bob, PAL.gold, 56, 2);

  // Imposing Skeletal Sovereign Visage
  px(ctx, 41, 22 + bob, PAL.bone, 34, 21);
  px(ctx, 43, 23 + bob, PAL.boneLight, 30, 5);
  px(ctx, 45, 29 + bob, PAL.ink, 10, 7);
  px(ctx, 61, 29 + bob, PAL.ink, 10, 7);
  const eyeColor = pose === 'windup2' || pose === 'attack2' ? PAL.eyeRed : PAL.tealBright;
  px(ctx, 47, 30 + bob, eyeColor, 7, 5);
  px(ctx, 62, 30 + bob, eyeColor, 7, 5);
  px(ctx, 49, 31 + bob, PAL.white, 2, 2);
  px(ctx, 64, 31 + bob, PAL.white, 2, 2);
  px(ctx, 47, 38 + bob, PAL.ink, 22, 5);
  for (let tx = 48; tx <= 66; tx += 4) {
    px(ctx, tx, 38 + bob, PAL.ivory, 2, 5);
  }
  px(ctx, 40, 42 + bob, PAL.tealDark, 36, 7);
  px(ctx, 44, 44 + bob, PAL.tealGhost, 28, 4);

  // Armored Greatcoat + Blazing Ribcage Furnace + Spiked Gold Epaulettes
  px(ctx, 30, 46 + bob, PAL.coatShadow, 58, 38);
  px(ctx, 35, 48 + bob, PAL.coatMid, 48, 32);
  px(ctx, 48, 52 + bob, PAL.ink, 20, 17);
  px(ctx, 50, 54 + bob, pose === 'idle3' || pose === 'attack2' ? PAL.eyeRed : PAL.tealBright, 16, 13);
  px(ctx, 49, 55 + bob, PAL.ivory, 18, 2);
  px(ctx, 49, 60 + bob, PAL.ivory, 18, 2);
  px(ctx, 49, 65 + bob, PAL.ivory, 18, 2);

  px(ctx, 20, 44 + bob, PAL.crimson, 14, 28);
  px(ctx, 84, 44 + bob, PAL.crimson, 14, 28);
  px(ctx, 21, 43 + bob, PAL.goldBright, 12, 5);
  px(ctx, 85, 43 + bob, PAL.goldBright, 12, 5);
  px(ctx, 24, 38 + bob, PAL.silverBright, 3, 6);
  px(ctx, 90, 38 + bob, PAL.silverBright, 3, 6);
  px(ctx, 44, 72 + bob, PAL.gold, 28, 5);

  const lo = pose === 'walk1' ? -5 : pose === 'walk2' ? -2 : pose === 'walk3' ? 5 : pose === 'walk4' ? 2 : 0;
  px(ctx, 38 + lo, 84, PAL.coatShadow, 14, 30);
  px(ctx, 66 - lo, 84, PAL.coatShadow, 14, 30);
  px(ctx, 37 + lo, 108, PAL.goldDark, 16, 6);
  px(ctx, 65 - lo, 108, PAL.goldDark, 16, 6);

  // Colossal Spectral Anchor-Halberd
  if (pose === 'windup1' || pose === 'windup2') {
    px(ctx, 84, 6, PAL.silverBright, 7, 56);
    px(ctx, 72, 2, PAL.crimsonHot, 28, 9);
    px(ctx, 85, 0, PAL.tealBright, 6, 8);
  } else if (pose === 'attack1' || pose === 'attack2') {
    px(ctx, 70, 48, PAL.silverBright, 44, 10);
    px(ctx, 92, 32, PAL.tealBright, 22, 40);
    px(ctx, 74, 44, PAL.crimsonHot, 36, 5);
  } else {
    px(ctx, 86, 30 + bob, PAL.silver, 6, 62);
    px(ctx, 76, 84 + bob, PAL.silverBright, 26, 8);
    px(ctx, 87, 25 + bob, PAL.tealBright, 4, 8);
  }
  return addOutline(raw);
}

// 120x120 Towering Abyssal Shore Warden (Barnacled Sea-Titan with Abyssal Crown & Great Trident)
function drawShoreWardenBoss(pose: BossPose): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(120, 120);
  if (pose === 'defeat') {
    px(ctx, 24, 92, PAL.stoneShadow, 72, 18);
    px(ctx, 34, 84, PAL.royalPurple, 48, 10);
    px(ctx, 44, 94, PAL.tealBright, 28, 5);
    return addOutline(raw);
  }
  const bob =
    pose === 'windup2'
      ? -5
      : pose === 'windup1' || pose === 'idle2' || pose === 'idle3' || pose === 'walk2' || pose === 'walk4'
      ? -2
      : 0;

  // Sweeping Sea-Wraith Cloak Silhouette
  px(ctx, 20, 44 + bob, PAL.darkPurple, 78, 52);
  px(ctx, 24, 48 + bob, PAL.royalPurple, 68, 42);

  // Towering Horned Coral-Basalt Crowned Helm
  px(ctx, 30, 4 + bob, PAL.crimsonDark, 8, 19);
  px(ctx, 80, 4 + bob, PAL.crimsonDark, 8, 19);
  px(ctx, 31, 1 + bob, PAL.crimsonHot, 6, 7);
  px(ctx, 81, 1 + bob, PAL.crimsonHot, 6, 7);
  px(ctx, 41, 14 + bob, PAL.stoneDark, 36, 24);
  px(ctx, 44, 15 + bob, PAL.stoneLight, 30, 6);
  px(ctx, 54, 10 + bob, PAL.voidGlow, 10, 7);

  // Glowing Visor & Jagged Reef-Iron Jaw
  px(ctx, 44, 24 + bob, PAL.ink, 30, 8);
  const eyeColor = pose === 'windup2' || pose === 'attack2' ? PAL.eyeRed : PAL.voidBright;
  px(ctx, 46, 26 + bob, eyeColor, 9, 4);
  px(ctx, 63, 26 + bob, eyeColor, 9, 4);
  px(ctx, 50, 26 + bob, PAL.white, 2, 2);
  px(ctx, 67, 26 + bob, PAL.white, 2, 2);
  px(ctx, 46, 33 + bob, PAL.ink, 26, 6);
  for (let tx = 47; tx <= 68; tx += 5) {
    px(ctx, tx, 33 + bob, PAL.boneLight, 3, 5);
  }

  // Massive Coral-Encrusted Spiked Pauldrons
  px(ctx, 14, 38 + bob, PAL.stoneShadow, 22, 22);
  px(ctx, 82, 38 + bob, PAL.stoneShadow, 22, 22);
  px(ctx, 16, 40 + bob, PAL.stoneLight, 18, 6);
  px(ctx, 84, 40 + bob, PAL.stoneLight, 18, 6);
  px(ctx, 18, 30 + bob, PAL.tealGhost, 5, 10);
  px(ctx, 95, 30 + bob, PAL.tealGhost, 5, 10);
  px(ctx, 25, 34 + bob, PAL.crimsonHot, 4, 6);
  px(ctx, 89, 34 + bob, PAL.crimsonHot, 4, 6);

  // Heavy Runed Breastplate + Abyssal Heart Furnace
  px(ctx, 34, 42 + bob, PAL.stoneDark, 50, 44);
  px(ctx, 39, 45 + bob, PAL.stoneMid, 40, 34);
  px(ctx, 50, 50 + bob, PAL.ink, 18, 18);
  px(ctx, 52, 52 + bob, pose === 'windup2' ? PAL.crimsonHot : PAL.voidGlow, 14, 14);
  px(ctx, 56, 56 + bob, PAL.tealBright, 6, 6);
  px(ctx, 41, 74 + bob, PAL.royalPurple, 36, 7);
  px(ctx, 53, 73 + bob, PAL.goldBright, 12, 7);

  const lo = pose === 'walk1' ? -5 : pose === 'walk2' ? -2 : pose === 'walk3' ? 5 : pose === 'walk4' ? 2 : 0;
  px(ctx, 37 + lo, 86, PAL.stoneShadow, 15, 29);
  px(ctx, 66 - lo, 86, PAL.stoneShadow, 15, 29);
  px(ctx, 38 + lo, 94, PAL.stoneLight, 13, 6);
  px(ctx, 67 - lo, 94, PAL.stoneLight, 13, 6);

  // Colossal Abyssal Trident
  if (pose === 'windup1' || pose === 'windup2') {
    px(ctx, 86, 6, PAL.silverBright, 6, 58);
    px(ctx, 76, 1, PAL.crimsonBright, 26, 9);
    px(ctx, 87, 0, PAL.voidBright, 4, 12);
  } else if (pose === 'attack1' || pose === 'attack2') {
    px(ctx, 68, 52, PAL.silverBright, 46, 9);
    px(ctx, 98, 36, PAL.crimsonHot, 20, 38);
    px(ctx, 78, 48, PAL.tealBright, 24, 6);
  } else {
    px(ctx, 89, 24 + bob, PAL.silver, 5, 74);
    px(ctx, 80, 17 + bob, PAL.voidGlow, 22, 8);
    px(ctx, 81, 8 + bob, PAL.tealBright, 4, 10);
    px(ctx, 89, 4 + bob, PAL.white, 4, 14);
    px(ctx, 97, 8 + bob, PAL.tealBright, 4, 10);
  }
  return addOutline(raw);
}

// 120x120 Chapter II Boss: The Clocktower Warden (Ornate Brass Chronos Sovereign with Halo Gear & Great Scythe)
function drawClockWardenBoss(pose: BossPose): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(120, 120);
  if (pose === 'defeat') {
    px(ctx, 24, 92, PAL.stoneDark, 72, 18);
    px(ctx, 38, 82, PAL.goldDark, 44, 11);
    px(ctx, 48, 93, PAL.goldBright, 24, 6);
    return addOutline(raw);
  }
  const bob = pose === 'windup2' ? -5 : pose === 'idle2' || pose === 'walk2' || pose === 'walk4' ? -2 : 0;
  const spin = pose === 'idle2' || pose === 'idle4' || pose === 'walk2' ? 2 : 0;

  // Giant Toothed Brass Chrono-Halo Behind Head
  px(ctx, 32, 3 + bob, PAL.goldDark, 54, 38);
  px(ctx, 37, 7 + bob, PAL.gold, 44, 30);
  px(ctx, 43, 12 + bob, PAL.ink, 32, 20);
  px(ctx, 56 + spin, 0 + bob, PAL.goldBright, 7, 6);
  px(ctx, 26, 18 + bob + spin, PAL.goldBright, 6, 8);
  px(ctx, 86, 18 + bob - spin, PAL.goldBright, 6, 8);
  px(ctx, 35, 4 + bob, PAL.goldBright, 5, 5);
  px(ctx, 78, 4 + bob, PAL.goldBright, 5, 5);

  // Ornate Roman Clockface Visor Helmet
  px(ctx, 43, 15 + bob, PAL.stoneMid, 32, 25);
  px(ctx, 46, 20 + bob, PAL.ivory, 26, 16);
  px(ctx, 58, 22 + bob, PAL.ink, 2, 8);
  px(ctx, 58, 28 + bob, PAL.crimsonBright, 9, 3);
  px(ctx, 49, 24 + bob, pose === 'windup2' ? PAL.eyeRed : PAL.goldBright, 5, 4);
  px(ctx, 64, 24 + bob, pose === 'windup2' ? PAL.eyeRed : PAL.goldBright, 5, 4);

  // Steam-Vented Cathedral Pauldrons & Royal Cloak
  px(ctx, 24, 42 + bob, PAL.crimsonDark, 70, 50);
  px(ctx, 18, 39 + bob, PAL.stoneLight, 18, 22);
  px(ctx, 82, 39 + bob, PAL.stoneLight, 18, 22);
  px(ctx, 20, 31 + bob, PAL.goldDark, 6, 9);
  px(ctx, 92, 31 + bob, PAL.goldDark, 6, 9);
  px(ctx, 20, 40 + bob, PAL.goldBright, 14, 5);
  px(ctx, 84, 40 + bob, PAL.goldBright, 14, 5);

  // Brass Furnace Chestplate
  px(ctx, 34, 42 + bob, PAL.stoneDark, 50, 44);
  px(ctx, 39, 46 + bob, PAL.stoneMid, 40, 34);
  px(ctx, 49, 51 + bob, PAL.ink, 20, 19);
  px(ctx, 51, 53 + bob, pose === 'attack2' ? PAL.crimsonHot : PAL.goldBright, 16, 15);
  px(ctx, 55, 57 + bob, PAL.white, 8, 7);
  px(ctx, 42, 74 + bob, PAL.goldDark, 34, 7);

  const lo = pose === 'walk1' ? -5 : pose === 'walk2' ? -2 : pose === 'walk3' ? 5 : pose === 'walk4' ? 2 : 0;
  px(ctx, 38 + lo, 86, PAL.stoneShadow, 15, 29);
  px(ctx, 65 - lo, 86, PAL.stoneShadow, 15, 29);
  px(ctx, 39 + lo, 94, PAL.gold, 13, 5);
  px(ctx, 66 - lo, 94, PAL.gold, 13, 5);

  // Great Crescent Clock-Scythe
  if (pose === 'windup1' || pose === 'windup2') {
    px(ctx, 86, 8, PAL.goldBright, 6, 56);
    px(ctx, 70, 2, PAL.silverBright, 34, 15);
    px(ctx, 76, 6, PAL.goldBright, 22, 6);
  } else if (pose === 'attack1' || pose === 'attack2') {
    px(ctx, 70, 46, PAL.goldBright, 46, 9);
    px(ctx, 96, 28, PAL.silverBright, 20, 40);
    px(ctx, 102, 34, PAL.goldBright, 9, 26);
  } else {
    px(ctx, 89, 24 + bob, PAL.gold, 6, 70);
    px(ctx, 78, 80 + bob, PAL.silverBright, 26, 18);
    px(ctx, 82, 84 + bob, PAL.goldBright, 18, 5);
  }
  return addOutline(raw);
}

// 120x120 Chapter III Boss: Admiral Veyr (Commanding Crimson Tyrant with Tall Gold Bicorne, Greatcoat & Blazing Sabre)
function drawAdmiralVeyrBoss(pose: BossPose): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(120, 120);
  if (pose === 'defeat') {
    px(ctx, 26, 92, PAL.crimsonDark, 68, 18);
    px(ctx, 40, 84, PAL.gold, 38, 10);
    return addOutline(raw);
  }
  const bob = pose === 'windup2' ? -4 : pose === 'idle2' || pose === 'walk2' || pose === 'walk4' ? -2 : 0;
  const cloakShift = pose === 'attack1' || pose === 'attack2' ? 5 : -3;

  // Flowing Crimson Royal Cape
  px(ctx, 16 + cloakShift, 40 + bob, PAL.crimsonDark, 36, 62);
  px(ctx, 20 + cloakShift, 44 + bob, PAL.crimson, 24, 52);
  px(ctx, 15 + cloakShift, 86 + bob, PAL.goldDark, 14, 12);

  // Tall Gold-Embroidered Crimson Admiral Bicorne + Plume
  px(ctx, 26, 12 + bob, PAL.crimsonDark, 66, 9);
  px(ctx, 35, 4 + bob, PAL.crimson, 48, 10);
  px(ctx, 54, 5 + bob, PAL.goldBright, 10, 8);
  px(ctx, 29, 10 + bob, PAL.goldBright, 60, 3);
  px(ctx, 22, 5 + bob, PAL.crimsonHot, 15, 5);

  // Scarred Visage & Piercing Crimson Gaze
  px(ctx, 44, 21 + bob, PAL.skinLight, 30, 21);
  px(ctx, 44, 21 + bob, PAL.skinShadow, 30, 4);
  px(ctx, 47, 27 + bob, PAL.ink, 9, 5);
  px(ctx, 62, 27 + bob, PAL.ink, 9, 5);
  px(ctx, 49, 28 + bob, pose === 'windup2' ? PAL.goldBright : PAL.eyeRed, 6, 3);
  px(ctx, 63, 28 + bob, pose === 'windup2' ? PAL.goldBright : PAL.eyeRed, 6, 3);
  px(ctx, 50, 35 + bob, PAL.coatShadow, 18, 6);
  px(ctx, 57, 29 + bob, PAL.crimsonBright, 3, 8);

  // Ornate High-Collar Crimson Greatcoat + Gold Epaulettes + Void-Blood Crest
  px(ctx, 30, 42 + bob, PAL.crimsonDark, 58, 44);
  px(ctx, 36, 44 + bob, PAL.crimson, 46, 36);
  px(ctx, 50, 48 + bob, PAL.goldBright, 18, 22);
  px(ctx, 54, 52 + bob, PAL.voidGlow, 10, 14);
  px(ctx, 21, 41 + bob, PAL.goldBright, 14, 8);
  px(ctx, 83, 41 + bob, PAL.goldBright, 14, 8);
  px(ctx, 23, 37 + bob, PAL.crimsonHot, 10, 4);
  px(ctx, 85, 37 + bob, PAL.crimsonHot, 10, 4);

  const lo = pose === 'walk1' ? -5 : pose === 'walk2' ? -2 : pose === 'walk3' ? 5 : pose === 'walk4' ? 2 : 0;
  px(ctx, 41 + lo, 86, PAL.coatShadow, 13, 29);
  px(ctx, 64 - lo, 86, PAL.coatShadow, 13, 29);
  px(ctx, 40 + lo, 109, PAL.gold, 15, 5);
  px(ctx, 63 - lo, 109, PAL.gold, 15, 5);

  // Off-hand Flintlock + Blazing Crimson Sabre
  if (pose === 'windup1' || pose === 'windup2') {
    px(ctx, 80, 16, PAL.silverBright, 6, 36);
    px(ctx, 81, 8, PAL.crimsonHot, 4, 12);
    px(ctx, 11, 48, PAL.gold, 18, 7);
    px(ctx, 6, 49, PAL.crimsonHot, 7, 5);
  } else if (pose === 'attack1' || pose === 'attack2') {
    px(ctx, 72, 46, PAL.crimsonHot, 44, 8);
    px(ctx, 76, 48, PAL.white, 36, 3);
  } else {
    px(ctx, 84, 38 + bob, PAL.silverBright, 5, 48);
    px(ctx, 78, 43 + bob, PAL.goldBright, 15, 5);
    px(ctx, 16, 54 + bob, PAL.goldDark, 14, 6);
  }
  return addOutline(raw);
}

// 120x120 Chapter IV/V Boss: Void Throne Warden (Floating Abyssal Sovereign with Obsidian Antlers & Runed Greatsword)
function drawVoidWardenBoss(pose: BossPose): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(120, 120);
  if (pose === 'defeat') {
    px(ctx, 26, 92, PAL.royalPurple, 68, 18);
    px(ctx, 42, 84, PAL.voidBright, 36, 8);
    return addOutline(raw);
  }
  const bob = pose === 'windup2' ? -6 : pose === 'idle2' || pose === 'idle3' ? -3 : 0;
  const runeY = pose === 'idle2' || pose === 'walk2' ? -3 : 3;

  // Orbiting Floating Void Runes
  px(ctx, 12, 28 + runeY, PAL.voidGlow, 7, 11);
  px(ctx, 100, 32 - runeY, PAL.voidGlow, 7, 11);
  px(ctx, 14, 31 + runeY, PAL.white, 3, 5);
  px(ctx, 102, 35 - runeY, PAL.white, 3, 5);

  // Swept Obsidian Crown Antlers & Spiked Halo
  px(ctx, 28, 2 + bob, PAL.royalPurple, 8, 22);
  px(ctx, 82, 2 + bob, PAL.royalPurple, 8, 22);
  px(ctx, 29, 0 + bob, PAL.voidBright, 5, 8);
  px(ctx, 84, 0 + bob, PAL.voidBright, 5, 8);
  px(ctx, 43, 14 + bob, PAL.darkPurple, 32, 25);
  px(ctx, 46, 23 + bob, PAL.ink, 26, 9);
  px(ctx, 49, 25 + bob, pose === 'windup2' ? PAL.crimsonHot : PAL.voidBright, 7, 4);
  px(ctx, 63, 25 + bob, pose === 'windup2' ? PAL.crimsonHot : PAL.voidBright, 7, 4);

  // Armored Void-Monarch Mantle & Floating Shredded Hem
  px(ctx, 24, 39 + bob, PAL.void, 70, 54);
  px(ctx, 33, 42 + bob, PAL.purpleMid, 52, 44);
  px(ctx, 50, 50 + bob, PAL.voidGlow, 18, 20);
  px(ctx, 54, 54 + bob, PAL.white, 10, 10);
  px(ctx, 26, 91 + bob, PAL.royalPurple, 13, 18);
  px(ctx, 52, 94 + bob, PAL.royalPurple, 15, 20);
  px(ctx, 79, 91 + bob, PAL.royalPurple, 13, 18);

  // Colossal Runed Void Greatsword
  if (pose === 'windup1' || pose === 'windup2') {
    px(ctx, 86, 4, PAL.voidGlow, 9, 60);
    px(ctx, 76, 1, PAL.voidBright, 28, 9);
  } else if (pose === 'attack1' || pose === 'attack2') {
    px(ctx, 68, 44, PAL.voidGlow, 48, 12);
    px(ctx, 74, 47, PAL.white, 38, 5);
  } else {
    px(ctx, 88, 22 + bob, PAL.voidGlow, 7, 74);
    px(ctx, 82, 16 + bob, PAL.voidBright, 18, 9);
  }
  return addOutline(raw);
}

// 120x120 Final Chapter V Boss: Heart of the Tide (Colossal Abyssal Leviathan Sovereign)
function drawTideHeartBoss(pose: BossPose): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(120, 120);
  if (pose === 'defeat') {
    px(ctx, 24, 88, PAL.voidGlow, 72, 22);
    px(ctx, 38, 80, PAL.goldBright, 44, 12);
    return addOutline(raw);
  }
  const bob = pose === 'windup2' ? -6 : pose === 'idle2' || pose === 'walk2' ? -3 : 0;

  // Grand Five-Horned Abyssal Leviathan Crown
  px(ctx, 22, 4 + bob, PAL.tealGhost, 8, 23);
  px(ctx, 88, 4 + bob, PAL.tealGhost, 8, 23);
  px(ctx, 38, 2 + bob, PAL.crimsonHot, 7, 16);
  px(ctx, 73, 2 + bob, PAL.crimsonHot, 7, 16);
  px(ctx, 53, 0 + bob, PAL.goldBright, 12, 18);

  // Multi-Eyed Leviathan Mask
  px(ctx, 36, 15 + bob, PAL.darkPurple, 46, 27);
  px(ctx, 41, 19 + bob, PAL.royalPurple, 36, 20);
  px(ctx, 44, 25 + bob, PAL.ink, 30, 8);
  px(ctx, 46, 26 + bob, pose === 'windup2' ? PAL.goldBright : PAL.crimsonHot, 8, 5);
  px(ctx, 64, 26 + bob, pose === 'windup2' ? PAL.goldBright : PAL.crimsonHot, 8, 5);
  px(ctx, 56, 19 + bob, PAL.tealBright, 6, 4);

  // Colossal Rib-Plated Heart Core & Writhing Tendrils
  px(ctx, 18, 40 + bob, PAL.void, 82, 50);
  px(ctx, 27, 43 + bob, PAL.royalPurple, 64, 42);
  px(ctx, 45, 50 + bob, PAL.ink, 28, 26);
  px(ctx, 48, 53 + bob, pose === 'idle3' || pose === 'attack2' ? PAL.crimsonHot : PAL.tealBright, 22, 20);
  px(ctx, 54, 58 + bob, PAL.white, 10, 10);
  px(ctx, 10, 34 + bob, PAL.crimson, 16, 24);
  px(ctx, 92, 34 + bob, PAL.crimson, 16, 24);
  px(ctx, 8, 60 + bob, PAL.tealDark, 14, 22);
  px(ctx, 96, 60 + bob, PAL.tealDark, 14, 22);

  const lo = pose === 'walk1' ? -5 : pose === 'walk3' ? 5 : 0;
  px(ctx, 32 + lo, 88, PAL.darkPurple, 18, 28);
  px(ctx, 68 - lo, 88, PAL.darkPurple, 18, 28);

  // Colossal Dual Tide-Scepter
  if (pose === 'windup1' || pose === 'windup2') {
    px(ctx, 88, 6, PAL.tealBright, 9, 64);
    px(ctx, 74, 2, PAL.crimsonHot, 32, 11);
  } else if (pose === 'attack1' || pose === 'attack2') {
    px(ctx, 70, 42, PAL.tealBright, 46, 12);
    px(ctx, 86, 28, PAL.crimsonHot, 28, 40);
  } else {
    px(ctx, 90, 22 + bob, PAL.tealGhost, 8, 74);
    px(ctx, 78, 17 + bob, PAL.crimsonHot, 28, 10);
  }
  return addOutline(raw);
}

function drawMiraNpc(frame: number): HTMLCanvasElement {
  const [raw, ctx] = makeCanvas(40, 44);
  const glow = frame % 2 === 0;
  const breeze = frame === 1 || frame === 2 ? -1 : 0;
  // Hooded Royal Purple Cloak
  px(ctx, 14, 6, PAL.royalPurple, 12, 11);
  px(ctx, 16, 7, PAL.purpleMid, 8, 9);
  px(ctx, 16, 9, PAL.skinLight, 8, 7);
  px(ctx, 15, 9, PAL.silverBright, 2, 6);
  px(ctx, 13 + breeze, 17, PAL.darkPurple, 14, 22);
  px(ctx, 14 + breeze, 17, PAL.royalPurple, 12, 18);
  px(ctx, 16, 20, PAL.silver, 2, 12);
  // Warm Gold Lantern
  px(ctx, 7, 23 + (frame === 2 ? -1 : 0), PAL.gold, 5, 8);
  px(ctx, 8, 25 + (frame === 2 ? -1 : 0), glow ? '#FFE49E' : PAL.goldBright, 3, 4);
  return addOutline(raw);
}

export function buildSpriteBank(): SpriteBank {
  const rook: Record<RookAnimState, HTMLCanvasElement[]> = {
    idle: [
      drawRookFrame({ bobY: 0, scarfWave: 0, eyeBright: true }),
      drawRookFrame({ bobY: 0, scarfWave: 1, eyeBright: true }),
      drawRookFrame({ bobY: 1, scarfWave: 1, eyeBright: true }),
      drawRookFrame({ bobY: 0, scarfWave: 0, eyeBright: false }),
    ],
    run: [0, 1, 2, 3, 4, 5].map((i) =>
      drawRookFrame({
        bobY: i % 3 === 1 ? -1 : 0,
        leanX: 1,
        legPhase: i,
        armPose: 'run',
        scarfWave: i % 2,
      })
    ),
    jump: [
      drawRookFrame({ bobY: -1, legPhase: -2, armPose: 'raise', scarfWave: 1 }),
      drawRookFrame({ bobY: -2, legPhase: -2, armPose: 'raise', scarfWave: 0 }),
    ],
    fall: [
      drawRookFrame({ bobY: 0, legPhase: -3, armPose: 'idle', scarfWave: -1 }),
      drawRookFrame({ bobY: 1, legPhase: -3, armPose: 'idle', scarfWave: 0 }),
    ],
    attack1: [
      drawRookFrame({ leanX: 1, armPose: 'raise', scarfWave: 0 }),
      drawRookFrame({ leanX: 2, armPose: 'slash1', scarfWave: 1 }),
      drawRookFrame({ leanX: 2, armPose: 'slash1', scarfWave: 1 }),
      drawRookFrame({ leanX: 1, armPose: 'idle', scarfWave: 0 }),
    ],
    attack2: [
      drawRookFrame({ leanX: 1, armPose: 'idle', scarfWave: 1 }),
      drawRookFrame({ leanX: 2, armPose: 'slash2', scarfWave: 0 }),
      drawRookFrame({ leanX: 2, armPose: 'slash2', scarfWave: 0 }),
      drawRookFrame({ leanX: 1, armPose: 'idle', scarfWave: 1 }),
    ],
    attack3: [
      drawRookFrame({ leanX: 1, armPose: 'raise', scarfWave: 1 }),
      drawRookFrame({ leanX: 3, armPose: 'slash3', scarfWave: 1, flameAura: true }),
      drawRookFrame({ leanX: 3, armPose: 'slash3', scarfWave: 0 }),
      drawRookFrame({ leanX: 1, armPose: 'idle', scarfWave: 0 }),
    ],
    hurt: [
      drawRookFrame({ leanX: -2, armPose: 'hurt', scarfWave: 1 }),
      drawRookFrame({ leanX: -1, armPose: 'hurt', scarfWave: 0 }),
    ],
    death: [0, 1, 2, 3, 4].map((step) => drawRookFrame({ collapse: step + 1 })),
    climb: [
      drawRookFrame({ armPose: 'climb1', legPhase: -2 }),
      drawRookFrame({ bobY: -1, armPose: 'climb2', legPhase: -1 }),
      drawRookFrame({ armPose: 'climb2', legPhase: -2 }),
      drawRookFrame({ bobY: -1, armPose: 'climb1', legPhase: -1 }),
    ],
    special: [
      drawRookFrame({ bobY: -1, armPose: 'special', flameAura: true, scarfWave: 1 }),
      drawRookFrame({ bobY: -2, armPose: 'special', flameAura: true, scarfWave: 0 }),
      drawRookFrame({ bobY: -1, armPose: 'slash3', flameAura: true, scarfWave: 1 }),
      drawRookFrame({ bobY: 0, armPose: 'special', flameAura: true, scarfWave: 0 }),
    ],
  };

  // Rich 16x16 Textured Tiles with pixel dithering & bevels
  const [stoneTop, stCtx] = makeCanvas(16, 16);
  px(stCtx, 0, 0, PAL.stoneHi, 16, 1);
  px(stCtx, 0, 1, PAL.stoneLight, 16, 3);
  px(stCtx, 0, 4, PAL.stoneMid, 16, 12);
  // Stone brick seams & moss patches
  px(stCtx, 2, 1, PAL.mossDark, 5, 3);
  px(stCtx, 3, 1, PAL.mossLight, 3, 1);
  px(stCtx, 10, 1, PAL.mossDark, 4, 2);
  px(stCtx, 0, 8, PAL.stoneShadow, 16, 1);
  px(stCtx, 7, 4, PAL.stoneShadow, 1, 4);
  px(stCtx, 12, 9, PAL.stoneShadow, 1, 7);
  px(stCtx, 2, 10, PAL.stoneDark, 6, 4);

  const [stoneTopAlt, staCtx] = makeCanvas(16, 16);
  staCtx.drawImage(stoneTop, 0, 0);
  px(staCtx, 8, 1, PAL.mossLight, 4, 2);
  px(staCtx, 4, 6, PAL.stoneLight, 3, 1);

  const [stoneFill, sfCtx] = makeCanvas(16, 16);
  px(sfCtx, 0, 0, PAL.stoneShadow, 16, 16);
  px(sfCtx, 1, 1, PAL.stoneDark, 6, 6);
  px(sfCtx, 8, 1, PAL.stoneMid, 7, 6);
  px(sfCtx, 9, 1, PAL.stoneLight, 5, 1);
  px(sfCtx, 1, 9, PAL.stoneMid, 8, 6);
  px(sfCtx, 2, 9, PAL.stoneLight, 6, 1);
  px(sfCtx, 10, 9, PAL.stoneDark, 5, 6);

  const [woodPlank, wpCtx] = makeCanvas(16, 16);
  px(wpCtx, 0, 0, PAL.woodHi, 16, 1);
  px(wpCtx, 0, 1, PAL.woodLight, 16, 2);
  px(wpCtx, 0, 3, PAL.woodMid, 16, 11);
  px(wpCtx, 0, 14, PAL.woodShadow, 16, 2);
  px(wpCtx, 0, 7, PAL.woodDark, 16, 1);
  // Plank joints & iron rivets
  px(wpCtx, 5, 1, PAL.woodShadow, 1, 13);
  px(wpCtx, 12, 1, PAL.woodShadow, 1, 13);
  px(wpCtx, 2, 4, PAL.silverDark, 1, 1);
  px(wpCtx, 9, 4, PAL.silverDark, 1, 1);
  px(wpCtx, 2, 10, PAL.silverDark, 1, 1);

  const [woodPlankAlt, wpaCtx] = makeCanvas(16, 16);
  wpaCtx.drawImage(woodPlank, 0, 0);
  px(wpaCtx, 6, 5, PAL.woodDark, 4, 1);
  px(wpaCtx, 1, 11, PAL.woodLight, 3, 1);

  const [platformDeck, pdCtx] = makeCanvas(16, 16);
  px(pdCtx, 0, 0, PAL.woodHi, 16, 1);
  px(pdCtx, 0, 1, PAL.woodLight, 16, 3);
  px(pdCtx, 0, 4, PAL.woodDark, 16, 3);
  px(pdCtx, 0, 7, PAL.woodShadow, 16, 1);
  // Decorative deck supports & gold rivets
  px(pdCtx, 3, 2, PAL.gold, 2, 1);
  px(pdCtx, 11, 2, PAL.gold, 2, 1);
  px(pdCtx, 2, 8, PAL.woodDark, 2, 4);
  px(pdCtx, 12, 8, PAL.woodDark, 2, 4);

  const [ladder, ldCtx] = makeCanvas(16, 16);
  px(ldCtx, 2, 0, PAL.woodShadow, 3, 16);
  px(ldCtx, 3, 0, PAL.woodMid, 1, 16);
  px(ldCtx, 11, 0, PAL.woodShadow, 3, 16);
  px(ldCtx, 12, 0, PAL.woodMid, 1, 16);
  px(ldCtx, 2, 3, PAL.woodLight, 12, 2);
  px(ldCtx, 2, 5, PAL.woodShadow, 12, 1);
  px(ldCtx, 2, 11, PAL.woodLight, 12, 2);
  px(ldCtx, 2, 13, PAL.woodShadow, 12, 1);

  const [spikes, spCtx] = makeCanvas(16, 16);
  for (let x = 0; x < 16; x += 4) {
    px(spCtx, x + 1, 5, PAL.crimsonBright, 2, 2);
    px(spCtx, x + 1, 7, PAL.silverBright, 2, 3);
    px(spCtx, x, 10, PAL.silver, 4, 6);
    px(spCtx, x + 2, 10, PAL.stoneShadow, 2, 6);
  }

  const [crate, crCtx] = makeCanvas(16, 16);
  px(crCtx, 0, 0, PAL.woodShadow, 16, 16);
  px(crCtx, 2, 2, PAL.woodMid, 12, 12);
  px(crCtx, 2, 7, PAL.woodLight, 12, 2);
  px(crCtx, 7, 2, PAL.woodLight, 2, 12);

  // Breakable heavy wooden crate (gold-banded & visibly cracked)
  const [breakableCrate, bcCtx] = makeCanvas(20, 20);
  px(bcCtx, 0, 0, PAL.woodShadow, 20, 20);
  px(bcCtx, 2, 2, PAL.woodMid, 16, 16);
  px(bcCtx, 3, 3, PAL.woodLight, 14, 3);
  px(bcCtx, 2, 9, PAL.goldDark, 16, 2);
  px(bcCtx, 9, 2, PAL.goldDark, 2, 16);
  px(bcCtx, 5, 5, PAL.ink, 4, 1);
  px(bcCtx, 8, 6, PAL.ink, 2, 3);
  px(bcCtx, 13, 12, PAL.ink, 3, 2);

  // Breakable cursed explosive/treasure barrel
  const [cursedBarrel, cbCtx] = makeCanvas(18, 20);
  px(cbCtx, 2, 1, PAL.woodShadow, 14, 18);
  px(cbCtx, 3, 2, PAL.crimsonDark, 12, 16);
  px(cbCtx, 5, 3, PAL.crimson, 4, 14);
  px(cbCtx, 2, 5, PAL.silver, 14, 2);
  px(cbCtx, 2, 13, PAL.silver, 14, 2);
  px(cbCtx, 7, 8, PAL.voidGlow, 4, 4);

  // Fragile bridge plank (weathered splintered wood with crack seams)
  const [fragilePlank, fpCtx] = makeCanvas(16, 12);
  px(fpCtx, 0, 0, PAL.woodShadow, 16, 10);
  px(fpCtx, 1, 1, PAL.woodLight, 14, 3);
  px(fpCtx, 1, 4, PAL.woodMid, 14, 4);
  px(fpCtx, 4, 1, PAL.ink, 1, 5);
  px(fpCtx, 5, 5, PAL.ink, 2, 3);
  px(fpCtx, 11, 2, PAL.ink, 1, 6);
  px(fpCtx, 2, 2, PAL.crimsonBright, 2, 1);
  px(fpCtx, 12, 2, PAL.crimsonBright, 2, 1);

  // Moving spectral/brass deck
  const [movingDeck, mdCtx] = makeCanvas(16, 14);
  px(mdCtx, 0, 0, PAL.stoneShadow, 16, 12);
  px(mdCtx, 0, 1, PAL.royalPurple, 16, 3);
  px(mdCtx, 0, 4, PAL.stoneMid, 16, 6);
  px(mdCtx, 3, 2, PAL.tealBright, 3, 2);
  px(mdCtx, 10, 2, PAL.tealBright, 3, 2);

  const [barrel, brCtx] = makeCanvas(14, 16);
  px(brCtx, 2, 1, PAL.woodShadow, 10, 14);
  px(brCtx, 3, 2, PAL.woodMid, 8, 12);
  px(brCtx, 4, 2, PAL.woodLight, 3, 12);
  px(brCtx, 2, 4, PAL.silverDark, 10, 2);
  px(brCtx, 2, 10, PAL.silverDark, 10, 2);

  const banner = [0, 1].map((f) => {
    const [b, bctx] = makeCanvas(14, 26);
    px(bctx, 1, 0, PAL.woodLight, 12, 2);
    px(bctx, 3, 2, PAL.crimsonDark, 8, 18);
    px(bctx, 4, 3, PAL.crimson, 6, 15);
    px(bctx, 6, 7, PAL.silverBright, 2, 4); // tiny Astraval crest
    px(bctx, 5, 8, PAL.silver, 4, 2);
    px(bctx, 3 + f, 20, PAL.crimson, 3, 4);
    px(bctx, 8 - f, 20, PAL.crimsonDark, 3, 5);
    return addOutline(b);
  });

  const [piling, plCtx] = makeCanvas(12, 32);
  px(plCtx, 2, 0, PAL.woodShadow, 8, 32);
  px(plCtx, 3, 0, PAL.woodDark, 6, 32);
  px(plCtx, 4, 0, PAL.woodMid, 2, 32);
  px(plCtx, 2, 5, PAL.mossDark, 8, 3);
  px(plCtx, 2, 18, PAL.mossLight, 8, 2);

  const [chestClosed, ccCtx] = makeCanvas(22, 16);
  px(ccCtx, 1, 2, PAL.woodShadow, 20, 14);
  px(ccCtx, 2, 3, PAL.crimson, 18, 5);
  px(ccCtx, 3, 3, PAL.crimsonBright, 16, 1);
  px(ccCtx, 2, 8, PAL.woodMid, 18, 7);
  px(ccCtx, 2, 7, PAL.gold, 18, 1);
  px(ccCtx, 9, 6, PAL.goldBright, 4, 5);

  const [chestOpen, coCtx] = makeCanvas(22, 16);
  px(coCtx, 1, 0, PAL.woodShadow, 20, 6);
  px(coCtx, 2, 1, PAL.goldBright, 18, 2);
  px(coCtx, 1, 7, PAL.woodShadow, 20, 9);
  px(coCtx, 2, 8, PAL.woodMid, 18, 7);
  px(coCtx, 8, 8, PAL.voidGlow, 6, 4);

  const [lanternOff, lOffCtx] = makeCanvas(16, 28);
  px(lOffCtx, 7, 4, PAL.stoneLight, 2, 24);
  px(lOffCtx, 3, 2, PAL.stoneMid, 9, 2);
  px(lOffCtx, 2, 4, PAL.stoneDark, 5, 7);

  const lanternOn = [0, 1].map((f) => {
    const [c, ctx] = makeCanvas(16, 28);
    px(ctx, 7, 4, PAL.stoneLight, 2, 24);
    px(ctx, 3, 2, PAL.stoneMid, 9, 2);
    px(ctx, 2, 4, PAL.gold, 5, 7);
    px(ctx, 3, 5, f === 0 ? PAL.voidGlow : PAL.crimsonHot, 3, 5);
    px(ctx, 4, 6, PAL.voidBright, 1, 3);
    return addOutline(c);
  });

  const [tablet, tbCtx] = makeCanvas(18, 26);
  px(tbCtx, 2, 3, PAL.stoneDark, 14, 23);
  px(tbCtx, 3, 4, PAL.stoneMid, 12, 21);
  px(tbCtx, 4, 1, PAL.stoneLight, 10, 3);
  px(tbCtx, 5, 7, PAL.royalPurple, 8, 2);
  px(tbCtx, 6, 11, PAL.voidGlow, 6, 2);
  px(tbCtx, 5, 15, PAL.royalPurple, 8, 2);

  const coin = [0, 1, 2, 3].map((f) => {
    const [c, ctx] = makeCanvas(12, 12);
    const w = f === 0 ? 8 : f === 1 || f === 3 ? 5 : 2;
    const x = (12 - w) / 2;
    px(ctx, x, 2, PAL.goldDark, w, 8);
    px(ctx, x, 2, PAL.gold, w, 7);
    px(ctx, x + 1, 3, PAL.goldBright, Math.max(1, w - 2), 5);
    return addOutline(c);
  });

  const portal = [0, 1, 2].map((f) => {
    const [c, ctx] = makeCanvas(32, 42);
    px(ctx, 2, 2, PAL.stoneDark, 28, 40);
    px(ctx, 4, 4, PAL.stoneLight, 24, 38);
    px(ctx, 6, 6, PAL.darkPurple, 20, 36);
    px(ctx, 8, 9 + f, PAL.royalPurple, 16, 29);
    px(ctx, 11, 13 + ((f + 1) % 3), PAL.voidGlow, 10, 20);
    return c;
  });

  return {
    rook,
    pirate: {
      idle: [
        drawPirateEnemy('idle1'),
        drawPirateEnemy('idle2'),
        drawPirateEnemy('idle3'),
        drawPirateEnemy('idle4'),
      ],
      walk: [
        drawPirateEnemy('walk1'),
        drawPirateEnemy('walk2'),
        drawPirateEnemy('walk3'),
        drawPirateEnemy('walk4'),
      ],
      windup: [drawPirateEnemy('windup1'), drawPirateEnemy('windup2')],
      attack: [
        drawPirateEnemy('attack1'),
        drawPirateEnemy('attack2'),
        drawPirateEnemy('attack3'),
      ],
    },
    hollow: {
      idle: [
        drawHollowCreature(0, 0),
        drawHollowCreature(1, 0),
        drawHollowCreature(2, 0),
        drawHollowCreature(3, 0),
      ],
      lunge: [drawHollowCreature(0, 1), drawHollowCreature(1, 2)],
    },
    guardian: {
      idle: [
        drawCursedGuardian('idle1'),
        drawCursedGuardian('idle2'),
        drawCursedGuardian('idle3'),
        drawCursedGuardian('idle4'),
      ],
      walk: [
        drawCursedGuardian('walk1'),
        drawCursedGuardian('walk2'),
        drawCursedGuardian('walk3'),
        drawCursedGuardian('walk4'),
      ],
      windup: [drawCursedGuardian('windup1'), drawCursedGuardian('windup2')],
      attack: [
        drawCursedGuardian('attack1'),
        drawCursedGuardian('attack2'),
        drawCursedGuardian('attack3'),
      ],
    },
    shadow: {
      fly: [
        drawFlyingShadow('fly', 0),
        drawFlyingShadow('fly', 1),
        drawFlyingShadow('fly', 2),
        drawFlyingShadow('fly', 3),
      ],
      windup: [drawFlyingShadow('windup', 0), drawFlyingShadow('windup', 1)],
      attack: [drawFlyingShadow('attack', 0), drawFlyingShadow('attack', 1)],
    },
    marksman: {
      idle: [drawAbyssalMarksman('idle1'), drawAbyssalMarksman('idle2')],
      walk: [drawAbyssalMarksman('walk1'), drawAbyssalMarksman('walk2')],
      windup: [drawAbyssalMarksman('windup1'), drawAbyssalMarksman('windup2')],
      attack: [drawAbyssalMarksman('attack1'), drawAbyssalMarksman('attack2')],
    },
    berserker: {
      idle: [drawPlagueBerserker('idle1'), drawPlagueBerserker('idle2')],
      walk: [drawPlagueBerserker('walk1'), drawPlagueBerserker('walk2')],
      windup: [drawPlagueBerserker('windup1'), drawPlagueBerserker('windup2')],
      attack: [drawPlagueBerserker('attack1'), drawPlagueBerserker('attack2')],
    },
    juggernaut: {
      idle: [drawIronJuggernaut('idle1'), drawIronJuggernaut('idle2')],
      walk: [drawIronJuggernaut('walk1'), drawIronJuggernaut('walk2')],
      windup: [drawIronJuggernaut('windup1'), drawIronJuggernaut('windup2')],
      attack: [drawIronJuggernaut('attack1'), drawIronJuggernaut('attack2')],
    },
    acolyte: {
      fly: [
        drawVoidAcolyte('fly', 0),
        drawVoidAcolyte('fly', 1),
        drawVoidAcolyte('fly', 2),
        drawVoidAcolyte('fly', 3),
      ],
      windup: [drawVoidAcolyte('windup', 0), drawVoidAcolyte('windup', 1)],
      attack: [drawVoidAcolyte('attack', 0), drawVoidAcolyte('attack', 1)],
    },
    boss: {
      idle: [
        drawBossDrownedCaptain('idle1'),
        drawBossDrownedCaptain('idle2'),
        drawBossDrownedCaptain('idle3'),
        drawBossDrownedCaptain('idle4'),
      ],
      walk: [
        drawBossDrownedCaptain('walk1'),
        drawBossDrownedCaptain('walk2'),
        drawBossDrownedCaptain('walk3'),
        drawBossDrownedCaptain('walk4'),
      ],
      windup: [drawBossDrownedCaptain('windup1'), drawBossDrownedCaptain('windup2')],
      attack: [drawBossDrownedCaptain('attack1'), drawBossDrownedCaptain('attack2')],
      defeat: [drawBossDrownedCaptain('defeat')],
    },
    warden: buildBossFrames(drawShoreWardenBoss),
    clockWarden: buildBossFrames(drawClockWardenBoss),
    veyr: buildBossFrames(drawAdmiralVeyrBoss),
    voidWarden: buildBossFrames(drawVoidWardenBoss),
    tideHeart: buildBossFrames(drawTideHeartBoss),
    mira: [drawMiraNpc(0), drawMiraNpc(1), drawMiraNpc(2), drawMiraNpc(3)],
    tiles: {
      stoneTop,
      stoneTopAlt,
      stoneFill,
      woodPlank,
      woodPlankAlt,
      platformDeck,
      ladder,
      spikes,
      crate,
      breakableCrate: addOutline(breakableCrate),
      cursedBarrel: addOutline(cursedBarrel),
      fragilePlank,
      movingDeck,
      barrel,
      banner,
      piling,
      chestClosed,
      chestOpen,
      lanternOff: addOutline(lanternOff),
      lanternOn,
      tablet: addOutline(tablet),
      coin,
      portal,
    },
  };
}
