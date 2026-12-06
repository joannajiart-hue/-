import {
  BREED_PALETTES,
  EquippedDecor,
  FloatingFeedback,
  HamsterAction,
  HamsterBreedId,
  LitterItem,
  MAX_WEIGHT,
  MIN_WEIGHT,
} from '../types/game';

export const CANVAS_W = 240;
export const CANVAS_H = 220;

const ORIGIN_X = 120;
const ORIGIN_Y = 108;
const TILE_DX = 8;
const TILE_DY = 4;
const ROOM_SIZE = 10;
const WALL_H = 74;

export interface HamsterRuntime {
  u: number;
  v: number;
  targetU: number;
  targetV: number;
  facing: 1 | -1; // 1 = facing right-front, -1 = facing left-front
  action: HamsterAction;
  actionUntil: number;
  walkFrame: number;
  squashY: number;
  squashVel: number;
  wheelAngle: number;
  lastHappyParticleAt: number;
  nextIdleDecisionAt: number;
  blinkUntil: number;
  nextBlinkAt: number;
}

export interface RenderContextState {
  breed: HamsterBreedId;
  weight: number;
  hunger: number;
  thirst: number;
  cleanliness: number;
  equipped: EquippedDecor;
  litter: LitterItem[];
  hamster: HamsterRuntime;
  feedbacks: FloatingFeedback[];
  hoveredLitterId: string | null;
  hoveredHamster: boolean;
  now: number;
}

export interface ScreenBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function isoToScreen(
  u: number,
  v: number,
  z = 0
): { x: number; y: number } {
  return {
    x: Math.round(ORIGIN_X + (u - v) * TILE_DX),
    y: Math.round(ORIGIN_Y + (u + v) * TILE_DY - z),
  };
}

export function screenToIsoFloor(px: number, py: number): { u: number; v: number } {
  const dx = (px - ORIGIN_X) / TILE_DX;
  const dy = (py - ORIGIN_Y) / TILE_DY;
  return {
    u: (dx + dy) / 2,
    v: (dy - dx) / 2,
  };
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  w = 1,
  h = 1
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function fillIsoQuad(
  ctx: CanvasRenderingContext2D,
  pts: Array<{ x: number; y: number }>,
  color: string
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawPixelLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string
) {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx - dy;

  ctx.fillStyle = color;
  while (true) {
    ctx.fillRect(ix0, iy0, 1, 1);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      ix0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

function drawIsometricRoomShell(
  ctx: CanvasRenderingContext2D,
  equipped: EquippedDecor,
  now: number
) {
  // Subtle warm backdrop glow behind the floating diorama box
  ctx.fillStyle = '#F6EDE0';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Soft warm ground shadow under the floating 2.5D box
  const shadowPts = [
    isoToScreen(0, 0, -21),
    isoToScreen(ROOM_SIZE + 0.4, 0, -21),
    isoToScreen(ROOM_SIZE + 0.4, ROOM_SIZE + 0.4, -21),
    isoToScreen(0, ROOM_SIZE + 0.4, -21),
  ];
  fillIsoQuad(ctx, shadowPts, 'rgba(130, 88, 48, 0.14)');

  const isSakura = equipped.wallpaper === 'SAKURA_PINK';

  const leftWallBase = isSakura ? '#F6CFD9' : '#F6DFC0';
  const leftWallShade = isSakura ? '#EBBBC8' : '#ECD0AA';
  const rightWallBase = isSakura ? '#FCE0E7' : '#FCEAD0';
  const rightWallShade = isSakura ? '#F4CED8' : '#F4DCB8';
  const wainscotLeft = isSakura ? '#D999AB' : '#D9A773';
  const wainscotRight = isSakura ? '#E7ACB9' : '#E5B886';

  // Left interior wall (u = 0, v = 0..10)
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, 0, 0),
      isoToScreen(0, ROOM_SIZE, 0),
      isoToScreen(0, ROOM_SIZE, WALL_H),
      isoToScreen(0, 0, WALL_H),
    ],
    leftWallBase
  );

  // Right interior wall (v = 0, u = 0..10)
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, 0, 0),
      isoToScreen(ROOM_SIZE, 0, 0),
      isoToScreen(ROOM_SIZE, 0, WALL_H),
      isoToScreen(0, 0, WALL_H),
    ],
    rightWallBase
  );

  // Subtle vertical wallpaper stripes
  for (let i = 1; i < ROOM_SIZE; i += 2) {
    fillIsoQuad(
      ctx,
      [
        isoToScreen(0, i, 12),
        isoToScreen(0, i + 1, 12),
        isoToScreen(0, i + 1, WALL_H - 4),
        isoToScreen(0, i, WALL_H - 4),
      ],
      leftWallShade
    );
    fillIsoQuad(
      ctx,
      [
        isoToScreen(i, 0, 12),
        isoToScreen(i + 1, 0, 12),
        isoToScreen(i + 1, 0, WALL_H - 4),
        isoToScreen(i, 0, WALL_H - 4),
      ],
      rightWallShade
    );
  }

  // Sakura petals motif if Sakura wallpaper equipped
  if (isSakura) {
    const petalSpots = [
      { u: 1.5, z: 54 },
      { u: 3.6, z: 62 },
      { u: 6.8, z: 58 },
      { u: 8.6, z: 48 },
    ];
    for (const s of petalSpots) {
      const p = isoToScreen(s.u, 0, s.z);
      px(ctx, p.x, p.y, '#FFF2F6', 2, 1);
      px(ctx, p.x + 1, p.y + 1, '#F29AB2', 2, 1);
    }
  }

  // Honey wood wainscoting / baseboard along both walls
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, 0, 0),
      isoToScreen(0, ROOM_SIZE, 0),
      isoToScreen(0, ROOM_SIZE, 11),
      isoToScreen(0, 0, 11),
    ],
    wainscotLeft
  );
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, 0, 0),
      isoToScreen(ROOM_SIZE, 0, 0),
      isoToScreen(ROOM_SIZE, 0, 11),
      isoToScreen(0, 0, 11),
    ],
    wainscotRight
  );

  // Baseboard top trim line
  const bl0 = isoToScreen(0, 0, 11);
  const bl1 = isoToScreen(0, ROOM_SIZE, 11);
  const br1 = isoToScreen(ROOM_SIZE, 0, 11);
  drawPixelLine(ctx, bl0.x, bl0.y, bl1.x, bl1.y, '#A66E3A');
  drawPixelLine(ctx, bl0.x, bl0.y, br1.x, br1.y, '#B97E47');

  // Corner honey wood beam
  const c0 = isoToScreen(0, 0, 0);
  const cTop = isoToScreen(0, 0, WALL_H);
  px(ctx, c0.x - 1, cTop.y, '#C28952', 2, WALL_H);
  px(ctx, c0.x - 1, cTop.y, '#A56D3A', 1, WALL_H);

  // Floor base: light beige soft bedding (浅米色软垫料)
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, 0, 0),
      isoToScreen(ROOM_SIZE, 0, 0),
      isoToScreen(ROOM_SIZE, ROOM_SIZE, 0),
      isoToScreen(0, ROOM_SIZE, 0),
    ],
    '#F3E6CE'
  );

  // Pixel wood-shaving / paper bedding curls across the floor
  for (let gu = 0.6; gu < 9.5; gu += 0.95) {
    for (let gv = 0.6; gv < 9.5; gv += 0.95) {
      const hash = Math.sin(gu * 12.9898 + gv * 78.233) * 43758.5453;
      const frac = hash - Math.floor(hash);
      const p = isoToScreen(gu + (frac - 0.5) * 0.4, gv + (frac - 0.5) * 0.4, 0);
      if (frac > 0.62) {
        px(ctx, p.x, p.y, '#E4D0AE', 2, 1);
        px(ctx, p.x + 1, p.y - 1, '#FBF3E4', 2, 1);
      } else if (frac < 0.3) {
        px(ctx, p.x, p.y, '#D9C098', 2, 1);
      }
    }
  }

  // Sunlit Window on Left Wall (v = 2.6..7.4, z = 19..56)
  drawSunlitWindowAndBeams(ctx, now);

  // Right Wall Decor (framed picture + hanging plant shelf)
  drawRightWallDecor(ctx);

  // Outer Honey-Wood Diorama Thickness / Cutaway Frame (like Reference Image 1)
  const fL = isoToScreen(0, ROOM_SIZE, 0);
  const fC = isoToScreen(ROOM_SIZE, ROOM_SIZE, 0);
  const fR = isoToScreen(ROOM_SIZE, 0, 0);
  const baseDepth = 14;

  // Front-left cutaway slab
  fillIsoQuad(
    ctx,
    [
      { x: fL.x, y: fL.y },
      { x: fC.x, y: fC.y },
      { x: fC.x, y: fC.y + baseDepth },
      { x: fL.x, y: fL.y + baseDepth },
    ],
    '#8A572C'
  );
  // Bedding cross-section strip inside top of cutaway slab
  fillIsoQuad(
    ctx,
    [
      { x: fL.x, y: fL.y },
      { x: fC.x, y: fC.y },
      { x: fC.x, y: fC.y + 4 },
      { x: fL.x, y: fL.y + 4 },
    ],
    '#DCC59E'
  );

  // Front-right cutaway slab
  fillIsoQuad(
    ctx,
    [
      { x: fC.x, y: fC.y },
      { x: fR.x, y: fR.y },
      { x: fR.x, y: fR.y + baseDepth },
      { x: fC.x, y: fC.y + baseDepth },
    ],
    '#A46B39'
  );
  fillIsoQuad(
    ctx,
    [
      { x: fC.x, y: fC.y },
      { x: fR.x, y: fR.y },
      { x: fR.x, y: fR.y + 4 },
      { x: fC.x, y: fC.y + 4 },
    ],
    '#E8D4B2'
  );

  // Outer honey-wood wall edges (top rim + outer vertical pillars)
  const tB = isoToScreen(0, 0, WALL_H);
  const tL = isoToScreen(0, ROOM_SIZE, WALL_H);
  const tR = isoToScreen(ROOM_SIZE, 0, WALL_H);

  // Left outer side column
  fillIsoQuad(
    ctx,
    [
      { x: tL.x - 4, y: tL.y - 2 },
      { x: tL.x, y: tL.y },
      { x: fL.x, y: fL.y + baseDepth },
      { x: fL.x - 4, y: fL.y + baseDepth - 2 },
    ],
    '#744620'
  );
  // Right outer side column
  fillIsoQuad(
    ctx,
    [
      { x: tR.x, y: tR.y },
      { x: tR.x + 4, y: tR.y - 2 },
      { x: fR.x + 4, y: fR.y + baseDepth - 2 },
      { x: fR.x, y: fR.y + baseDepth },
    ],
    '#8E592C'
  );
  // Top left wall cap
  fillIsoQuad(
    ctx,
    [
      { x: tB.x, y: tB.y - 4 },
      { x: tB.x, y: tB.y },
      { x: tL.x, y: tL.y },
      { x: tL.x - 4, y: tL.y - 2 },
    ],
    '#C48951'
  );
  // Top right wall cap
  fillIsoQuad(
    ctx,
    [
      { x: tB.x, y: tB.y - 4 },
      { x: tR.x + 4, y: tR.y - 2 },
      { x: tR.x, y: tR.y },
      { x: tB.x, y: tB.y },
    ],
    '#D69C63'
  );

  // Crisp soft-brown pixel outlines on the outer diorama box
  drawPixelLine(ctx, tB.x, tB.y - 4, tL.x - 4, tL.y - 2, '#5C3719');
  drawPixelLine(ctx, tB.x, tB.y - 4, tR.x + 4, tR.y - 2, '#5C3719');
  drawPixelLine(ctx, tL.x - 4, tL.y - 2, fL.x - 4, fL.y + baseDepth - 2, '#5C3719');
  drawPixelLine(ctx, tR.x + 4, tR.y - 2, fR.x + 4, fR.y + baseDepth - 2, '#5C3719');
  drawPixelLine(ctx, fL.x - 4, fL.y + baseDepth - 2, fC.x, fC.y + baseDepth, '#5C3719');
  drawPixelLine(ctx, fC.x, fC.y + baseDepth, fR.x + 4, fR.y + baseDepth - 2, '#5C3719');
}

function drawSunlitWindowAndBeams(ctx: CanvasRenderingContext2D, now: number) {
  const vStart = 2.6;
  const vEnd = 7.4;
  const zBot = 19;
  const zTop = 57;

  // Outer honey-wood frame
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, vStart - 0.3, zBot - 2),
      isoToScreen(0, vEnd + 0.3, zBot - 2),
      isoToScreen(0, vEnd + 0.3, zTop + 2),
      isoToScreen(0, vStart - 0.3, zTop + 2),
    ],
    '#9E6633'
  );

  // Warm sunlit sky + garden inside window
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, vStart, zBot),
      isoToScreen(0, vEnd, zBot),
      isoToScreen(0, vEnd, zTop),
      isoToScreen(0, vStart, zTop),
    ],
    '#FFF6C6'
  );

  // Upper sky glow
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, vStart, zBot + 14),
      isoToScreen(0, vEnd, zBot + 14),
      isoToScreen(0, vEnd, zTop),
      isoToScreen(0, vStart, zTop),
    ],
    '#FFE999'
  );

  // Cozy distant sunlit foliage silhouettes outside the window
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, vStart, zBot),
      isoToScreen(0, vEnd, zBot),
      isoToScreen(0, vEnd, zBot + 9),
      isoToScreen(0, vStart, zBot + 6),
    ],
    '#A8CA77'
  );

  // Window mullions (crossbars)
  const vMid = (vStart + vEnd) / 2;
  const zMid = (zBot + zTop) / 2;
  const mTop = isoToScreen(0, vMid, zTop);
  const mBot = isoToScreen(0, vMid, zBot);
  drawPixelLine(ctx, mTop.x, mTop.y, mBot.x, mBot.y, '#B0743E');
  const hLeft = isoToScreen(0, vStart, zMid);
  const hRight = isoToScreen(0, vEnd, zMid);
  drawPixelLine(ctx, hLeft.x, hLeft.y, hRight.x, hRight.y, '#B0743E');

  // Sill ledge
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, vStart - 0.4, zBot - 2),
      isoToScreen(0, vEnd + 0.4, zBot - 2),
      isoToScreen(0.45, vEnd + 0.4, zBot - 2),
      isoToScreen(0.45, vStart - 0.4, zBot - 2),
    ],
    '#C98E55'
  );

  // Diagonal Golden Sunlight Beam falling across the bedding floor
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0.2, vStart + 0.2, 0),
      isoToScreen(0.2, vEnd - 0.2, 0),
      isoToScreen(6.5, vEnd + 0.9, 0),
      isoToScreen(6.5, vStart + 1.1, 0),
    ],
    'rgba(255, 225, 118, 0.28)'
  );

  // Secondary soft sunbeam glow from window down to floor
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, vStart, zBot),
      isoToScreen(0, vEnd, zBot),
      isoToScreen(6.5, vEnd + 0.9, 0),
      isoToScreen(6.5, vStart + 1.1, 0),
    ],
    'rgba(255, 232, 138, 0.11)'
  );

  // Drifting golden dust motes in sunbeam
  for (let i = 0; i < 6; i++) {
    const phase = now * 0.0008 + i * 1.3;
    const mu = 1.4 + ((i * 1.1 + Math.sin(phase) * 0.4) % 4.5);
    const mv = 3.2 + ((i * 0.9 + Math.cos(phase * 0.8) * 0.4) % 4.2);
    const mz = 4 + ((i * 5 + Math.sin(phase * 1.4) * 3 + 12) % 18);
    const mp = isoToScreen(mu, mv, mz);
    px(ctx, mp.x, mp.y, 'rgba(255, 248, 195, 0.8)', 1, 1);
  }
}

function drawRightWallDecor(ctx: CanvasRenderingContext2D) {
  // Small framed sunflower picture at u = 1.7..3.3, z = 42..56
  fillIsoQuad(
    ctx,
    [
      isoToScreen(1.7, 0, 42),
      isoToScreen(3.3, 0, 42),
      isoToScreen(3.3, 0, 56),
      isoToScreen(1.7, 0, 56),
    ],
    '#9A6232'
  );
  fillIsoQuad(
    ctx,
    [
      isoToScreen(1.9, 0, 44),
      isoToScreen(3.1, 0, 44),
      isoToScreen(3.1, 0, 54),
      isoToScreen(1.9, 0, 54),
    ],
    '#FFF6DE'
  );
  // Tiny pixel sunflower in frame
  const sf = isoToScreen(2.5, 0, 49);
  px(ctx, sf.x - 1, sf.y - 2, '#F7BE38', 3, 3);
  px(ctx, sf.x, sf.y - 1, '#754621', 1, 1);
  px(ctx, sf.x, sf.y + 1, '#6CA955', 1, 3);

  // Small honey-wood wall shelf with eco plant at u = 7.2..9.0, z = 43
  fillIsoQuad(
    ctx,
    [
      isoToScreen(7.2, 0, 43),
      isoToScreen(9.0, 0, 43),
      isoToScreen(9.0, 0.65, 43),
      isoToScreen(7.2, 0.65, 43),
    ],
    '#C48850'
  );
  fillIsoQuad(
    ctx,
    [
      isoToScreen(7.2, 0.65, 41),
      isoToScreen(9.0, 0.65, 41),
      isoToScreen(9.0, 0.65, 43),
      isoToScreen(7.2, 0.65, 43),
    ],
    '#965E2E'
  );
  // Terracotta mini pot + trailing green pixel leaves
  const pot = isoToScreen(8.1, 0.35, 43);
  px(ctx, pot.x - 3, pot.y - 4, '#C86D44', 6, 4);
  px(ctx, pot.x - 4, pot.y - 5, '#DF8358', 8, 2);
  px(ctx, pot.x - 4, pot.y - 8, '#66A854', 3, 3);
  px(ctx, pot.x - 1, pot.y - 10, '#80C468', 3, 4);
  px(ctx, pot.x + 2, pot.y - 8, '#66A854', 3, 3);
  px(ctx, pot.x + 3, pot.y - 3, '#589747', 2, 4);
}

function drawWaterBottle(ctx: CanvasRenderingContext2D, equipped: EquippedDecor) {
  // Mounted on right wall at u = 5.4, v = 0.45
  const p = isoToScreen(5.4, 0.45, 14);
  const isCarrot = equipped.bottle === 'CARROT';

  // Wooden wall holder ring
  px(ctx, p.x - 5, p.y - 15, '#8A572A', 10, 3);

  if (isCarrot) {
    // Carrot-shaped water bottle
    // Green leafy top
    px(ctx, p.x - 3, p.y - 28, '#5CA94A', 2, 4);
    px(ctx, p.x - 1, p.y - 30, '#78C762', 2, 6);
    px(ctx, p.x + 1, p.y - 28, '#5CA94A', 2, 4);
    // Carrot orange body
    px(ctx, p.x - 4, p.y - 24, '#6B3E1C', 8, 16);
    px(ctx, p.x - 3, p.y - 23, '#F58534', 6, 14);
    px(ctx, p.x - 2, p.y - 22, '#FFA95E', 2, 11);
    px(ctx, p.x + 1, p.y - 19, '#D9631B', 2, 1);
    px(ctx, p.x, p.y - 15, '#D9631B', 2, 1);
    // Taper bottom
    px(ctx, p.x - 2, p.y - 8, '#6B3E1C', 4, 2);
    px(ctx, p.x - 1, p.y - 8, '#F58534', 2, 2);
  } else {
    // Classic clear glass bottle with blue water
    // Cap
    px(ctx, p.x - 3, p.y - 26, '#7C8B99', 6, 3);
    px(ctx, p.x - 2, p.y - 27, '#A8B7C5', 4, 2);
    // Bottle outline & glass
    px(ctx, p.x - 4, p.y - 23, '#5C4433', 8, 16);
    px(ctx, p.x - 3, p.y - 22, '#E6F7FF', 6, 5); // air at top
    px(ctx, p.x - 3, p.y - 17, '#8CD4F4', 6, 10); // fresh water
    px(ctx, p.x - 2, p.y - 21, '#FFFFFF', 1, 12); // glass shine
    px(ctx, p.x + 1, p.y - 15, '#D4F2FF', 1, 1); // bubble
  }

  // Metal ball-tip drinking nozzle extending down-front toward hamster
  px(ctx, p.x - 1, p.y - 7, '#6D7A86', 2, 4);
  px(ctx, p.x - 2, p.y - 4, '#B9C5CF', 2, 3);
  px(ctx, p.x - 3, p.y - 2, '#DCE6EE', 2, 2);
  // Tiny glistening water drop on tip
  px(ctx, p.x - 3, p.y, '#70CCF5', 1, 1);
}

function drawFoodBowl(ctx: CanvasRenderingContext2D) {
  const c = isoToScreen(7.4, 6.8, 0);
  // Shadow
  px(ctx, c.x - 8, c.y + 1, 'rgba(110, 74, 42, 0.22)', 16, 5);
  // Terracotta / cream ceramic bowl
  px(ctx, c.x - 7, c.y - 3, '#6C4223', 14, 6);
  px(ctx, c.x - 6, c.y - 2, '#D97B4C', 12, 4);
  px(ctx, c.x - 7, c.y - 5, '#6C4223', 14, 3);
  px(ctx, c.x - 6, c.y - 4, '#FFF2DC', 12, 2);
  // Heap of delicious seeds & treats
  px(ctx, c.x - 5, c.y - 6, '#F2C15A', 10, 2);
  px(ctx, c.x - 3, c.y - 7, '#7D6A58', 2, 2); // sunflower seed
  px(ctx, c.x + 1, c.y - 7, '#F7A252', 2, 2); // corn/carrot bit
  px(ctx, c.x - 1, c.y - 6, '#E86E78', 2, 1); // dried berry
}

function drawEcoProps(ctx: CanvasRenderingContext2D) {
  // Apple-wood chew stick & pebbles near (u=7.8, v=3.3)
  const s = isoToScreen(7.8, 3.3, 0);
  px(ctx, s.x - 5, s.y, '#A26D3D', 10, 2);
  px(ctx, s.x - 4, s.y - 1, '#C58A52', 8, 1);
  px(ctx, s.x + 6, s.y + 2, '#B6AA99', 4, 2);
  px(ctx, s.x + 7, s.y + 1, '#D1C7B7', 2, 1);

  // Ecological wheatgrass/clover planter box near (u=4.5, v=8.4)
  const g = isoToScreen(4.5, 8.4, 0);
  px(ctx, g.x - 7, g.y - 4, '#6E4523', 14, 6);
  px(ctx, g.x - 6, g.y - 3, '#B77D47', 12, 4);
  px(ctx, g.x - 5, g.y - 4, '#7E5434', 10, 2);
  // Fresh clover & grass blades
  px(ctx, g.x - 5, g.y - 7, '#6DB857', 2, 3);
  px(ctx, g.x - 2, g.y - 8, '#89CF6E', 2, 4);
  px(ctx, g.x + 1, g.y - 7, '#6DB857', 2, 3);
  px(ctx, g.x + 3, g.y - 9, '#89CF6E', 2, 5);
  px(ctx, g.x, g.y - 6, '#F7C948', 1, 1); // tiny dandelion bloom
}

function drawFloorToy(ctx: CanvasRenderingContext2D, equipped: EquippedDecor) {
  const p = isoToScreen(1.9, 7.3, 0);
  if (equipped.toy === 'RAINBOW_WHEEL') {
    // Rainbow wooden arch bridge toy + cozy cushion
    px(ctx, p.x - 10, p.y + 2, 'rgba(110, 74, 42, 0.2)', 20, 5);
    const colors = ['#F48383', '#F7B466', '#F7DB6A', '#7FD29E', '#7BBDF2', '#B296E6'];
    for (let i = 0; i < 6; i++) {
      const bx = p.x - 9 + i * 3;
      const archLift = Math.round(Math.sin((i / 5) * Math.PI) * 6);
      px(ctx, bx, p.y - 4 - archLift, '#643E24', 3, 7 + Math.round(archLift * 0.4));
      px(ctx, bx, p.y - 3 - archLift, colors[i], 3, 5);
    }
    // Cozy cream star pillow beside arch
    px(ctx, p.x + 7, p.y + 1, '#FFF3DC', 6, 4);
    px(ctx, p.x + 9, p.y + 2, '#F49AB0', 2, 2);
    return;
  }

  // Default: Cozy Honey-Wood Ecological Hideout House (原木小窝)
  px(ctx, p.x - 12, p.y + 2, 'rgba(110, 74, 42, 0.22)', 24, 6);
  // House body
  px(ctx, p.x - 10, p.y - 12, '#6A4121', 20, 15);
  px(ctx, p.x - 9, p.y - 11, '#D3975C', 18, 13);
  px(ctx, p.x + 2, p.y - 11, '#B87C44', 7, 13); // right side shade
  // Sloped cozy roof
  px(ctx, p.x - 12, p.y - 15, '#6A4121', 24, 4);
  px(ctx, p.x - 11, p.y - 14, '#A86C38', 22, 3);
  px(ctx, p.x - 9, p.y - 18, '#6A4121', 18, 4);
  px(ctx, p.x - 8, p.y - 17, '#BA7D47', 16, 3);
  // Green moss / leaf accent on roof
  px(ctx, p.x - 7, p.y - 18, '#77BD5E', 5, 2);
  px(ctx, p.x - 5, p.y - 19, '#93D677', 3, 1);
  // Arched cozy doorway with bedding peeking out
  px(ctx, p.x - 6, p.y - 7, '#4B2E19', 7, 9);
  px(ctx, p.x - 5, p.y - 8, '#4B2E19', 5, 2);
  px(ctx, p.x - 5, p.y, '#F3E5CC', 5, 2);
}

function drawWheelWithOptionalHamster(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState,
  hamsterInside: boolean
) {
  const c = isoToScreen(2.1, 2.2, 0);
  const isRainbow = state.equipped.toy === 'RAINBOW_WHEEL';
  const r = 14;
  const cx = c.x;
  const cy = c.y - 16;

  // Ground shadow & wooden A-frame stand base
  px(ctx, cx - 12, c.y + 1, 'rgba(110, 74, 42, 0.22)', 24, 4);
  px(ctx, cx - 11, c.y - 2, '#6A4121', 22, 4);
  px(ctx, cx - 10, c.y - 1, '#B47942', 20, 2);

  // Back support strut
  drawPixelLine(ctx, cx - 7, c.y - 2, cx, cy, '#7D4E26');
  drawPixelLine(ctx, cx + 7, c.y - 2, cx, cy, '#7D4E26');

  // Wheel back inner disk
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= r && dist >= r - 2.6) {
        let rimColor = '#C48850';
        if (isRainbow) {
          const ang = Math.atan2(dy, dx) + Math.PI + state.hamster.wheelAngle;
          const seg = Math.floor(((ang % (Math.PI * 2)) / (Math.PI * 2)) * 6);
          const rainbow = ['#F47B7B', '#F9AF69', '#F8DD6E', '#7CD4A0', '#7AC0F4', '#B499EB'];
          rimColor = rainbow[(seg + 6) % 6];
        }
        px(ctx, cx + dx, cy + dy, rimColor, 1, 1);
      } else if (dist > r && dist <= r + 1.1) {
        px(ctx, cx + dx, cy + dy, '#5E3A1E', 1, 1);
      } else if (dist < r - 2.6 && dist >= r - 4.5) {
        px(ctx, cx + dx, cy + dy, isRainbow ? '#FFF8EE' : '#F3E3CA', 1, 1);
      }
    }
  }

  // Rotating wheel spokes (behind hamster)
  for (let i = 0; i < 6; i++) {
    const a = state.hamster.wheelAngle + (i * Math.PI) / 3;
    const ex = cx + Math.cos(a) * (r - 3);
    const ey = cy + Math.sin(a) * (r - 3);
    drawPixelLine(
      ctx,
      cx,
      cy,
      ex,
      ey,
      isRainbow ? '#E8CBB1' : '#D5A776'
    );
  }

  // If hamster is running on wheel, render hamster inside the lower half of wheel!
  if (hamsterInside) {
    drawPixelHamsterAtScreen(ctx, cx, cy + 12, state, true);
  }

  // Center wooden hub nut & rainbow pennant charm
  px(ctx, cx - 2, cy - 2, '#6A4121', 4, 4);
  px(ctx, cx - 1, cy - 1, isRainbow ? '#FFE066' : '#E3B079', 2, 2);
}

function drawLitter(
  ctx: CanvasRenderingContext2D,
  item: LitterItem,
  hovered: boolean,
  isDirtyAlert: boolean,
  now: number
) {
  const p = isoToScreen(item.u, item.v, 0);

  if (hovered) {
    // Soft highlight ring under hovered litter
    px(ctx, p.x - 5, p.y - 1, '#FFE680', 10, 4);
  }

  if (item.kind === 'POOP') {
    // Little pixel brown poop pellet
    px(ctx, p.x - 3, p.y, 'rgba(90, 56, 30, 0.25)', 6, 2);
    px(ctx, p.x - 2, p.y - 3, '#5C3A21', 4, 3);
    px(ctx, p.x - 1, p.y - 4, '#5C3A21', 2, 1);
    px(ctx, p.x - 1, p.y - 2, '#855736', 2, 1);
  } else {
    // Striped sunflower seed shell (瓜子壳)
    px(ctx, p.x - 3, p.y, 'rgba(90, 56, 30, 0.22)', 6, 2);
    px(ctx, p.x - 3, p.y - 2, '#594638', 5, 2);
    px(ctx, p.x - 2, p.y - 3, '#D8CFC2', 3, 2);
    px(ctx, p.x - 1, p.y - 2, '#4A382C', 1, 1);
  }

  // Buzzing flies when cleanliness <= 40!
  if (isDirtyAlert) {
    for (let f = 0; f < 2; f++) {
      const t = now * 0.008 + f * 3.1 + item.u * 2;
      const fx = p.x + Math.round(Math.sin(t * 1.7) * 5);
      const fy = p.y - 7 + Math.round(Math.cos(t * 2.3) * 3);
      px(ctx, fx, fy, '#46372D', 1, 1);
      px(ctx, fx + (f === 0 ? 1 : -1), fy - 1, '#DCE6EE', 1, 1);
    }
  }
}

export function getHamsterDimensions(weight: number) {
  const fat = Math.max(0, Math.min(1, (weight - MIN_WEIGHT) / (MAX_WEIGHT - MIN_WEIGHT)));
  return {
    fat,
    rx: 6.2 + fat * 4.8, // 6.2px half-width (20g) -> 11.0px half-width (130g)
    ry: 7.4 + fat * 3.2, // 7.4px half-height (20g) -> 10.6px half-height (130g)
    mochiSpread: fat * 3.2, // puddles softly onto floor at higher weight!
    cheekBulge: fat * 2.4,
  };
}

function drawPixelHamsterAtScreen(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  state: RenderContextState,
  inWheel = false
) {
  const palette = BREED_PALETTES[state.breed];
  const { hamster, hunger, thirst, cleanliness, now } = state;
  const isHappy = hunger >= 60 && thirst >= 60 && cleanliness >= 60;
  const isNeglected = hunger < 30 || thirst < 30 || cleanliness <= 40;

  const { fat, rx, ry, mochiSpread, cheekBulge } = getHamsterDimensions(state.weight);

  // Combine gentle idle breathing with jelly squash & stretch spring
  const breath = Math.sin(now * 0.0042) * 0.038;
  const hopBounce =
    hamster.action === 'WALKING' || hamster.action === 'WHEEL'
      ? Math.abs(Math.sin(hamster.walkFrame * 0.5)) * 1.5
      : 0;

  const scaleY = Math.max(0.7, Math.min(1.25, hamster.squashY - breath));
  const scaleX = 1 + (1 - scaleY) * 0.85; // volume-preserving mochi squish!

  // Floor shadow
  if (!inWheel) {
    const shadowHalfW = Math.round((rx + mochiSpread * 0.7) * scaleX);
    px(
      ctx,
      sx - shadowHalfW,
      sy - 1,
      'rgba(105, 68, 36, 0.24)',
      shadowHalfW * 2,
      3
    );
  }

  const drawY = sy - hopBounce;
  const totalH = Math.ceil((ry * 2 + 5) * scaleY);
  const totalHalfW = Math.ceil((rx + mochiSpread + cheekBulge + 4) * scaleX);

  // Helper to evaluate logical mochi body SDF at unscaled coordinates (lx, ly)
  // where (0, 0) is bottom-center touching the bedding, and negative ly goes up.
  const bodyCenterY = -ry;
  const sampleBody = (lx: number, ly: number): 'NONE' | 'OUTLINE' | 'FUR' | 'SHADE' | 'HIGHLIGHT' | 'BELLY' | 'STRIPE' => {
    const ny = (ly - bodyCenterY) / ry; // -1 (top of head) to +1 (bottom on bedding)
    if (ny < -1.06 || ny > 1.04) return 'NONE';

    // Pear / rice-ball / mochi-pancake horizontal profile
    let widthFactor = 1.0;
    if (ny < -0.25) {
      // Narrower cute rounded head at top
      widthFactor = 0.78 + (ny + 0.25) * -0.08;
    } else if (ny >= -0.25 && ny <= 0.15) {
      // Chubby cheeks bulge!
      widthFactor = 0.92 + (cheekBulge / rx) * 0.48;
    } else {
      // Pear widening & mochi bottom spread onto bedding!
      const bottomProgress = (ny - 0.15) / 0.85;
      widthFactor = 0.96 + (mochiSpread / rx) * Math.sin(bottomProgress * Math.PI * 0.78);
    }

    // Flatten slightly at the very bottom row so it rests like soft mochi on bedding
    const yNorm = ny > 0.72 ? (ny - 0.72) / 0.32 : 0;
    const localRx = Math.max(2, rx * widthFactor * (1 - yNorm * yNorm * 0.24));
    const distSq = (lx / localRx) * (lx / localRx) + ny * ny * 0.94;

    if (distSq > 1.18) return 'NONE';
    if (distSq > 0.92 || ny > 0.94) return 'OUTLINE';

    // Inside silhouette! Determine coat vs cream-white belly vs dorsal stripes
    const bellyTopY = -ry * 0.55;
    const bellyWidth = localRx * (0.68 + fat * 0.08);
    const facingShift = hamster.facing * 0.6;
    const bx = lx - facingShift;

    // Cream white belly dome covering front lower half
    if (ly > bellyTopY && Math.abs(bx) < bellyWidth * Math.sin(Math.min(1, (ly - bellyTopY) / (ry * 1.25)) * Math.PI * 0.62 + 0.35)) {
      // Soft belly bottom shading
      if (ny > 0.78) return 'SHADE';
      return 'BELLY';
    }

    // Dorsal stripes on crown / upper back
    if (palette.stripeColor && ny < -0.35) {
      if (palette.stripeCount === 1 && Math.abs(lx + hamster.facing * 0.5) < 1.15) {
        return 'STRIPE';
      }
      if (palette.stripeCount === 3) {
        if (
          Math.abs(lx) < 1.0 ||
          Math.abs(lx - 2.8) < 0.85 ||
          Math.abs(lx + 2.8) < 0.85
        ) {
          return 'STRIPE';
        }
      }
    }

    // Soft top highlight & lower shade
    if (ny < -0.58 && lx * hamster.facing < 1) return 'HIGHLIGHT';
    if (ny > 0.65) return 'SHADE';
    return 'FUR';
  };

  // Rasterize pixel-snapped body using inverse squash/stretch
  for (let py = -totalH; py <= 1; py++) {
    for (let pxOff = -totalHalfW; pxOff <= totalHalfW; pxOff++) {
      const lx = pxOff / scaleX;
      const ly = py / scaleY;
      const cell = sampleBody(lx, ly);
      if (cell === 'NONE') continue;

      let color = palette.furMain;
      if (cell === 'OUTLINE') color = palette.outline;
      else if (cell === 'SHADE') color = palette.furShade;
      else if (cell === 'HIGHLIGHT') color = palette.furHighlight;
      else if (cell === 'BELLY') color = palette.bellyColor;
      else if (cell === 'STRIPE') color = palette.stripeColor ?? palette.furShade;

      px(ctx, sx + pxOff, drawY + py, color, 1, 1);
    }
  }

  // Ears (droop if neglected, perked up if happy/normal)
  const headTopY = Math.round(drawY - ry * 2 * scaleY);
  const earSpan = Math.round((rx * 0.56) * scaleX);
  const earDroop = isNeglected ? 3 : 0;

  for (const side of [-1, 1] as const) {
    const ex = sx + side * earSpan;
    const ey = headTopY + 1 + earDroop;
    if (isNeglected) {
      // Drooping sad ear angled outward-down
      px(ctx, ex + side, ey, palette.outline, 4, 3);
      px(ctx, ex + side, ey + 1, palette.earOuter, 3, 2);
      px(ctx, ex + side * 2, ey + 1, palette.earInner, 1, 1);
    } else {
      // Cute round perky ear with pink inner ear
      px(ctx, ex - 2, ey - 2, palette.outline, 4, 4);
      px(ctx, ex - 1, ey - 1, palette.earOuter, 2, 3);
      px(ctx, ex - 1, ey, palette.earInner, 2, 2);
    }
  }

  // Face coordinates (transformed by scaleX/scaleY)
  const faceCenterX = Math.round(sx + hamster.facing * 1);
  const eyeY = Math.round(drawY - ry * 1.28 * scaleY);
  const eyeSpread = Math.max(3, Math.round((2.6 + fat * 1.0) * scaleX));
  const isBlinking = now < hamster.blinkUntil;

  // Rosy pixel cheeks
  px(ctx, faceCenterX - eyeSpread - 2, eyeY + 2, palette.blush, 2, 1);
  px(ctx, faceCenterX + eyeSpread + 1, eyeY + 2, palette.blush, 2, 1);

  // Eyes (beady bean eyes, happy squint when petted, teary droop when neglected)
  if (hamster.action === 'PETTED') {
    // Happy curved ^ ^ eyes
    px(ctx, faceCenterX - eyeSpread - 1, eyeY, palette.eye, 2, 1);
    px(ctx, faceCenterX - eyeSpread, eyeY - 1, palette.eye, 1, 1);
    px(ctx, faceCenterX + eyeSpread, eyeY, palette.eye, 2, 1);
    px(ctx, faceCenterX + eyeSpread, eyeY - 1, palette.eye, 1, 1);
  } else if (isNeglected) {
    // Sad droopy eyes + tiny tear
    px(ctx, faceCenterX - eyeSpread - 1, eyeY + 1, palette.eye, 2, 1);
    px(ctx, faceCenterX - eyeSpread, eyeY, palette.eye, 1, 1);
    px(ctx, faceCenterX + eyeSpread, eyeY + 1, palette.eye, 2, 1);
    px(ctx, faceCenterX + eyeSpread, eyeY, palette.eye, 1, 1);
    px(ctx, faceCenterX - eyeSpread - 1, eyeY + 2, '#7AC8F5', 1, 1);
  } else if (isBlinking) {
    px(ctx, faceCenterX - eyeSpread - 1, eyeY + 1, palette.eye, 2, 1);
    px(ctx, faceCenterX + eyeSpread, eyeY + 1, palette.eye, 2, 1);
  } else {
    // Sparkling bean eyes (豆豆眼)
    px(ctx, faceCenterX - eyeSpread - 1, eyeY, palette.eye, 2, 2);
    px(ctx, faceCenterX - eyeSpread - 1, eyeY, '#FFFFFF', 1, 1);
    px(ctx, faceCenterX + eyeSpread, eyeY, palette.eye, 2, 2);
    px(ctx, faceCenterX + eyeSpread, eyeY, '#FFFFFF', 1, 1);
  }

  // Tiny pink nose & cute 'w' mouth
  px(ctx, faceCenterX, eyeY + 2, palette.nose, 2, 1);
  if (isNeglected) {
    px(ctx, faceCenterX, eyeY + 4, palette.outline, 2, 1);
  } else {
    px(ctx, faceCenterX - 1, eyeY + 3, palette.outline, 1, 1);
    px(ctx, faceCenterX + 1, eyeY + 3, palette.outline, 1, 1);
    if (hamster.action === 'EATING' && Math.floor(now / 130) % 2 === 0) {
      // Munching open mouth!
      px(ctx, faceCenterX, eyeY + 4, '#EA7C8C', 1, 1);
    }
  }

  // Tiny front paws (短小爪子)
  const pawY = Math.round(drawY - ry * 0.62 * scaleY);
  if (hamster.action === 'EATING') {
    // Holding a golden sunflower seed up to mouth!
    px(ctx, faceCenterX - 2, pawY - 1, palette.earInner, 2, 2);
    px(ctx, faceCenterX + 1, pawY - 1, palette.earInner, 2, 2);
    px(ctx, faceCenterX, pawY - 2, '#6A5240', 2, 2);
    px(ctx, faceCenterX, pawY - 1, '#F3D89A', 1, 1);
  } else if (hamster.action === 'DRINKING') {
    // Reaching paws toward bottle spout
    px(ctx, faceCenterX - 2, pawY - 2, palette.earInner, 2, 2);
    px(ctx, faceCenterX + 1, pawY - 2, palette.earInner, 2, 2);
  } else {
    // Resting tiny paws tucked on white belly
    const pawSpread = Math.max(2, Math.round(2.5 + fat * 1.4));
    px(ctx, faceCenterX - pawSpread, pawY, palette.earInner, 2, 2);
    px(ctx, faceCenterX + pawSpread - 1, pawY, palette.earInner, 2, 2);
  }

  // Tiny hind feet at bottom (alternating when walking or running on wheel)
  const footSpread = Math.max(3, Math.round((rx * 0.45) * scaleX));
  const stepOffset =
    hamster.action === 'WALKING' || hamster.action === 'WHEEL'
      ? Math.round(Math.sin(hamster.walkFrame) * 1.5)
      : 0;
  px(ctx, sx - footSpread - 1, drawY - 1 + stepOffset, palette.earInner, 3, 2);
  px(ctx, sx + footSpread - 1, drawY - 1 - stepOffset, palette.earInner, 3, 2);

  // Healthy Happy State: Twinkling coat sheen sparkles (亮晶晶光泽)!
  if (isHappy) {
    const twinkle1 = Math.floor(now / 320) % 4;
    if (twinkle1 === 0 || twinkle1 === 1) {
      const sp1 = { x: sx - Math.round(rx * 0.55), y: headTopY + 3 };
      px(ctx, sp1.x, sp1.y, '#FFFDF0', 1, 1);
      px(ctx, sp1.x - 1, sp1.y, '#FFE57F', 1, 1);
      px(ctx, sp1.x + 1, sp1.y, '#FFE57F', 1, 1);
      px(ctx, sp1.x, sp1.y - 1, '#FFE57F', 1, 1);
      px(ctx, sp1.x, sp1.y + 1, '#FFE57F', 1, 1);
    }
    if (twinkle1 === 2 || twinkle1 === 3) {
      const sp2 = { x: sx + Math.round(rx * 0.65), y: Math.round(drawY - ry * 0.9) };
      px(ctx, sp2.x, sp2.y, '#FFFDF0', 1, 1);
      px(ctx, sp2.x - 1, sp2.y, '#FFE57F', 1, 1);
      px(ctx, sp2.x + 1, sp2.y, '#FFE57F', 1, 1);
    }
  }
}

function drawFloatingFeedback(ctx: CanvasRenderingContext2D, item: FloatingFeedback, now: number) {
  const age = now - item.createdAt;
  const progress = Math.min(1, age / 1400);
  const p = isoToScreen(item.u, item.v, item.z + progress * 18);

  if (item.kind === 'HEART') {
    // 5x5 cute pixel heart
    const x = p.x - 2;
    const y = p.y - 2;
    px(ctx, x, y, '#FF6B8B', 2, 1);
    px(ctx, x + 3, y, '#FF6B8B', 2, 1);
    px(ctx, x, y + 1, '#FF6B8B', 5, 2);
    px(ctx, x + 1, y + 3, '#FF6B8B', 3, 1);
    px(ctx, x + 2, y + 4, '#FF6B8B', 1, 1);
    return;
  }

  if (item.kind === 'FLOWER') {
    // 5x5 cute pixel blossom
    const x = p.x;
    const y = p.y;
    px(ctx, x - 1, y - 2, '#FF9EBB', 2, 1);
    px(ctx, x - 1, y + 2, '#FF9EBB', 2, 1);
    px(ctx, x - 2, y - 1, '#FF9EBB', 1, 2);
    px(ctx, x + 2, y - 1, '#FF9EBB', 1, 2);
    px(ctx, x - 1, y - 1, '#FFE26A', 2, 2);
    return;
  }

  if (item.kind === 'COIN') {
    // Pixel coin + label
    px(ctx, p.x - 8, p.y - 4, '#8B5E1A', 5, 6);
    px(ctx, p.x - 7, p.y - 3, '#FFD447', 3, 4);
    ctx.font = 'bold 7px "DotGothic16", monospace';
    ctx.fillStyle = '#6A3E14';
    ctx.fillText(item.text, p.x - 1, p.y + 2);
    ctx.fillStyle = '#FFD447';
    ctx.fillText(item.text, p.x - 2, p.y + 1);
    return;
  }

  // Pixel text feedback
  ctx.font = 'bold 7px "DotGothic16", sans-serif';
  ctx.fillStyle = '#5A371C';
  ctx.fillText(item.text, p.x - 8, p.y + 1);
  ctx.fillStyle = item.color;
  ctx.fillText(item.text, p.x - 9, p.y);
}

export function getHamsterScreenBounds(state: RenderContextState): ScreenBounds {
  const pos =
    state.hamster.action === 'WHEEL'
      ? isoToScreen(2.1, 2.2, 4)
      : isoToScreen(state.hamster.u, state.hamster.v, 0);
  const { rx, ry, mochiSpread } = getHamsterDimensions(state.weight);
  const halfW = Math.ceil(rx + mochiSpread + 6);
  const h = Math.ceil(ry * 2 + 8);
  return {
    x: pos.x - halfW,
    y: pos.y - h,
    w: halfW * 2,
    h: h + 4,
  };
}

export function renderMansionScene(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState
) {
  ctx.imageSmoothingEnabled = false;
  drawIsometricRoomShell(ctx, state.equipped, state.now);
  drawWaterBottle(ctx, state.equipped);
  drawEcoProps(ctx);

  const isDirtyAlert = state.cleanliness <= 40;
  const hamsterInWheel = state.hamster.action === 'WHEEL';

  // Depth-sort floor entities by (u + v)
  type Drawable = { depth: number; draw: () => void };
  const drawables: Drawable[] = [];

  drawables.push({
    depth: 2.1 + 2.2,
    draw: () => drawWheelWithOptionalHamster(ctx, state, hamsterInWheel),
  });

  drawables.push({
    depth: 1.9 + 7.3,
    draw: () => drawFloorToy(ctx, state.equipped),
  });

  drawables.push({
    depth: 7.4 + 6.8,
    draw: () => drawFoodBowl(ctx),
  });

  for (const item of state.litter) {
    drawables.push({
      depth: item.u + item.v,
      draw: () =>
        drawLitter(
          ctx,
          item,
          state.hoveredLitterId === item.id,
          isDirtyAlert,
          state.now
        ),
    });
  }

  if (!hamsterInWheel) {
    drawables.push({
      depth: state.hamster.u + state.hamster.v,
      draw: () => {
        const p = isoToScreen(state.hamster.u, state.hamster.v, 0);
        drawPixelHamsterAtScreen(ctx, p.x, p.y, state, false);
        if (state.hoveredHamster) {
          // Subtle warm pixel cursor brackets around hamster on hover
          const b = getHamsterScreenBounds(state);
          px(ctx, b.x, b.y, '#FFF7D6', 3, 1);
          px(ctx, b.x, b.y, '#FFF7D6', 1, 3);
          px(ctx, b.x + b.w - 3, b.y, '#FFF7D6', 3, 1);
          px(ctx, b.x + b.w - 1, b.y, '#FFF7D6', 1, 3);
        }
      },
    });
  }

  drawables.sort((a, b) => a.depth - b.depth);
  for (const d of drawables) {
    d.draw();
  }

  // Render floating hearts, flowers, coins & feedback text on top
  for (const fb of state.feedbacks) {
    drawFloatingFeedback(ctx, fb, state.now);
  }
}

/**
 * Draw a standalone crisp pixel hamster preview for the Adoption Modal breed selector cards.
 */
export function renderHamsterPortrait(
  ctx: CanvasRenderingContext2D,
  breed: HamsterBreedId,
  weight: number,
  now: number
) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  const mockState: RenderContextState = {
    breed,
    weight,
    hunger: 80,
    thirst: 80,
    cleanliness: 100,
    equipped: {
      wallpaper: 'WARM_APRICOT',
      bottle: 'CLASSIC_CLEAR',
      toy: 'WOOD_HOUSE',
    },
    litter: [],
    hamster: {
      u: 5,
      v: 5,
      targetU: 5,
      targetV: 5,
      facing: 1,
      action: 'IDLE',
      actionUntil: 0,
      walkFrame: 0,
      squashY: 1,
      squashVel: 0,
      wheelAngle: 0,
      lastHappyParticleAt: 0,
      nextIdleDecisionAt: 0,
      blinkUntil: 0,
      nextBlinkAt: now + 3000,
    },
    feedbacks: [],
    hoveredLitterId: null,
    hoveredHamster: false,
    now,
  };

  drawPixelHamsterAtScreen(
    ctx,
    Math.floor(ctx.canvas.width / 2),
    Math.floor(ctx.canvas.height * 0.82),
    mockState,
    false
  );
}
