import {
  BREED_PALETTES,
  EquippedDecor,
  FloatingFeedback,
  HamsterAction,
  HamsterBreedId,
  LitterItem,
  MAX_WEIGHT,
  MIN_WEIGHT,
  SnackId,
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
  facing: 1 | -1;
  action: HamsterAction;
  actionUntil: number;
  walkFrame: number;
  squashY: number;
  squashVel: number;
  wheelAngle: number;
  lastHappyParticleAt: number;
  lastRoutineParticleAt: number;
  nextIdleDecisionAt: number;
  nextRoutineAt: number;
  blinkUntil: number;
  nextBlinkAt: number;
  wheelPaused?: boolean;
  wheelTapCount?: number;
  wheelTapImpulse?: number;
  rainbowStarsUntil?: number;
  eatingSnack?: SnackId;
  eatStartedAt?: number;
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
  sweetBuffActive?: boolean;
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

function getWallpaperColors(wallpaper: EquippedDecor['wallpaper']) {
  switch (wallpaper) {
    case 'SAKURA_PINK':
      return {
        leftBase: '#F6CFD9',
        leftShade: '#EBBBC8',
        rightBase: '#FCE0E7',
        rightShade: '#F4CED8',
        wainscotLeft: '#D999AB',
        wainscotRight: '#E7ACB9',
        trimLeft: '#BA788B',
        trimRight: '#C8899B',
      };
    case 'MINT_FOREST':
      return {
        leftBase: '#CEE9D9',
        leftShade: '#BFE0CD',
        rightBase: '#DDF2E6',
        rightShade: '#CEE8DA',
        wainscotLeft: '#8AB89D',
        wainscotRight: '#9CC7AE',
        trimLeft: '#67947A',
        trimRight: '#78A68B',
      };
    case 'STARRY_NIGHT':
      return {
        leftBase: '#3E3E66',
        leftShade: '#36365A',
        rightBase: '#4A4974',
        rightShade: '#42416A',
        wainscotLeft: '#6C546E',
        wainscotRight: '#7D6380',
        trimLeft: '#533E56',
        trimRight: '#624C65',
      };
    case 'WARM_APRICOT':
    default:
      return {
        leftBase: '#F6DFC0',
        leftShade: '#ECD0AA',
        rightBase: '#FCEAD0',
        rightShade: '#F4DCB8',
        wainscotLeft: '#D9A773',
        wainscotRight: '#E5B886',
        trimLeft: '#A66E3A',
        trimRight: '#B97E47',
      };
  }
}

function drawFloorBedding(ctx: CanvasRenderingContext2D, bedding: EquippedDecor['bedding']) {
  let baseColor = '#F3E6CE';
  if (bedding === 'MARSHMALLOW_PINK') baseColor = '#FCE6EE';
  else if (bedding === 'MEADOW_GRASS') baseColor = '#BBE084';
  else if (bedding === 'PICNIC_BLANKET') baseColor = '#F3E6CE';

  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, 0, 0),
      isoToScreen(ROOM_SIZE, 0, 0),
      isoToScreen(ROOM_SIZE, ROOM_SIZE, 0),
      isoToScreen(0, ROOM_SIZE, 0),
    ],
    baseColor
  );

  // Bedding surface texture
  for (let gu = 0.6; gu < 9.5; gu += 0.92) {
    for (let gv = 0.6; gv < 9.5; gv += 0.92) {
      const hash = Math.sin(gu * 12.9898 + gv * 78.233) * 43758.5453;
      const frac = hash - Math.floor(hash);
      const p = isoToScreen(gu + (frac - 0.5) * 0.4, gv + (frac - 0.5) * 0.4, 0);

      if (bedding === 'MARSHMALLOW_PINK') {
        if (frac > 0.58) {
          px(ctx, p.x, p.y, '#F4BDD0', 2, 1);
          px(ctx, p.x + 1, p.y - 1, '#FFF8FB', 2, 1);
        } else if (frac < 0.28) {
          px(ctx, p.x, p.y, '#E8ADC2', 2, 1);
        }
      } else if (bedding === 'MEADOW_GRASS') {
        if (frac > 0.68) {
          px(ctx, p.x, p.y, '#9CC65E', 2, 1);
          px(ctx, p.x + 1, p.y - 1, '#D3EF9E', 1, 1);
        } else if (frac < 0.14) {
          // Tiny white & yellow pixel daisy
          px(ctx, p.x, p.y, '#FFFDF2', 2, 2);
          px(ctx, p.x, p.y, '#F7CB45', 1, 1);
        } else if (frac < 0.34) {
          px(ctx, p.x, p.y, '#92BA56', 2, 1);
        }
      } else {
        // Oat wood shavings (also base around picnic blanket)
        if (frac > 0.62) {
          px(ctx, p.x, p.y, '#E4D0AE', 2, 1);
          px(ctx, p.x + 1, p.y - 1, '#FBF3E4', 2, 1);
        } else if (frac < 0.3) {
          px(ctx, p.x, p.y, '#D9C098', 2, 1);
        }
      }
    }
  }

  // Gingham Picnic Blanket in center when PICNIC_BLANKET equipped
  if (bedding === 'PICNIC_BLANKET') {
    const u0 = 2.6;
    const v0 = 2.8;
    const cols = 6;
    const rows = 6;
    const step = 0.85;

    // Fringe border shadow
    fillIsoQuad(
      ctx,
      [
        isoToScreen(u0 - 0.15, v0 - 0.15, 0),
        isoToScreen(u0 + cols * step + 0.15, v0 - 0.15, 0),
        isoToScreen(u0 + cols * step + 0.15, v0 + rows * step + 0.15, 0),
        isoToScreen(u0 - 0.15, v0 + rows * step + 0.15, 0),
      ],
      '#E8C79B'
    );

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isEven = (r + c) % 2 === 0;
        const color = isEven ? '#F1927A' : r % 2 === 0 ? '#FFF6E6' : '#F8C4AF';
        fillIsoQuad(
          ctx,
          [
            isoToScreen(u0 + c * step, v0 + r * step, 0),
            isoToScreen(u0 + (c + 1) * step, v0 + r * step, 0),
            isoToScreen(u0 + (c + 1) * step, v0 + (r + 1) * step, 0),
            isoToScreen(u0 + c * step, v0 + (r + 1) * step, 0),
          ],
          color
        );
      }
    }
  }
}

function drawSunlitWindowAndBeams(
  ctx: CanvasRenderingContext2D,
  wallpaper: EquippedDecor['wallpaper'],
  now: number
) {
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
    wallpaper === 'STARRY_NIGHT' ? '#6D5244' : '#9E6633'
  );

  if (wallpaper === 'STARRY_NIGHT') {
    // Deep starry night sky outside window
    fillIsoQuad(
      ctx,
      [
        isoToScreen(0, vStart, zBot),
        isoToScreen(0, vEnd, zBot),
        isoToScreen(0, vEnd, zTop),
        isoToScreen(0, vStart, zTop),
      ],
      '#1F2447'
    );
    fillIsoQuad(
      ctx,
      [
        isoToScreen(0, vStart, zBot + 16),
        isoToScreen(0, vEnd, zBot + 16),
        isoToScreen(0, vEnd, zTop),
        isoToScreen(0, vStart, zTop),
      ],
      '#161A36'
    );
    // Distant dark hill silhouette
    fillIsoQuad(
      ctx,
      [
        isoToScreen(0, vStart, zBot),
        isoToScreen(0, vEnd, zBot),
        isoToScreen(0, vEnd, zBot + 7),
        isoToScreen(0, vStart, zBot + 5),
      ],
      '#2B3757'
    );
    // Crescent moon & twinkling stars
    const moon = isoToScreen(0, 3.8, 47);
    px(ctx, moon.x - 2, moon.y - 2, '#FFE688', 4, 4);
    px(ctx, moon.x, moon.y - 2, '#161A36', 2, 3);
    const starCoords = [
      { v: 5.5, z: 50 },
      { v: 6.4, z: 42 },
      { v: 4.6, z: 36 },
      { v: 6.7, z: 52 },
    ];
    starCoords.forEach((s, idx) => {
      const sp = isoToScreen(0, s.v, s.z);
      const twinkle = Math.floor(now / 450 + idx) % 2 === 0;
      px(ctx, sp.x, sp.y, twinkle ? '#FFF7C2' : '#9EB4E8', 1, 1);
    });
  } else if (wallpaper === 'MINT_FOREST') {
    // Crisp morning sky + lush layered forest trees outside window
    fillIsoQuad(
      ctx,
      [
        isoToScreen(0, vStart, zBot),
        isoToScreen(0, vEnd, zBot),
        isoToScreen(0, vEnd, zTop),
        isoToScreen(0, vStart, zTop),
      ],
      '#DDF5EC'
    );
    fillIsoQuad(
      ctx,
      [
        isoToScreen(0, vStart, zBot),
        isoToScreen(0, vEnd, zBot),
        isoToScreen(0, vEnd, zBot + 15),
        isoToScreen(0, vStart, zBot + 13),
      ],
      '#69A86A'
    );
    // Pine tree peaks
    for (let tv = 3.1; tv <= 6.8; tv += 1.2) {
      const base = isoToScreen(0, tv, zBot + 14);
      px(ctx, base.x - 2, base.y - 5, '#4A8752', 5, 6);
      px(ctx, base.x - 1, base.y - 8, '#589B5F', 3, 4);
      px(ctx, base.x, base.y - 10, '#78BA77', 1, 2);
    }
  } else if (wallpaper === 'SAKURA_PINK') {
    // Soft pastel spring blossom view
    fillIsoQuad(
      ctx,
      [
        isoToScreen(0, vStart, zBot),
        isoToScreen(0, vEnd, zBot),
        isoToScreen(0, vEnd, zTop),
        isoToScreen(0, vStart, zTop),
      ],
      '#FFF1E6'
    );
    fillIsoQuad(
      ctx,
      [
        isoToScreen(0, vStart, zBot + 15),
        isoToScreen(0, vEnd, zBot + 15),
        isoToScreen(0, vEnd, zTop),
        isoToScreen(0, vStart, zTop),
      ],
      '#FFE3EC'
    );
    fillIsoQuad(
      ctx,
      [
        isoToScreen(0, vStart, zBot),
        isoToScreen(0, vEnd, zBot),
        isoToScreen(0, vEnd, zBot + 10),
        isoToScreen(0, vStart, zBot + 7),
      ],
      '#F2A8BD'
    );
  } else {
    // Warm sunlit sky + garden outside window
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
  }

  // Window mullions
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
    wallpaper === 'STARRY_NIGHT' ? '#8B6B56' : '#C98E55'
  );

  // Diagonal Sun/Moonlight Beam across floor
  const beamFloorColor =
    wallpaper === 'STARRY_NIGHT'
      ? 'rgba(176, 206, 255, 0.16)'
      : wallpaper === 'MINT_FOREST'
      ? 'rgba(232, 255, 198, 0.24)'
      : 'rgba(255, 225, 118, 0.28)';

  const beamAirColor =
    wallpaper === 'STARRY_NIGHT'
      ? 'rgba(176, 206, 255, 0.08)'
      : 'rgba(255, 232, 138, 0.11)';

  fillIsoQuad(
    ctx,
    [
      isoToScreen(0.2, vStart + 0.2, 0),
      isoToScreen(0.2, vEnd - 0.2, 0),
      isoToScreen(6.5, vEnd + 0.9, 0),
      isoToScreen(6.5, vStart + 1.1, 0),
    ],
    beamFloorColor
  );

  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, vStart, zBot),
      isoToScreen(0, vEnd, zBot),
      isoToScreen(6.5, vEnd + 0.9, 0),
      isoToScreen(6.5, vStart + 1.1, 0),
    ],
    beamAirColor
  );

  // Drifting dust motes
  for (let i = 0; i < 6; i++) {
    const phase = now * 0.0008 + i * 1.3;
    const mu = 1.4 + ((i * 1.1 + Math.sin(phase) * 0.4) % 4.5);
    const mv = 3.2 + ((i * 0.9 + Math.cos(phase * 0.8) * 0.4) % 4.2);
    const mz = 4 + ((i * 5 + Math.sin(phase * 1.4) * 3 + 12) % 18);
    const mp = isoToScreen(mu, mv, mz);
    px(
      ctx,
      mp.x,
      mp.y,
      wallpaper === 'STARRY_NIGHT' ? 'rgba(255, 240, 175, 0.85)' : 'rgba(255, 248, 195, 0.8)',
      1,
      1
    );
  }
}

function drawStarryStringLights(ctx: CanvasRenderingContext2D, now: number) {
  const bulbColors = ['#FFE270', '#FF9EB5', '#8AE6C2', '#8CD2FF'];
  // Left wall draped cord (v = 0.6..9.4, z ~ 64..69)
  for (let i = 0; i <= 8; i++) {
    const v = 0.8 + i * 1.05;
    const sag = Math.sin((i / 8) * Math.PI) * 5;
    const p = isoToScreen(0, v, 69 - sag);
    if (i < 8) {
      const nv = 0.8 + (i + 1) * 1.05;
      const nsag = Math.sin(((i + 1) / 8) * Math.PI) * 5;
      const np = isoToScreen(0, nv, 69 - nsag);
      drawPixelLine(ctx, p.x, p.y, np.x, np.y, '#7B749C');
    }
    const lit = Math.floor(now / 380 + i) % 3 !== 0;
    const col = bulbColors[i % bulbColors.length];
    if (lit) {
      px(ctx, p.x - 1, p.y + 1, 'rgba(255, 236, 150, 0.32)', 3, 3);
      px(ctx, p.x, p.y + 1, col, 2, 2);
    } else {
      px(ctx, p.x, p.y + 1, '#988FB8', 1, 2);
    }
  }

  // Right wall draped cord (u = 0.8..9.2, z ~ 64..69)
  for (let i = 0; i <= 8; i++) {
    const u = 0.8 + i * 1.05;
    const sag = Math.sin((i / 8) * Math.PI) * 5;
    const p = isoToScreen(u, 0, 69 - sag);
    if (i < 8) {
      const nu = 0.8 + (i + 1) * 1.05;
      const nsag = Math.sin(((i + 1) / 8) * Math.PI) * 5;
      const np = isoToScreen(nu, 0, 69 - nsag);
      drawPixelLine(ctx, p.x, p.y, np.x, np.y, '#7B749C');
    }
    const lit = Math.floor(now / 380 + i + 1) % 3 !== 0;
    const col = bulbColors[(i + 2) % bulbColors.length];
    if (lit) {
      px(ctx, p.x - 1, p.y + 1, 'rgba(255, 236, 150, 0.32)', 3, 3);
      px(ctx, p.x, p.y + 1, col, 2, 2);
    } else {
      px(ctx, p.x, p.y + 1, '#988FB8', 1, 2);
    }
  }
}

function drawIsometricRoomShell(
  ctx: CanvasRenderingContext2D,
  equipped: EquippedDecor,
  now: number
) {
  // Backdrop
  ctx.fillStyle = '#F4EAD8';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Ground shadow under 2.5D box
  const shadowPts = [
    isoToScreen(0, 0, -21),
    isoToScreen(ROOM_SIZE + 0.4, 0, -21),
    isoToScreen(ROOM_SIZE + 0.4, ROOM_SIZE + 0.4, -21),
    isoToScreen(0, ROOM_SIZE + 0.4, -21),
  ];
  fillIsoQuad(ctx, shadowPts, 'rgba(130, 88, 48, 0.14)');

  const wp = getWallpaperColors(equipped.wallpaper);

  // Left interior wall
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, 0, 0),
      isoToScreen(0, ROOM_SIZE, 0),
      isoToScreen(0, ROOM_SIZE, WALL_H),
      isoToScreen(0, 0, WALL_H),
    ],
    wp.leftBase
  );

  // Right interior wall
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, 0, 0),
      isoToScreen(ROOM_SIZE, 0, 0),
      isoToScreen(ROOM_SIZE, 0, WALL_H),
      isoToScreen(0, 0, WALL_H),
    ],
    wp.rightBase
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
      wp.leftShade
    );
    fillIsoQuad(
      ctx,
      [
        isoToScreen(i, 0, 12),
        isoToScreen(i + 1, 0, 12),
        isoToScreen(i + 1, 0, WALL_H - 4),
        isoToScreen(i, 0, WALL_H - 4),
      ],
      wp.rightShade
    );
  }

  // Sakura petals on wall
  if (equipped.wallpaper === 'SAKURA_PINK') {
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

  // Wainscoting / baseboard
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, 0, 0),
      isoToScreen(0, ROOM_SIZE, 0),
      isoToScreen(0, ROOM_SIZE, 11),
      isoToScreen(0, 0, 11),
    ],
    wp.wainscotLeft
  );
  fillIsoQuad(
    ctx,
    [
      isoToScreen(0, 0, 0),
      isoToScreen(ROOM_SIZE, 0, 0),
      isoToScreen(ROOM_SIZE, 0, 11),
      isoToScreen(0, 0, 11),
    ],
    wp.wainscotRight
  );

  const bl0 = isoToScreen(0, 0, 11);
  const bl1 = isoToScreen(0, ROOM_SIZE, 11);
  const br1 = isoToScreen(ROOM_SIZE, 0, 11);
  drawPixelLine(ctx, bl0.x, bl0.y, bl1.x, bl1.y, wp.trimLeft);
  drawPixelLine(ctx, bl0.x, bl0.y, br1.x, br1.y, wp.trimRight);

  // Corner wood beam
  const c0 = isoToScreen(0, 0, 0);
  const cTop = isoToScreen(0, 0, WALL_H);
  px(
    ctx,
    c0.x - 1,
    cTop.y,
    equipped.wallpaper === 'STARRY_NIGHT' ? '#6D546F' : '#C28952',
    2,
    WALL_H
  );

  // Floor bedding
  drawFloorBedding(ctx, equipped.bedding);

  // Window & Sun/Moon Beams
  drawSunlitWindowAndBeams(ctx, equipped.wallpaper, now);

  // Right Wall Decor
  drawRightWallDecor(ctx);

  // Starry night fairy string lights on top of walls
  if (equipped.wallpaper === 'STARRY_NIGHT') {
    drawStarryStringLights(ctx, now);
  }

  // Outer Honey-Wood Diorama Cutaway Frame
  const fL = isoToScreen(0, ROOM_SIZE, 0);
  const fC = isoToScreen(ROOM_SIZE, ROOM_SIZE, 0);
  const fR = isoToScreen(ROOM_SIZE, 0, 0);
  const baseDepth = 14;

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
  fillIsoQuad(
    ctx,
    [
      { x: fL.x, y: fL.y },
      { x: fC.x, y: fC.y },
      { x: fC.x, y: fC.y + 4 },
      { x: fL.x, y: fL.y + 4 },
    ],
    equipped.bedding === 'MEADOW_GRASS'
      ? '#8FB856'
      : equipped.bedding === 'MARSHMALLOW_PINK'
      ? '#E5B4C6'
      : '#DCC59E'
  );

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
    equipped.bedding === 'MEADOW_GRASS'
      ? '#A3CA66'
      : equipped.bedding === 'MARSHMALLOW_PINK'
      ? '#F2C7D7'
      : '#E8D4B2'
  );

  const tB = isoToScreen(0, 0, WALL_H);
  const tL = isoToScreen(0, ROOM_SIZE, WALL_H);
  const tR = isoToScreen(ROOM_SIZE, 0, WALL_H);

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

  drawPixelLine(ctx, tB.x, tB.y - 4, tL.x - 4, tL.y - 2, '#5C3719');
  drawPixelLine(ctx, tB.x, tB.y - 4, tR.x + 4, tR.y - 2, '#5C3719');
  drawPixelLine(ctx, tL.x - 4, tL.y - 2, fL.x - 4, fL.y + baseDepth - 2, '#5C3719');
  drawPixelLine(ctx, tR.x + 4, tR.y - 2, fR.x + 4, fR.y + baseDepth - 2, '#5C3719');
  drawPixelLine(ctx, fL.x - 4, fL.y + baseDepth - 2, fC.x, fC.y + baseDepth, '#5C3719');
  drawPixelLine(ctx, fC.x, fC.y + baseDepth, fR.x + 4, fR.y + baseDepth - 2, '#5C3719');
}

function drawRightWallDecor(ctx: CanvasRenderingContext2D) {
  // Sunflower frame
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
  const sf = isoToScreen(2.5, 0, 49);
  px(ctx, sf.x - 1, sf.y - 2, '#F7BE38', 3, 3);
  px(ctx, sf.x, sf.y - 1, '#754621', 1, 1);
  px(ctx, sf.x, sf.y + 1, '#6CA955', 1, 3);

  // Wall plant shelf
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
  const pot = isoToScreen(8.1, 0.35, 43);
  px(ctx, pot.x - 3, pot.y - 4, '#C86D44', 6, 4);
  px(ctx, pot.x - 4, pot.y - 5, '#DF8358', 8, 2);
  px(ctx, pot.x - 4, pot.y - 8, '#66A854', 3, 3);
  px(ctx, pot.x - 1, pot.y - 10, '#80C468', 3, 4);
  px(ctx, pot.x + 2, pot.y - 8, '#66A854', 3, 3);
  px(ctx, pot.x + 3, pot.y - 3, '#589747', 2, 4);
}

function drawWaterBottle(ctx: CanvasRenderingContext2D, equipped: EquippedDecor) {
  const p = isoToScreen(5.4, 0.45, 14);

  // Wooden wall holder bracket
  px(ctx, p.x - 5, p.y - 15, '#8A572A', 10, 3);

  if (equipped.bottle === 'CARROT') {
    px(ctx, p.x - 3, p.y - 28, '#5CA94A', 2, 4);
    px(ctx, p.x - 1, p.y - 30, '#78C762', 2, 6);
    px(ctx, p.x + 1, p.y - 28, '#5CA94A', 2, 4);
    px(ctx, p.x - 4, p.y - 24, '#6B3E1C', 8, 16);
    px(ctx, p.x - 3, p.y - 23, '#F58534', 6, 14);
    px(ctx, p.x - 2, p.y - 22, '#FFA95E', 2, 11);
    px(ctx, p.x + 1, p.y - 19, '#D9631B', 2, 1);
    px(ctx, p.x, p.y - 15, '#D9631B', 2, 1);
    px(ctx, p.x - 2, p.y - 8, '#6B3E1C', 4, 2);
    px(ctx, p.x - 1, p.y - 8, '#F58534', 2, 2);
  } else if (equipped.bottle === 'STRAWBERRY') {
    // Leafy green calyx cap
    px(ctx, p.x - 4, p.y - 27, '#58A84C', 8, 3);
    px(ctx, p.x - 2, p.y - 29, '#77C968', 4, 2);
    // Plump red strawberry body
    px(ctx, p.x - 5, p.y - 24, '#6E3238', 10, 13);
    px(ctx, p.x - 4, p.y - 11, '#6E3238', 8, 3);
    px(ctx, p.x - 2, p.y - 8, '#6E3238', 4, 2);
    px(ctx, p.x - 4, p.y - 23, '#EB5869', 8, 12);
    px(ctx, p.x - 3, p.y - 11, '#EB5869', 6, 3);
    px(ctx, p.x - 1, p.y - 8, '#EB5869', 2, 1);
    // Highlight & golden seeds
    px(ctx, p.x - 3, p.y - 22, '#FF8F9C', 2, 6);
    px(ctx, p.x + 1, p.y - 20, '#FFE384', 1, 1);
    px(ctx, p.x - 1, p.y - 17, '#FFE384', 1, 1);
    px(ctx, p.x + 2, p.y - 14, '#FFE384', 1, 1);
    px(ctx, p.x - 2, p.y - 12, '#FFE384', 1, 1);
  } else if (equipped.bottle === 'HONEY_BEAR') {
    // Cute bear ears on top
    px(ctx, p.x - 5, p.y - 28, '#6B421B', 4, 4);
    px(ctx, p.x + 1, p.y - 28, '#6B421B', 4, 4);
    px(ctx, p.x - 4, p.y - 27, '#F0B24D', 2, 2);
    px(ctx, p.x + 2, p.y - 27, '#F0B24D', 2, 2);
    // Bear head + honey tummy
    px(ctx, p.x - 5, p.y - 25, '#6B421B', 10, 18);
    px(ctx, p.x - 4, p.y - 24, '#F0B24D', 8, 16);
    px(ctx, p.x - 3, p.y - 23, '#FFD982', 2, 13); // honey shine
    // Cute bear eyes & cream snout
    px(ctx, p.x - 2, p.y - 21, '#543318', 1, 1);
    px(ctx, p.x + 1, p.y - 21, '#543318', 1, 1);
    px(ctx, p.x - 2, p.y - 19, '#FFF4D6', 4, 2);
    px(ctx, p.x - 1, p.y - 19, '#543318', 2, 1);
    // Honey label band
    px(ctx, p.x - 3, p.y - 14, '#FFF2C8', 6, 4);
    px(ctx, p.x - 2, p.y - 13, '#D68027', 4, 2);
  } else {
    // Classic clear glass bottle
    px(ctx, p.x - 3, p.y - 26, '#7C8B99', 6, 3);
    px(ctx, p.x - 2, p.y - 27, '#A8B7C5', 4, 2);
    px(ctx, p.x - 4, p.y - 23, '#5C4433', 8, 16);
    px(ctx, p.x - 3, p.y - 22, '#E6F7FF', 6, 5);
    px(ctx, p.x - 3, p.y - 17, '#8CD4F4', 6, 10);
    px(ctx, p.x - 2, p.y - 21, '#FFFFFF', 1, 12);
    px(ctx, p.x + 1, p.y - 15, '#D4F2FF', 1, 1);
  }

  // Ball-tip nozzle
  px(ctx, p.x - 1, p.y - 7, '#6D7A86', 2, 4);
  px(ctx, p.x - 2, p.y - 4, '#B9C5CF', 2, 3);
  px(ctx, p.x - 3, p.y - 2, '#DCE6EE', 2, 2);
  px(ctx, p.x - 3, p.y, '#70CCF5', 1, 1);
}

function drawFoodBowl(ctx: CanvasRenderingContext2D) {
  const c = isoToScreen(7.6, 6.9, 0);
  px(ctx, c.x - 8, c.y + 1, 'rgba(110, 74, 42, 0.22)', 16, 5);
  px(ctx, c.x - 7, c.y - 3, '#6C4223', 14, 6);
  px(ctx, c.x - 6, c.y - 2, '#D97B4C', 12, 4);
  px(ctx, c.x - 7, c.y - 5, '#6C4223', 14, 3);
  px(ctx, c.x - 6, c.y - 4, '#FFF2DC', 12, 2);
  px(ctx, c.x - 5, c.y - 6, '#F2C15A', 10, 2);
  px(ctx, c.x - 3, c.y - 7, '#7D6A58', 2, 2);
  px(ctx, c.x + 1, c.y - 7, '#F7A252', 2, 2);
  px(ctx, c.x - 1, c.y - 6, '#E86E78', 2, 1);
}

function drawEcoProps(ctx: CanvasRenderingContext2D) {
  // Natural apple-wood chew stick & smooth river pebbles along right side
  const s = isoToScreen(8.5, 4.7, 0);
  px(ctx, s.x - 5, s.y, '#A26D3D', 10, 2);
  px(ctx, s.x - 4, s.y - 1, '#C58A52', 8, 1);
  px(ctx, s.x - 2, s.y + 3, '#B6AA99', 4, 2);
  px(ctx, s.x - 1, s.y + 2, '#D1C7B7', 2, 1);
}

function drawWoodHouse(ctx: CanvasRenderingContext2D) {
  const p = isoToScreen(1.8, 7.6, 0);
  px(ctx, p.x - 12, p.y + 2, 'rgba(110, 74, 42, 0.22)', 24, 6);
  px(ctx, p.x - 10, p.y - 12, '#6A4121', 20, 15);
  px(ctx, p.x - 9, p.y - 11, '#D3975C', 18, 13);
  px(ctx, p.x + 2, p.y - 11, '#B87C44', 7, 13);
  px(ctx, p.x - 12, p.y - 15, '#6A4121', 24, 4);
  px(ctx, p.x - 11, p.y - 14, '#A86C38', 22, 3);
  px(ctx, p.x - 9, p.y - 18, '#6A4121', 18, 4);
  px(ctx, p.x - 8, p.y - 17, '#BA7D47', 16, 3);
  px(ctx, p.x - 7, p.y - 18, '#77BD5E', 5, 2);
  px(ctx, p.x - 5, p.y - 19, '#93D677', 3, 1);
  px(ctx, p.x - 6, p.y - 7, '#4B2E19', 7, 9);
  px(ctx, p.x - 5, p.y - 8, '#4B2E19', 5, 2);
  px(ctx, p.x - 5, p.y, '#F3E5CC', 5, 2);
}

function drawSandBathWithOptionalHamster(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState,
  hamsterInside: boolean
) {
  const c = isoToScreen(7.6, 2.3, 0);
  // Shadow
  px(ctx, c.x - 11, c.y + 1, 'rgba(95, 65, 38, 0.22)', 22, 6);
  // Ceramic tub back & base
  px(ctx, c.x - 10, c.y - 5, '#466882', 20, 8);
  px(ctx, c.x - 9, c.y - 4, '#6FB7DB', 18, 6);
  // Top rim
  px(ctx, c.x - 11, c.y - 7, '#466882', 22, 3);
  px(ctx, c.x - 10, c.y - 6, '#DDF4FF', 20, 2);
  // Fine sparkling cream-white bath sand inside
  px(ctx, c.x - 8, c.y - 6, '#FAF1DF', 16, 3);
  px(ctx, c.x - 6, c.y - 5, '#EFE0C2', 5, 1);
  px(ctx, c.x + 2, c.y - 5, '#FFFFFF', 2, 1);

  if (hamsterInside) {
    const wiggleX = Math.round(Math.sin(state.now * 0.025) * 2);
    drawPixelHamsterAtScreen(ctx, c.x + wiggleX, c.y - 2, state, false);
  }

  // Front lip of blue ceramic tub (so hamster looks tucked inside the sand!)
  px(ctx, c.x - 9, c.y - 2, '#6FB7DB', 18, 4);
  px(ctx, c.x - 8, c.y - 2, '#9AD4F0', 16, 1);
  px(ctx, c.x - 10, c.y + 2, '#466882', 20, 1);

  // Tiny wooden sand scoop resting on right rim
  px(ctx, c.x + 8, c.y - 8, '#B87E48', 3, 2);
  px(ctx, c.x + 10, c.y - 9, '#DDA46B', 2, 2);
}

function drawSeesaw(ctx: CanvasRenderingContext2D, now: number) {
  const c = isoToScreen(5.3, 4.6, 0);
  // Shadow
  px(ctx, c.x - 12, c.y + 2, 'rgba(105, 70, 38, 0.2)', 24, 4);
  // Triangular fulcrum
  px(ctx, c.x - 3, c.y - 3, '#6D4322', 6, 5);
  px(ctx, c.x - 2, c.y - 2, '#A86E37', 4, 3);
  // Gently tilted plank
  const tilt = Math.round(Math.sin(now * 0.002) * 1.5);
  drawPixelLine(ctx, c.x - 11, c.y - 5 + tilt, c.x + 11, c.y - 1 - tilt, '#6D4322');
  drawPixelLine(ctx, c.x - 11, c.y - 4 + tilt, c.x + 11, c.y - tilt, '#E8B67A');
  drawPixelLine(ctx, c.x - 11, c.y - 3 + tilt, c.x + 11, c.y + 1 - tilt, '#C4884E');
  // Little side stoppers
  px(ctx, c.x - 10, c.y - 6 + tilt, '#F48A8A', 2, 2);
  px(ctx, c.x + 9, c.y - 2 - tilt, '#7BC99A', 2, 2);
}

function drawWoodBridge(ctx: CanvasRenderingContext2D) {
  const c = isoToScreen(3.6, 5.6, 0);
  px(ctx, c.x - 12, c.y + 2, 'rgba(105, 70, 38, 0.2)', 24, 4);
  // Arched wooden logs across
  const heights = [3, 6, 8, 9, 8, 6, 3];
  for (let i = 0; i < heights.length; i++) {
    const lx = c.x - 10 + i * 3;
    const h = heights[i];
    px(ctx, lx, c.y - h, '#5E391D', 3, h + 2);
    px(ctx, lx, c.y - h + 1, i % 2 === 0 ? '#CE9258' : '#B97C44', 2, h);
    px(ctx, lx, c.y - h + 1, '#ECC08E', 2, 1);
  }
}

function drawSucculentPot(ctx: CanvasRenderingContext2D) {
  const c = isoToScreen(4.7, 8.6, 0);
  // Shadow
  px(ctx, c.x - 8, c.y + 2, 'rgba(105, 70, 38, 0.22)', 16, 4);
  // Mini wooden pedestal table (桌面)
  px(ctx, c.x - 6, c.y - 4, '#6A4121', 2, 6);
  px(ctx, c.x + 4, c.y - 4, '#6A4121', 2, 6);
  px(ctx, c.x - 8, c.y - 6, '#6A4121', 16, 3);
  px(ctx, c.x - 7, c.y - 5, '#D3975C', 14, 2);
  // Terracotta pot
  px(ctx, c.x - 4, c.y - 10, '#6E3F24', 8, 4);
  px(ctx, c.x - 3, c.y - 9, '#D97B4C', 6, 3);
  px(ctx, c.x - 5, c.y - 11, '#E89266', 10, 2);
  // Plump pixel succulent rosette + rose-pink tips
  px(ctx, c.x - 5, c.y - 14, '#6DB857', 4, 3);
  px(ctx, c.x + 1, c.y - 14, '#6DB857', 4, 3);
  px(ctx, c.x - 3, c.y - 16, '#89CF6E', 6, 4);
  px(ctx, c.x - 1, c.y - 17, '#A6E688', 2, 3);
  px(ctx, c.x - 5, c.y - 14, '#F29AB0', 1, 1);
  px(ctx, c.x + 4, c.y - 14, '#F29AB0', 1, 1);
  px(ctx, c.x, c.y - 17, '#F29AB0', 1, 1);
}

function drawWheelWithOptionalHamster(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState,
  hamsterInside: boolean
) {
  const c = isoToScreen(2.1, 2.0, 0);
  const isRainbow = state.equipped.placedToys.includes('RAINBOW_WHEEL');
  const r = 14;
  const cx = c.x;
  const cy = c.y - 16;

  px(ctx, cx - 12, c.y + 1, 'rgba(110, 74, 42, 0.22)', 24, 4);
  px(ctx, cx - 11, c.y - 2, '#6A4121', 22, 4);
  px(ctx, cx - 10, c.y - 1, '#B47942', 20, 2);

  drawPixelLine(ctx, cx - 7, c.y - 2, cx, cy, '#7D4E26');
  drawPixelLine(ctx, cx + 7, c.y - 2, cx, cy, '#7D4E26');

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

  for (let i = 0; i < 6; i++) {
    const a = state.hamster.wheelAngle + (i * Math.PI) / 3;
    const ex = cx + Math.cos(a) * (r - 3);
    const ey = cy + Math.sin(a) * (r - 3);
    drawPixelLine(ctx, cx, cy, ex, ey, isRainbow ? '#E8CBB1' : '#D5A776');
  }

  px(ctx, cx - 2, cy - 2, '#6A4121', 4, 4);
  px(ctx, cx - 1, cy - 1, isRainbow ? '#FFE066' : '#E3B079', 2, 2);

  const tapCount = state.hamster.wheelTapCount ?? 0;
  const isWheelActivelySpinning = hamsterInside && !state.hamster.wheelPaused;

  // Dynamic speed lines & pixel afterimages behind the running hamster as taps build up
  if (isWheelActivelySpinning && tapCount >= 10) {
    const streakCount = tapCount >= 40 ? 6 : tapCount >= 25 ? 4 : 2;
    const streakColors =
      tapCount >= 40
        ? ['#FFF5B8', '#FF9F43', '#FF6B8B', '#7AE2FF']
        : tapCount >= 25
        ? ['#FFF6CE', '#FFE066', '#FFA94D']
        : ['#FFF8E7', '#F2D7B4'];

    for (let s = 0; s < streakCount; s++) {
      const tickShift = Math.floor(state.now * (0.04 + Math.min(tapCount, 60) * 0.002) + s * 7);
      const sx = cx - 15 + ((tickShift % 9) - 4);
      const sy = cy - 9 + s * 4 + (s % 2);
      const sw = 4 + (s % 3) * 2 + (tapCount >= 35 ? 2 : 0);
      px(ctx, sx, sy, streakColors[s % streakColors.length], sw, 1);
    }

    // Translucent pixel afterimage ghosts (残影) behind the hamster
    if (tapCount >= 22) {
      const ghostOffsets = tapCount >= 38 ? [-6, -3] : [-4];
      ghostOffsets.forEach((offsetX, gIdx) => {
        ctx.save();
        ctx.globalAlpha = tapCount >= 38 ? (gIdx === 0 ? 0.2 : 0.34) : 0.28;
        drawPixelHamsterAtScreen(ctx, cx + offsetX, cy + 12, state, true, true);
        ctx.restore();
      });
    }
  }

  if (hamsterInside) {
    const dashJitter =
      isWheelActivelySpinning && tapCount >= 35
        ? Math.round(Math.sin(state.now * 0.09) * 1)
        : 0;
    drawPixelHamsterAtScreen(ctx, cx + dashJitter, cy + 12, state, true);
  }

  // Fiery outer rim glints at god-speed (>= 40 taps), kept on bottom-side rim so face stays clear
  if (isWheelActivelySpinning && tapCount >= 40) {
    for (let k = 0; k < 4; k++) {
      const a = state.hamster.wheelAngle * 1.4 + k * (Math.PI / 2);
      const sx = Math.round(cx + Math.cos(a) * (r + 1));
      const sy = Math.round(cy + Math.sin(a) * (r + 1));
      if (sy > cy + 2 || Math.abs(sx - cx) > r - 3) {
        px(ctx, sx, sy, k % 2 === 0 ? '#FFE66D' : '#FF7B54', 2, 1);
      }
    }
  }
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
    px(ctx, p.x - 5, p.y - 1, '#FFE680', 10, 4);
  }

  if (item.kind === 'POOP') {
    px(ctx, p.x - 3, p.y, 'rgba(90, 56, 30, 0.25)', 6, 2);
    px(ctx, p.x - 2, p.y - 3, '#5C3A21', 4, 3);
    px(ctx, p.x - 1, p.y - 4, '#5C3A21', 2, 1);
    px(ctx, p.x - 1, p.y - 2, '#855736', 2, 1);
  } else {
    px(ctx, p.x - 3, p.y, 'rgba(90, 56, 30, 0.22)', 6, 2);
    px(ctx, p.x - 3, p.y - 2, '#594638', 5, 2);
    px(ctx, p.x - 2, p.y - 3, '#D8CFC2', 3, 2);
    px(ctx, p.x - 1, p.y - 2, '#4A382C', 1, 1);
  }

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
    rx: 6.2 + fat * 4.8,
    ry: 7.4 + fat * 3.2,
    mochiSpread: fat * 3.2,
    cheekBulge: fat * 2.4,
  };
}

function drawBurrowedHamsterButt(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  state: RenderContextState
) {
  const palette = BREED_PALETTES[state.breed];
  const { now, equipped, weight } = state;
  const { fat, rx, ry } = getHamsterDimensions(weight);

  // Rhythmic sleepy breathing expansion on the exposed butt
  const breath = Math.sin(now * 0.0046) * 0.065;
  const scaleY = 1 - breath;
  const scaleX = 1 + breath * 0.85;

  // Ruffled bedding colors matching active floor bedding
  let moundDark = '#C4A87E';
  let moundMid = '#E8D5B5';
  let moundTop = '#FAF0DC';
  if (equipped.bedding === 'MARSHMALLOW_PINK') {
    moundDark = '#D99DB4';
    moundMid = '#F7C9DA';
    moundTop = '#FFF4F8';
  } else if (equipped.bedding === 'MEADOW_GRASS') {
    moundDark = '#7CA646';
    moundMid = '#A7D16A';
    moundTop = '#D1ED9A';
  }

  // Front buried bedding mound (where head & shoulders are tucked in)
  px(ctx, sx - 12, sy - 4, moundDark, 14, 6);
  px(ctx, sx - 11, sy - 6, moundMid, 12, 5);
  px(ctx, sx - 9, sy - 7, moundTop, 8, 2);
  px(ctx, sx - 13, sy - 2, moundMid, 4, 3);

  // Plump exposed butt centered slightly back-right of the mound
  const bx = sx + 2;
  const by = sy;
  const buttRx = (5.8 + fat * 3.8) * scaleX;
  const buttRy = (5.4 + fat * 2.8) * scaleY;
  const centerY = -buttRy + 1;

  for (let py = -Math.ceil(buttRy * 2 + 2); py <= 1; py++) {
    for (let pxOff = -Math.ceil(buttRx + 2); pxOff <= Math.ceil(buttRx + 2); pxOff++) {
      const nx = pxOff / buttRx;
      const ny = (py - centerY) / buttRy;
      const distSq = nx * nx + ny * ny;
      if (distSq > 1.16) continue;
      if (distSq > 0.88 || ny > 0.92) {
        px(ctx, bx + pxOff, by + py, palette.outline, 1, 1);
        continue;
      }

      let col = palette.furMain;
      if (ny < -0.45) col = palette.furHighlight;
      else if (ny > 0.55) col = palette.bellyColor;
      else if (ny > 0.35) col = palette.furShade;

      // Dorsal stripe running down toward tail
      if (palette.stripeColor && Math.abs(pxOff - 1) <= 1 && ny < 0.25) {
        col = palette.stripeColor;
      }

      px(ctx, bx + pxOff, by + py, col, 1, 1);
    }
  }

  // Tiny pink hind foot soles peeking at lower edge
  px(ctx, bx - 4, by - 1, palette.earInner, 3, 2);
  px(ctx, bx + 2, by - 1, palette.earInner, 3, 2);

  // Stubby cute round pixel tail sticking up-right on the butt!
  const tailX = Math.round(bx + buttRx * 0.55);
  const tailY = Math.round(by - buttRy * 1.15);
  px(ctx, tailX - 1, tailY - 2, palette.outline, 4, 4);
  px(ctx, tailX, tailY - 1, palette.bellyColor, 2, 2);
  px(ctx, tailX, tailY - 1, '#FFFFFF', 1, 1);

  // Hover highlight indicator if player points at the butt
  if (state.hoveredHamster) {
    const b = getHamsterScreenBounds(state);
    px(ctx, b.x, b.y, '#FFF7D6', 3, 1);
    px(ctx, b.x, b.y, '#FFF7D6', 1, 3);
    px(ctx, b.x + b.w - 3, b.y, '#FFF7D6', 3, 1);
    px(ctx, b.x + b.w - 1, b.y, '#FFF7D6', 1, 3);
  }
}

function drawPixelHamsterAtScreen(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  state: RenderContextState,
  inWheel = false,
  isGhost = false
) {
  const palette = BREED_PALETTES[state.breed];
  const { hamster, hunger, thirst, cleanliness, now } = state;
  const isHappy =
    Boolean(state.sweetBuffActive) ||
    (hunger >= 60 && thirst >= 60 && cleanliness >= 60);
  const isNeglected =
    !state.sweetBuffActive &&
    (hunger < 30 || thirst < 30 || cleanliness <= 40);

  const eatElapsed =
    hamster.action === 'EATING'
      ? Math.max(0, now - (hamster.eatStartedAt ?? now))
      : 0;
  const isEatingChew = hamster.action === 'EATING' && eatElapsed < 1950;
  const isEatingFinish = hamster.action === 'EATING' && eatElapsed >= 1950;
  const cheekPuff = isEatingChew ? (Math.sin(now * 0.026) > 0 ? 1 : 0) : 0;

  const { fat, rx, ry, mochiSpread, cheekBulge } = getHamsterDimensions(state.weight);

  const breath = Math.sin(now * 0.0042) * 0.038;
  const isWheelPaused = inWheel && Boolean(hamster.wheelPaused);
  const hopBounce =
    !isWheelPaused && (hamster.action === 'WALKING' || hamster.action === 'WHEEL')
      ? Math.abs(Math.sin(hamster.walkFrame * 0.5)) * 1.5
      : 0;

  let rollHop = 0;
  let rollAngle = 0;
  let rollProgress = 1;
  if (hamster.action === 'SURPRISED_ROLL') {
    rollProgress = Math.max(0, Math.min(1, 1 - (hamster.actionUntil - now) / 1150));
    if (rollProgress < 0.72) {
      rollHop = Math.sin((rollProgress / 0.72) * Math.PI) * 18;
    } else {
      rollHop = Math.abs(Math.sin(((rollProgress - 0.72) / 0.28) * Math.PI)) * 3;
    }
    rollAngle = rollProgress < 0.72 ? (rollProgress / 0.72) * Math.PI * 2 : 0;
  }

  // Napping squishes softly flat onto bedding
  const napSquash = hamster.action === 'NAPPING' ? 0.12 : 0;
  const scaleY = Math.max(0.7, Math.min(1.25, hamster.squashY - breath - napSquash));
  const scaleX = 1 + (1 - scaleY) * 0.85;

  if (!inWheel && hamster.action !== 'SAND_BATHING') {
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

  const drawY = sy - hopBounce - rollHop;
  const totalH = Math.ceil((ry * 2 + 5) * scaleY) + (rollAngle !== 0 ? 4 : 0);
  const totalHalfW = Math.ceil((rx + mochiSpread + cheekBulge + 4) * scaleX) + (rollAngle !== 0 ? 4 : 0);
  const cosR = Math.cos(-rollAngle);
  const sinR = Math.sin(-rollAngle);

  const bodyCenterY = -ry;
  const sampleBody = (
    lx: number,
    ly: number
  ): 'NONE' | 'OUTLINE' | 'FUR' | 'SHADE' | 'HIGHLIGHT' | 'BELLY' | 'STRIPE' => {
    const ny = (ly - bodyCenterY) / ry;
    if (ny < -1.06 || ny > 1.04) return 'NONE';

    let widthFactor = 1.0;
    if (ny < -0.25) {
      widthFactor = 0.78 + (ny + 0.25) * -0.08;
    } else if (ny >= -0.25 && ny <= 0.15) {
      widthFactor = 0.92 + ((cheekBulge + cheekPuff * 1.35) / rx) * 0.48;
    } else {
      const bottomProgress = (ny - 0.15) / 0.85;
      widthFactor = 0.96 + (mochiSpread / rx) * Math.sin(bottomProgress * Math.PI * 0.78);
    }

    const yNorm = ny > 0.72 ? (ny - 0.72) / 0.32 : 0;
    const localRx = Math.max(2, rx * widthFactor * (1 - yNorm * yNorm * 0.24));
    const distSq = (lx / localRx) * (lx / localRx) + ny * ny * 0.94;

    if (distSq > 1.18) return 'NONE';
    if (distSq > 0.92 || ny > 0.94) return 'OUTLINE';

    const bellyTopY = -ry * 0.55;
    const bellyWidth = localRx * (0.68 + fat * 0.08);
    const facingShift = hamster.facing * 0.6;
    const bx = lx - facingShift;

    if (
      ly > bellyTopY &&
      Math.abs(bx) <
        bellyWidth *
          Math.sin(Math.min(1, (ly - bellyTopY) / (ry * 1.25)) * Math.PI * 0.62 + 0.35)
    ) {
      if (ny > 0.78) return 'SHADE';
      return 'BELLY';
    }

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

    if (ny < -0.58 && lx * hamster.facing < 1) return 'HIGHLIGHT';
    if (ny > 0.65) return 'SHADE';
    return 'FUR';
  };

  for (let py = -totalH; py <= 2; py++) {
    for (let pxOff = -totalHalfW; pxOff <= totalHalfW; pxOff++) {
      let lx = pxOff / scaleX;
      let ly = py / scaleY;
      if (rollAngle !== 0) {
        const dy = ly - bodyCenterY;
        const rlx = lx * cosR - dy * sinR;
        const rly = lx * sinR + dy * cosR + bodyCenterY;
        lx = rlx;
        ly = rly;
      }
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

  // Skip upright face/ears during mid-air spin, show shy blushing face upon landing!
  if (rollAngle !== 0 && rollProgress < 0.72) {
    return;
  }

  // Ears
  const headTopY = Math.round(drawY - ry * 2 * scaleY);
  const earSpan = Math.round((rx * 0.56) * scaleX);
  const earDroop = isNeglected ? 3 : 0;

  for (const side of [-1, 1] as const) {
    const ex = sx + side * earSpan;
    const ey = headTopY + 1 + earDroop;
    if (isNeglected) {
      px(ctx, ex + side, ey, palette.outline, 4, 3);
      px(ctx, ex + side, ey + 1, palette.earOuter, 3, 2);
      px(ctx, ex + side * 2, ey + 1, palette.earInner, 1, 1);
    } else {
      px(ctx, ex - 2, ey - 2, palette.outline, 4, 4);
      px(ctx, ex - 1, ey - 1, palette.earOuter, 2, 3);
      px(ctx, ex - 1, ey, palette.earInner, 2, 2);
    }
  }

  // Face
  const faceCenterX = Math.round(sx + hamster.facing * 1);
  const eyeY = Math.round(drawY - ry * 1.28 * scaleY);
  const eyeSpread = Math.max(3, Math.round((2.6 + fat * 1.0) * scaleX));
  const isBlinking = now < hamster.blinkUntil;

  // Rosy cheeks (extra bright wide blush when surprised/shy or puffing during mukbang!)
  if (hamster.action === 'SURPRISED_ROLL' || isEatingFinish) {
    px(ctx, faceCenterX - eyeSpread - 3, eyeY + 2, '#FF8DA1', 3, 2);
    px(ctx, faceCenterX + eyeSpread + 1, eyeY + 2, '#FF8DA1', 3, 2);
  } else if (isEatingChew) {
    px(
      ctx,
      faceCenterX - eyeSpread - 2 - cheekPuff,
      eyeY + 2,
      palette.blush,
      2 + cheekPuff,
      1 + cheekPuff
    );
    px(
      ctx,
      faceCenterX + eyeSpread + 1,
      eyeY + 2,
      palette.blush,
      2 + cheekPuff,
      1 + cheekPuff
    );
  } else {
    px(ctx, faceCenterX - eyeSpread - 2, eyeY + 2, palette.blush, 2, 1);
    px(ctx, faceCenterX + eyeSpread + 1, eyeY + 2, palette.blush, 2, 1);
  }

  if (
    hamster.action === 'PETTED' ||
    hamster.action === 'SAND_BATHING' ||
    hamster.action === 'SURPRISED_ROLL' ||
    isEatingFinish
  ) {
    px(ctx, faceCenterX - eyeSpread - 1, eyeY, palette.eye, 2, 1);
    px(ctx, faceCenterX - eyeSpread, eyeY - 1, palette.eye, 1, 1);
    px(ctx, faceCenterX + eyeSpread, eyeY, palette.eye, 2, 1);
    px(ctx, faceCenterX + eyeSpread, eyeY - 1, palette.eye, 1, 1);
  } else if (hamster.action === 'NAPPING') {
    // Peaceful closed sleepy eyes
    px(ctx, faceCenterX - eyeSpread - 1, eyeY + 1, palette.eye, 2, 1);
    px(ctx, faceCenterX + eyeSpread, eyeY + 1, palette.eye, 2, 1);
  } else if (isNeglected) {
    px(ctx, faceCenterX - eyeSpread - 1, eyeY + 1, palette.eye, 2, 1);
    px(ctx, faceCenterX - eyeSpread, eyeY, palette.eye, 1, 1);
    px(ctx, faceCenterX + eyeSpread, eyeY + 1, palette.eye, 2, 1);
    px(ctx, faceCenterX + eyeSpread, eyeY, palette.eye, 1, 1);
    px(ctx, faceCenterX - eyeSpread - 1, eyeY + 2, '#7AC8F5', 1, 1);
  } else if (isBlinking || (hamster.action === 'GROOMING' && Math.floor(now / 220) % 2 === 0)) {
    px(ctx, faceCenterX - eyeSpread - 1, eyeY + 1, palette.eye, 2, 1);
    px(ctx, faceCenterX + eyeSpread, eyeY + 1, palette.eye, 2, 1);
  } else {
    px(ctx, faceCenterX - eyeSpread - 1, eyeY, palette.eye, 2, 2);
    px(ctx, faceCenterX - eyeSpread - 1, eyeY, '#FFFFFF', 1, 1);
    px(ctx, faceCenterX + eyeSpread, eyeY, palette.eye, 2, 2);
    px(ctx, faceCenterX + eyeSpread, eyeY, '#FFFFFF', 1, 1);
  }

  // Nose & mouth
  const noseOffset =
    hamster.action === 'SNIFFING' ? Math.round(Math.sin(now * 0.03) * 1) : 0;
  px(ctx, faceCenterX, eyeY + 2 + noseOffset, palette.nose, 2, 1);
  if (isNeglected) {
    px(ctx, faceCenterX, eyeY + 4, palette.outline, 2, 1);
  } else if (hamster.action !== 'NAPPING') {
    px(ctx, faceCenterX - 1, eyeY + 3, palette.outline, 1, 1);
    px(ctx, faceCenterX + 1, eyeY + 3, palette.outline, 1, 1);
    if (hamster.action === 'EATING' && Math.floor(now / 120) % 2 === 0) {
      px(ctx, faceCenterX, eyeY + 4, '#EA7C8C', 1, 1);
    }
  }

  // Front paws
  const pawY = Math.round(drawY - ry * 0.62 * scaleY);
  if (hamster.action === 'GROOMING') {
    // Classic hamster face-wash! Both front paws raised to cheeks, rubbing up & down rapidly
    const rub = Math.floor(now / 100) % 2;
    const cheekY = eyeY + 1 + rub;
    px(ctx, faceCenterX - eyeSpread - 1, cheekY, palette.earInner, 2, 2);
    px(ctx, faceCenterX + eyeSpread, cheekY + (1 - rub), palette.earInner, 2, 2);
  } else if (hamster.action === 'EATING') {
    if (isEatingFinish) {
      // Food finished! Cute lip-smacking & whisker-wiping gesture
      const wipe = Math.floor(now / 115) % 2;
      px(ctx, faceCenterX - 3, eyeY + 2 + wipe, palette.earInner, 2, 2);
      px(ctx, faceCenterX + 2, eyeY + 3 - wipe, palette.earInner, 2, 2);
    } else {
      // Holding the specific snack between both front paws!
      const bob = cheekPuff;
      px(ctx, faceCenterX - 3, pawY - 1 - bob, palette.earInner, 2, 2);
      px(ctx, faceCenterX + 2, pawY - 1 - bob, palette.earInner, 2, 2);

      const snackId = hamster.eatingSnack ?? 'SUNFLOWER_SEED';
      const fx = faceCenterX - 1;
      const fy = pawY - 3 - bob;
      if (snackId === 'CHEESE') {
        // Yellow Swiss cheese wedge with tiny dark hole
        px(ctx, fx - 1, fy - 1, '#6A4121', 5, 4);
        px(ctx, fx, fy, '#FFD54F', 3, 2);
        px(ctx, fx, fy - 1, '#FFF3A8', 2, 1);
        px(ctx, fx + 1, fy + 1, '#C47714', 1, 1);
      } else if (snackId === 'STRAWBERRY') {
        // Red strawberry with green leaf crown
        px(ctx, fx, fy - 1, '#64B852', 3, 1);
        px(ctx, fx - 1, fy, '#6E2E35', 5, 4);
        px(ctx, fx, fy, '#E84F60', 3, 3);
        px(ctx, fx + 1, fy + 1, '#FFE680', 1, 1);
      } else if (snackId === 'CHICKEN') {
        // Cream-beige freeze-dried chicken cube
        px(ctx, fx - 1, fy, '#6A4121', 5, 4);
        px(ctx, fx, fy, '#FFF3DC', 3, 1);
        px(ctx, fx, fy + 1, '#EAD0A8', 3, 2);
        px(ctx, fx + 2, fy + 1, '#C99A63', 1, 2);
      } else {
        // Classic black-and-cream sunflower seed
        px(ctx, fx, fy, '#4C3A2F', 3, 3);
        px(ctx, fx + 1, fy, '#F5E9D3', 1, 2);
      }
    }
  } else if (hamster.action === 'DRINKING') {
    px(ctx, faceCenterX - 2, pawY - 2, palette.earInner, 2, 2);
    px(ctx, faceCenterX + 1, pawY - 2, palette.earInner, 2, 2);
  } else {
    const pawSpread = Math.max(2, Math.round(2.5 + fat * 1.4));
    px(ctx, faceCenterX - pawSpread, pawY, palette.earInner, 2, 2);
    px(ctx, faceCenterX + pawSpread - 1, pawY, palette.earInner, 2, 2);
  }

  // Hind feet
  if (hamster.action !== 'SAND_BATHING') {
    const footSpread = Math.max(3, Math.round((rx * 0.45) * scaleX));
    const stepOffset =
      !isWheelPaused && (hamster.action === 'WALKING' || hamster.action === 'WHEEL')
        ? Math.round(Math.sin(hamster.walkFrame) * 1.5)
        : 0;
    px(ctx, sx - footSpread - 1, drawY - 1 + stepOffset, palette.earInner, 3, 2);
    px(ctx, sx + footSpread - 1, drawY - 1 - stepOffset, palette.earInner, 3, 2);
  }

  // Happy coat sheen sparkles
  if (!isGhost && isHappy && hamster.action !== 'NAPPING') {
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
    const x = p.x;
    const y = p.y;
    px(ctx, x - 1, y - 2, '#FF9EBB', 2, 1);
    px(ctx, x - 1, y + 2, '#FF9EBB', 2, 1);
    px(ctx, x - 2, y - 1, '#FF9EBB', 1, 2);
    px(ctx, x + 2, y - 1, '#FF9EBB', 1, 2);
    px(ctx, x - 1, y - 1, '#FFE26A', 2, 2);
    return;
  }

  if (item.kind === 'NOTE') {
    // 5x6 cute pixel musical note ♪
    const x = p.x;
    const y = p.y;
    px(ctx, x + 1, y - 4, item.color, 1, 5);
    px(ctx, x + 2, y - 4, item.color, 2, 1);
    px(ctx, x - 1, y, item.color, 3, 2);
    return;
  }

  if (item.kind === 'ZZZ') {
    ctx.font = 'bold 7px "DotGothic16", monospace';
    ctx.fillStyle = '#5D4866';
    ctx.fillText(item.text || 'Z', p.x + 1, p.y + 1);
    ctx.fillStyle = '#FFF7DB';
    ctx.fillText(item.text || 'Z', p.x, p.y);
    return;
  }

  if (item.kind === 'SAND') {
    px(ctx, p.x - 2, p.y, '#FFF8E4', 2, 1);
    px(ctx, p.x + 2, p.y - 1, '#BCE6FA', 1, 1);
    px(ctx, p.x, p.y - 3, '#FFF8E4', 1, 1);
    return;
  }

  if (item.kind === 'EXCLAMATION') {
    // Crisp red & cream pixel exclamation mark (!)
    const x = p.x;
    const y = p.y;
    px(ctx, x - 1, y - 7, '#5E3A24', 4, 6);
    px(ctx, x, y - 6, '#FF5C5C', 2, 4);
    px(ctx, x, y - 6, '#FFA3A3', 1, 2);
    px(ctx, x - 1, y, '#5E3A24', 4, 3);
    px(ctx, x, y + 1, '#FF5C5C', 2, 1);
    return;
  }

  if (item.kind === 'SWEAT') {
    // Pixel blue-white sweat droplet
    const x = p.x;
    const y = p.y;
    px(ctx, x, y - 4, '#5E6E8A', 2, 1);
    px(ctx, x - 1, y - 3, '#5E6E8A', 4, 3);
    px(ctx, x, y - 3, '#8CE0FF', 2, 3);
    px(ctx, x, y - 2, '#FFFFFF', 1, 1);
    return;
  }

  if (item.kind === 'SPARK') {
    // Fiery pixel spark burst
    const x = p.x;
    const y = p.y;
    const flicker = Math.floor(now / 65) % 2 === 0;
    const outerCol = flicker ? '#FF6B3D' : '#FFA63D';
    px(ctx, x - 2, y, outerCol, 5, 1);
    px(ctx, x, y - 2, outerCol, 1, 5);
    px(ctx, x - 1, y - 1, '#FFE875', 3, 3);
    px(ctx, x, y, '#FFFFFF', 1, 1);
    return;
  }

  if (item.kind === 'RAINBOW_STAR') {
    // Rainbow twinkling 4-point pixel star
    const x = p.x;
    const y = p.y;
    const rainbow = ['#FF7096', '#FFA94D', '#FFE66D', '#6EEB83', '#6CCBFF', '#B98EFF'];
    const idx = Math.floor(now / 120 + item.u * 4 + item.v * 3) % rainbow.length;
    const starCol = rainbow[idx];
    px(ctx, x - 1, y - 3, '#5D3E29', 3, 7);
    px(ctx, x - 3, y - 1, '#5D3E29', 7, 3);
    px(ctx, x, y - 2, starCol, 1, 5);
    px(ctx, x - 2, y, starCol, 5, 1);
    px(ctx, x - 1, y - 1, starCol, 3, 3);
    px(ctx, x, y, '#FFFDF5', 1, 1);
    return;
  }

  if (item.kind === 'COIN') {
    px(ctx, p.x - 8, p.y - 4, '#8B5E1A', 5, 6);
    px(ctx, p.x - 7, p.y - 3, '#FFD447', 3, 4);
    ctx.font = 'bold 7px "DotGothic16", monospace';
    ctx.fillStyle = '#6A3E14';
    ctx.fillText(item.text, p.x - 1, p.y + 2);
    ctx.fillStyle = '#FFD447';
    ctx.fillText(item.text, p.x - 2, p.y + 1);
    return;
  }

  ctx.save();
  ctx.font = 'bold 7px "DotGothic16", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5A371C';
  ctx.fillText(item.text, p.x + 1, p.y + 1);
  ctx.fillStyle = item.color;
  ctx.fillText(item.text, p.x, p.y);
  ctx.restore();
}

export function getHamsterScreenBounds(state: RenderContextState): ScreenBounds {
  const pos =
    state.hamster.action === 'WHEEL'
      ? isoToScreen(2.1, 2.0, 4)
      : state.hamster.action === 'SAND_BATHING'
      ? isoToScreen(7.6, 2.3, 2)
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
  const hamsterInSand = state.hamster.action === 'SAND_BATHING';
  const placed = state.equipped.placedToys;

  type Drawable = { depth: number; draw: () => void };
  const drawables: Drawable[] = [];

  // 1. Exercise Wheel (always present, upgraded to Rainbow if RAINBOW_WHEEL is placed)
  drawables.push({
    depth: 2.1 + 2.0,
    draw: () => drawWheelWithOptionalHamster(ctx, state, hamsterInWheel),
  });

  // 2. Wood House (if placed)
  if (placed.includes('WOOD_HOUSE')) {
    drawables.push({
      depth: 1.8 + 7.6,
      draw: () => drawWoodHouse(ctx),
    });
  }

  // 3. Blue Ceramic Sand Bath (if placed)
  if (placed.includes('SAND_BATH')) {
    drawables.push({
      depth: 7.6 + 2.3,
      draw: () => drawSandBathWithOptionalHamster(ctx, state, hamsterInSand),
    });
  }

  // 4. Mini Wooden Seesaw (if placed)
  if (placed.includes('SEESAW')) {
    drawables.push({
      depth: 5.3 + 4.6,
      draw: () => drawSeesaw(ctx, state.now),
    });
  }

  // 5. Arched Wood Bridge (if placed)
  if (placed.includes('WOOD_BRIDGE')) {
    drawables.push({
      depth: 3.6 + 5.6,
      draw: () => drawWoodBridge(ctx),
    });
  }

  // 6. Mini Table Succulent Pot (if placed)
  if (placed.includes('SUCCULENT_POT')) {
    drawables.push({
      depth: 4.7 + 8.6,
      draw: () => drawSucculentPot(ctx),
    });
  }

  // 7. Ceramic Food Bowl (always present)
  drawables.push({
    depth: 7.6 + 6.9,
    draw: () => drawFoodBowl(ctx),
  });

  // 8. Litter items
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

  // 9. Hamster (unless rendered inside wheel or inside sand bath)
  if (!hamsterInWheel && !hamsterInSand) {
    drawables.push({
      depth: state.hamster.u + state.hamster.v,
      draw: () => {
        const p = isoToScreen(state.hamster.u, state.hamster.v, 0);
        if (state.hamster.action === 'BURROW_NAP') {
          drawBurrowedHamsterButt(ctx, p.x, p.y, state);
        } else {
          drawPixelHamsterAtScreen(ctx, p.x, p.y, state, false);
          if (state.hoveredHamster) {
            const b = getHamsterScreenBounds(state);
            px(ctx, b.x, b.y, '#FFF7D6', 3, 1);
            px(ctx, b.x, b.y, '#FFF7D6', 1, 3);
            px(ctx, b.x + b.w - 3, b.y, '#FFF7D6', 3, 1);
            px(ctx, b.x + b.w - 1, b.y, '#FFF7D6', 1, 3);
          }
        }
      },
    });
  }

  drawables.sort((a, b) => a.depth - b.depth);
  for (const d of drawables) {
    d.draw();
  }

  for (const fb of state.feedbacks) {
    drawFloatingFeedback(ctx, fb, state.now);
  }
}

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
      bedding: 'OAT_SHAVINGS',
      bottle: 'CLASSIC_CLEAR',
      placedToys: ['WOOD_HOUSE'],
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
      lastRoutineParticleAt: 0,
      nextIdleDecisionAt: 0,
      nextRoutineAt: now + 10000,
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
