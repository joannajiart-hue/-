import { PolaroidDraft, PolaroidFilterId } from '../types/game';

export const POLAROID_W = 560;
export const POLAROID_H = 676;

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function drawPixelHeartSticker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  fillColor: string,
  outlineColor: string
) {
  const pattern = [
    '.OO.OO.',
    'OXXOXXO',
    'OXXXXXO',
    'OXXXXXO',
    '.OXXXO.',
    '..OXO..',
    '...O...',
  ];
  for (let row = 0; row < pattern.length; row++) {
    for (let col = 0; col < pattern[row].length; col++) {
      const ch = pattern[row][col];
      if (ch === '.') continue;
      ctx.fillStyle = ch === 'O' ? outlineColor : fillColor;
      ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
    }
  }
}

function drawPixelSakuraSticker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number
) {
  const pattern = [
    '..PP..PP..',
    '.PPPPPPPP.',
    'PPPLYYLPPP',
    '.PPYYYYPP.',
    '..PPYYPP..',
    '.PPP..PPP.',
    'PP......PP',
  ];
  for (let row = 0; row < pattern.length; row++) {
    for (let col = 0; col < pattern[row].length; col++) {
      const ch = pattern[row][col];
      if (ch === '.') continue;
      ctx.fillStyle =
        ch === 'P'
          ? '#FF9EBB'
          : ch === 'L'
          ? '#FFD4E3'
          : '#FFE680';
      ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
    }
  }
}

function drawStampBadge(
  ctx: CanvasRenderingContext2D,
  stampText: string,
  centerX: number,
  centerY: number,
  filter: PolaroidFilterId
) {
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(-0.08);

  ctx.font = 'bold 20px "DotGothic16", "Noto Sans SC", sans-serif';
  const metrics = ctx.measureText(stampText);
  const padX = 14;
  const boxW = Math.max(132, Math.ceil(metrics.width) + padX * 2);
  const boxH = 36;

  const isBW = filter === 'BW_HEADLINE';
  const isSakura = filter === 'SAKURA_SWEET';
  const borderCol = isBW
    ? '#2A2A2A'
    : isSakura
    ? '#D9537A'
    : '#B84B39';
  const bgCol = isBW
    ? 'rgba(244, 240, 232, 0.92)'
    : isSakura
    ? 'rgba(255, 240, 245, 0.94)'
    : 'rgba(255, 247, 234, 0.94)';
  const textCol = isBW
    ? '#1F1F1F'
    : isSakura
    ? '#B9355D'
    : '#9E3424';

  ctx.fillStyle = bgCol;
  ctx.fillRect(-boxW / 2, -boxH / 2, boxW, boxH);

  ctx.lineWidth = 3;
  ctx.strokeStyle = borderCol;
  ctx.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH);

  ctx.setLineDash([4, 3]);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-boxW / 2 + 4, -boxH / 2 + 4, boxW - 8, boxH - 8);
  ctx.setLineDash([]);

  ctx.fillStyle = textCol;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stampText, 0, 1);

  ctx.restore();
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export function renderPolaroidToCanvas(
  canvas: HTMLCanvasElement,
  sourceImage: HTMLImageElement,
  draft: PolaroidDraft,
  filter: PolaroidFilterId
): void {
  canvas.width = POLAROID_W;
  canvas.height = POLAROID_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.imageSmoothingEnabled = false;

  // 1. Card Base Frame Background
  const isBW = filter === 'BW_HEADLINE';
  const isRetro = filter === 'RETRO_FILM';
  const isSakura = filter === 'SAKURA_SWEET';

  const cardBg = isBW
    ? '#F3EFE6'
    : isRetro
    ? '#FAF3E1'
    : isSakura
    ? '#FFF4F7'
    : '#FDF9F0';
  const cardEdge = isBW
    ? '#4A463E'
    : isSakura
    ? '#DF9FB3'
    : '#C8B092';

  ctx.fillStyle = cardBg;
  ctx.fillRect(0, 0, POLAROID_W, POLAROID_H);

  // Subtle crisp pixel frame outer border
  ctx.lineWidth = 4;
  ctx.strokeStyle = cardEdge;
  ctx.strokeRect(2, 2, POLAROID_W - 4, POLAROID_H - 4);

  // 2. Layout Geometry (Newspaper header shifts photo slightly lower)
  const photoX = 40;
  const photoY = isBW ? 86 : 40;
  const photoW = 480;
  const photoH = 440;

  // 3. Newspaper Masthead for BW_HEADLINE
  if (isBW) {
    ctx.fillStyle = '#222222';
    ctx.fillRect(40, 22, 480, 3);
    ctx.fillRect(40, 28, 480, 1.5);

    ctx.font = 'bold 23px "DotGothic16", "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#181818';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('【今日头条】巨型可爱生物现身！', POLAROID_W / 2, 52);

    ctx.fillStyle = '#222222';
    ctx.fillRect(40, 74, 480, 2);
  }

  // 4. Pixel-level Photo Filter Processing at native 240x220 resolution
  const nativeW = 240;
  const nativeH = 220;
  const offscreen = document.createElement('canvas');
  offscreen.width = nativeW;
  offscreen.height = nativeH;
  const octx = offscreen.getContext('2d');
  if (octx) {
    octx.imageSmoothingEnabled = false;
    octx.drawImage(sourceImage, 0, 0, nativeW, nativeH);

    const imgData = octx.getImageData(0, 0, nativeW, nativeH);
    const d = imgData.data;

    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];

      if (filter === 'CREAM_ORIGINAL') {
        d[i] = clampByte(r + 4);
        d[i + 1] = clampByte(g + 2);
        d[i + 2] = clampByte(b - 1);
      } else if (filter === 'RETRO_FILM') {
        // Warm yellowed nostalgic film + gentle shadow lift
        d[i] = clampByte(r * 1.03 + 18);
        d[i + 1] = clampByte(g * 0.96 + 10);
        d[i + 2] = clampByte(b * 0.7 + 4);
      } else if (filter === 'SAKURA_SWEET') {
        // Pastel sakura soft pink bloom
        d[i] = clampByte(r * 1.02 + 20);
        d[i + 1] = clampByte(g * 0.94 + 10);
        d[i + 2] = clampByte(b * 1.0 + 18);
      } else if (filter === 'BW_HEADLINE') {
        // High-contrast monochrome newspaper halftone feel
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const contrasted = clampByte((lum - 128) * 1.34 + 132);
        d[i] = clampByte(contrasted);
        d[i + 1] = clampByte(contrasted - 2);
        d[i + 2] = clampByte(contrasted - 6);
      }
    }

    octx.putImageData(imgData, 0, 0);

    // Inner photo border recess
    ctx.fillStyle = isBW ? '#2B2B2B' : isSakura ? '#E8A4B8' : '#BDA589';
    ctx.fillRect(photoX - 3, photoY - 3, photoW + 6, photoH + 6);

    // Draw filtered crisp pixel diorama 2x upscaled
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(offscreen, photoX, photoY, photoW, photoH);
  }

  // 5. Filter-specific photo overlays
  if (isRetro) {
    // Soft nostalgic film vignette
    const grad = ctx.createRadialGradient(
      photoX + photoW / 2,
      photoY + photoH / 2,
      photoW * 0.26,
      photoX + photoW / 2,
      photoY + photoH / 2,
      photoW * 0.68
    );
    grad.addColorStop(0, 'rgba(42, 24, 8, 0)');
    grad.addColorStop(1, 'rgba(38, 22, 8, 0.36)');
    ctx.fillStyle = grad;
    ctx.fillRect(photoX, photoY, photoW, photoH);

    // Bright orange retro digital watch date watermark in bottom-right of photo
    ctx.save();
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.shadowColor = 'rgba(255, 102, 0, 0.85)';
    ctx.shadowBlur = 4;
    ctx.fillStyle = '#FF7E1A';
    ctx.fillText(draft.digitalDateStr, photoX + photoW - 14, photoY + photoH - 12);
    ctx.restore();
  }

  if (isSakura) {
    // Soft pink translucent glow overlay on photo
    ctx.fillStyle = 'rgba(255, 186, 210, 0.14)';
    ctx.fillRect(photoX, photoY, photoW, photoH);

    // Pixel sakura flowers & hearts at all 4 Polaroid corners
    drawPixelSakuraSticker(ctx, 14, 14, 3);
    drawPixelHeartSticker(ctx, POLAROID_W - 44, 15, 4, '#FF7DA5', '#9C3A5A');
    drawPixelHeartSticker(ctx, 14, POLAROID_H - 44, 4, '#FF7DA5', '#9C3A5A');
    drawPixelSakuraSticker(ctx, POLAROID_W - 46, POLAROID_H - 36, 3);
  }

  // 6. Polaroid Bottom White Space Info
  const footerTop = photoY + photoH;
  const leftTextX = 42;
  const rightTextX = POLAROID_W - 42;
  const primaryY = isBW ? footerTop + 42 : footerTop + 52;

  ctx.textBaseline = 'middle';

  // Left: [Name] · [Weight]g [BodyStage]
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px "DotGothic16", "Noto Sans SC", sans-serif';
  ctx.fillStyle = isBW ? '#1C1C1C' : '#4D3322';
  const leftCaption = `${draft.hamsterName} · ${draft.weight}g ${draft.bodyStage}`;
  ctx.fillText(leftCaption, leftTextX, primaryY);

  // Right: Capture date (e.g. 2026.12.08)
  ctx.textAlign = 'right';
  ctx.font = 'bold 18px "DotGothic16", "Noto Sans SC", sans-serif';
  ctx.fillStyle = isBW ? '#4D4D4D' : '#8A674C';
  ctx.fillText(draft.dateStr, rightTextX, primaryY);

  // Subtle decorative divider line & stamp sticker below
  const secondRowY = isBW ? footerTop + 98 : footerTop + 118;
  ctx.textAlign = 'left';
  ctx.font = '15px "DotGothic16", "Noto Sans SC", sans-serif';
  ctx.fillStyle = isBW ? '#5A5A5A' : '#9B7B60';
  ctx.fillText('仓鼠豪宅拍立得纪念', leftTextX, secondRowY + 4);

  // Auto-matched funny action stamp sticker
  drawStampBadge(ctx, draft.stampText, POLAROID_W - 134, secondRowY, filter);
}

export function buildPolaroidExports(
  sourceImage: HTMLImageElement,
  draft: PolaroidDraft,
  filter: PolaroidFilterId
): { fullPngDataUrl: string; thumbDataUrl: string } {
  const fullCanvas = document.createElement('canvas');
  renderPolaroidToCanvas(fullCanvas, sourceImage, draft, filter);
  const fullPngDataUrl = fullCanvas.toDataURL('image/png');

  // Compressed thumbnail for safe localStorage album storage (max 12 photos)
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = 360;
  thumbCanvas.height = Math.round((POLAROID_H / POLAROID_W) * 360);
  const tctx = thumbCanvas.getContext('2d');
  if (tctx) {
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = 'high';
    tctx.drawImage(fullCanvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
  }
  const thumbDataUrl = thumbCanvas.toDataURL('image/jpeg', 0.84);

  return { fullPngDataUrl, thumbDataUrl };
}

export async function downloadPolaroidAsPng(
  dataUrl: string,
  filename: string
): Promise<void> {
  let finalPngUrl = dataUrl;
  if (!dataUrl.startsWith('data:image/png')) {
    const img = await loadImageElement(dataUrl);
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || POLAROID_W;
    c.height = img.naturalHeight || POLAROID_H;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0);
      finalPngUrl = c.toDataURL('image/png');
    }
  }

  const link = document.createElement('a');
  link.href = finalPngUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
