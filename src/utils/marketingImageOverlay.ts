export type OverlayAspect = '1:1' | '16:9' | '9:16';
export type OverlayStylePreset = 'bottom_card' | 'top_bottom' | 'full_poster' | 'side_panel';
export type OverlayTheme = 'dark' | 'light';
export type OverlayTextPosition = 'left' | 'right';

export interface ImageTextOverlayDraft {
  imageUrl: string;
  aspect: OverlayAspect;
  stylePreset: OverlayStylePreset;
  theme: OverlayTheme;
  textPosition?: OverlayTextPosition;
  brandName: string;
  badge: string;
  headline: string;
  subtitle: string;
  priceTag?: string;
  ctaText: string;
  footerText: string;
  suggestedFilename: string;
  fullCopyToShare?: string;
}

export function getOverlayCanvasSize(aspect: OverlayAspect): { w: number; h: number } {
  if (aspect === '16:9') return { w: 1600, h: 900 };
  if (aspect === '9:16') return { w: 1080, h: 1920 };
  return { w: 1080, h: 1080 };
}

/**
 * Calcula la alineación efectiva del bloque de texto (por defecto 'left').
 */
export function resolveOverlayTextPosition(position?: OverlayTextPosition): OverlayTextPosition {
  return position === 'right' ? 'right' : 'left';
}

/**
 * Extrae una frase corta y legible desde el texto propuesto de una publicación,
 * quitando URLs largas, hashtags y ruido visual para que luzca bien sobre la imagen.
 */
export function extractOverlayTextFromCopy(rawCopy: string, maxChars = 155): string {
  const cleanedLines = (rawCopy || '')
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/https?:\/\/\S+/gi, '')
        .replace(/#[a-z0-9_áéíóúüñ]+/gi, '')
        .replace(/[*_`]+/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter((line) => {
      if (!line) return false;
      if (/^(whatsapp|facebook|instagram|telegram|tiktok|podcast|síguenos|siguenos|enlace|catálogo|catalogo)\s*:?\s*$/i.test(line)) {
        return false;
      }
      if (/^[-–—•·|]+$/.test(line)) return false;
      return line.length >= 12;
    });

  if (cleanedLines.length === 0) return '';

  let combined = cleanedLines[0];
  if (combined.length < 70 && cleanedLines[1]) {
    combined = `${combined} · ${cleanedLines[1]}`;
  }

  if (combined.length <= maxChars) return combined;
  const slice = combined.slice(0, maxChars).trim();
  const lastSpace = slice.lastIndexOf(' ');
  return `${(lastSpace > 40 ? slice.slice(0, lastSpace) : slice).trim()}...`;
}

/**
 * Devuelve una URL segura para exportar en Canvas sin bloqueos CORS.
 * Las imágenes externas http(s) pasan por el proxy interno `/api/proxy-image`.
 */
export function resolveCanvasSafeImageUrl(rawUrl: string, currentOrigin?: string): string {
  const url = (rawUrl || '').trim();
  if (!url) return '';
  if (url.startsWith('/') || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    const origin =
      currentOrigin ??
      (typeof window !== 'undefined' ? window.location.origin : undefined);
    if (origin && parsed.origin === origin) {
      return url;
    }
    return `/api/proxy-image?url=${encodeURIComponent(url)}`;
  } catch {
    return url;
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(dw / iw, dh / ih);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = (iw - sw) / 2;
  const sy = (ih - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

export function renderImageWithTextCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: HTMLImageElement | null,
  draft: ImageTextOverlayDraft
) {
  const isDark = draft.theme === 'dark';
  const isWide = draft.aspect === '16:9';
  const isTall = draft.aspect === '9:16';
  const isRight = resolveOverlayTextPosition(draft.textPosition) === 'right';
  const fontSans = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

  ctx.save();
  ctx.textAlign = 'left';

  // Fondo base elegante
  const baseGrad = ctx.createLinearGradient(0, 0, width, height);
  if (isDark) {
    baseGrad.addColorStop(0, '#0F172A');
    baseGrad.addColorStop(1, '#1E293B');
  } else {
    baseGrad.addColorStop(0, '#FFFDF7');
    baseGrad.addColorStop(1, '#F6E6C6');
  }
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  if (bg) {
    drawImageCover(ctx, bg, 0, 0, width, height);
  }

  const padX = isWide ? 72 : 56;
  const cardMargin = isWide ? 48 : 42;
  const cardW = width - cardMargin * 2;
  const textMaxW = cardW - (isWide ? 84 : 64);

  const primaryText = isDark ? '#FFFFFF' : '#0F172A';
  const mutedText = isDark ? 'rgba(226, 232, 240, 0.92)' : '#334155';
  const accentBg = '#F59E0B';
  const accentText = '#0F172A';
  const brandColor = isDark ? '#FCD34D' : '#065F46';

  const drawAlignedText = (text: string, y: number, leftX: number, rightX: number) => {
    ctx.textAlign = isRight ? 'right' : 'left';
    ctx.fillText(text, isRight ? rightX : leftX, y);
    ctx.textAlign = 'left';
  };

  const getBoxX = (boxW: number, leftX: number, rightX: number) => (isRight ? rightX - boxW : leftX);

  // Diseño nuevo: PANEL LATERAL (izquierda o derecha dejando la otra mitad de la foto libre)
  if (draft.stylePreset === 'side_panel') {
    const panelW = isWide ? Math.round(width * 0.46) : isTall ? Math.round(width * 0.64) : Math.round(width * 0.56);
    const panelX = isRight ? width - panelW - cardMargin : cardMargin;
    const panelY = cardMargin;
    const panelH = height - cardMargin * 2;
    const innerPad = isWide ? 42 : 34;
    const innerLeft = panelX + innerPad;
    const innerRight = panelX + panelW - innerPad;
    const innerMaxW = panelW - innerPad * 2;

    // Degradado suave hacia el lado del panel para legibilidad manteniendo la foto viva del otro lado
    const sideGrad = isRight
      ? ctx.createLinearGradient(width, 0, width * 0.25, 0)
      : ctx.createLinearGradient(0, 0, width * 0.75, 0);
    if (isDark) {
      sideGrad.addColorStop(0, 'rgba(15, 23, 42, 0.85)');
      sideGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    } else {
      sideGrad.addColorStop(0, 'rgba(255, 253, 247, 0.85)');
      sideGrad.addColorStop(1, 'rgba(255, 253, 247, 0)');
    }
    ctx.fillStyle = sideGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.90)' : 'rgba(255, 253, 247, 0.94)';
    drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 32);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = isDark ? 'rgba(251, 191, 36, 0.45)' : 'rgba(217, 119, 6, 0.35)';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 32);
    ctx.stroke();

    const headlineSize = isWide ? 44 : isTall ? 54 : 46;
    const subSize = isWide ? 24 : isTall ? 30 : 26;
    ctx.font = `900 ${headlineSize}px ${fontSans}`;
    const hLines = wrapCanvasText(ctx, draft.headline, innerMaxW).slice(0, 4);
    ctx.font = `600 ${subSize}px ${fontSans}`;
    const sLines = wrapCanvasText(ctx, draft.subtitle, innerMaxW).slice(0, 6);

    let y = panelY + (isWide ? 64 : isTall ? 110 : 74);

    if (draft.brandName.trim()) {
      ctx.fillStyle = brandColor;
      ctx.font = `900 ${isWide ? 22 : 24}px ${fontSans}`;
      drawAlignedText(draft.brandName.trim().toUpperCase(), y, innerLeft, innerRight);
      y += isWide ? 36 : 44;
    }

    if (draft.badge.trim()) {
      ctx.font = `900 ${isWide ? 18 : 20}px ${fontSans}`;
      const bLabel = draft.badge.trim().toUpperCase();
      const bw = Math.min(innerMaxW, ctx.measureText(bLabel).width + 38);
      const bx = getBoxX(bw, innerLeft, innerRight);
      ctx.fillStyle = accentBg;
      drawRoundedRect(ctx, bx, y, bw, 42, 21);
      ctx.fill();
      ctx.fillStyle = accentText;
      ctx.textAlign = 'left';
      ctx.fillText(bLabel, bx + 19, y + 28);
      y += 72;
    }

    ctx.fillStyle = primaryText;
    ctx.font = `900 ${headlineSize}px ${fontSans}`;
    hLines.forEach((line) => {
      drawAlignedText(line, y, innerLeft, innerRight);
      y += headlineSize * 1.15;
    });

    if (draft.priceTag?.trim()) {
      y += 14;
      const pSize = isWide ? 36 : 42;
      ctx.font = `900 ${pSize}px ${fontSans}`;
      const pText = draft.priceTag.trim();
      const pw = Math.min(innerMaxW, ctx.measureText(pText).width + 44);
      const px = getBoxX(pw, innerLeft, innerRight);
      ctx.fillStyle = '#059669';
      drawRoundedRect(ctx, px, y - pSize * 0.8, pw, pSize * 1.25, 20);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.fillText(pText, px + 22, y + pSize * 0.08);
      y += pSize * 1.05;
    }

    if (sLines.length > 0) {
      y += 12;
      ctx.fillStyle = mutedText;
      ctx.font = `600 ${subSize}px ${fontSans}`;
      sLines.forEach((line) => {
        drawAlignedText(line, y, innerLeft, innerRight);
        y += subSize * 1.3;
      });
    }

    const footerBottom = panelY + panelH - innerPad;
    if (draft.ctaText.trim()) {
      ctx.font = `900 ${isWide ? 22 : 24}px ${fontSans}`;
      const cText = draft.ctaText.trim();
      const cw = Math.min(innerMaxW, ctx.measureText(cText).width + 48);
      const cx = getBoxX(cw, innerLeft, innerRight);
      ctx.fillStyle = '#059669';
      drawRoundedRect(ctx, cx, footerBottom - (draft.footerText.trim() ? 98 : 54), cw, 56, 28);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.fillText(cText, cx + 24, footerBottom - (draft.footerText.trim() ? 62 : 18));
    }

    if (draft.footerText.trim()) {
      ctx.fillStyle = mutedText;
      ctx.font = `700 ${isWide ? 19 : 21}px ${fontSans}`;
      drawAlignedText(draft.footerText.trim().slice(0, 42), footerBottom - 6, innerLeft, innerRight);
    }

    ctx.restore();
    return;
  }

  if (draft.stylePreset === 'full_poster') {
    const wash = isRight
      ? ctx.createLinearGradient(width, 0, 0, height)
      : ctx.createLinearGradient(0, 0, 0, height);
    if (isDark) {
      wash.addColorStop(0, 'rgba(15, 23, 42, 0.86)');
      wash.addColorStop(0.5, 'rgba(15, 23, 42, 0.65)');
      wash.addColorStop(1, 'rgba(15, 23, 42, 0.90)');
    } else {
      wash.addColorStop(0, 'rgba(255, 253, 247, 0.88)');
      wash.addColorStop(0.5, 'rgba(255, 248, 230, 0.76)');
      wash.addColorStop(1, 'rgba(246, 230, 198, 0.94)');
    }
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);

    const leftX = padX;
    const rightX = width - padX;
    const headlineSize = isWide ? 56 : isTall ? 72 : 62;
    const subSize = isWide ? 30 : isTall ? 38 : 34;

    ctx.font = `900 ${headlineSize}px ${fontSans}`;
    const hLines = wrapCanvasText(ctx, draft.headline, textMaxW).slice(0, 3);
    ctx.font = `600 ${subSize}px ${fontSans}`;
    const sLines = wrapCanvasText(ctx, draft.subtitle, textMaxW).slice(0, 4);

    let y = isWide ? 140 : isTall ? 260 : 175;
    if (draft.brandName.trim()) {
      ctx.fillStyle = brandColor;
      ctx.font = `900 ${isWide ? 26 : 30}px ${fontSans}`;
      drawAlignedText(draft.brandName.trim().toUpperCase(), y, leftX, rightX);
      y += isWide ? 42 : 52;
    }

    if (draft.badge.trim()) {
      ctx.font = `900 ${isWide ? 20 : 24}px ${fontSans}`;
      const bLabel = draft.badge.trim().toUpperCase();
      const bw = Math.min(textMaxW, ctx.measureText(bLabel).width + 44);
      const bx = getBoxX(bw, leftX, rightX);
      ctx.fillStyle = accentBg;
      drawRoundedRect(ctx, bx, y, bw, isWide ? 44 : 50, 25);
      ctx.fill();
      ctx.fillStyle = accentText;
      ctx.textAlign = 'left';
      ctx.fillText(bLabel, bx + 22, y + (isWide ? 29 : 33));
      y += isWide ? 88 : 104;
    }

    ctx.fillStyle = primaryText;
    ctx.font = `900 ${headlineSize}px ${fontSans}`;
    hLines.forEach((line) => {
      drawAlignedText(line, y, leftX, rightX);
      y += headlineSize * 1.15;
    });

    if (draft.priceTag?.trim()) {
      y += 14;
      const pSize = isWide ? 44 : 54;
      ctx.font = `900 ${pSize}px ${fontSans}`;
      const pText = draft.priceTag.trim();
      const pw = Math.min(textMaxW, ctx.measureText(pText).width + 52);
      const px = getBoxX(pw, leftX, rightX);
      ctx.fillStyle = '#059669';
      drawRoundedRect(ctx, px, y - pSize * 0.85, pw, pSize * 1.25, 22);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.fillText(pText, px + 26, y + pSize * 0.08);
      y += pSize * 0.95;
    }

    y += 16;
    ctx.fillStyle = mutedText;
    ctx.font = `600 ${subSize}px ${fontSans}`;
    sLines.forEach((line) => {
      drawAlignedText(line, y, leftX, rightX);
      y += subSize * 1.3;
    });

    const footerY = height - (isWide ? 105 : 130);
    if (draft.ctaText.trim()) {
      ctx.font = `900 ${isWide ? 24 : 28}px ${fontSans}`;
      const cText = draft.ctaText.trim();
      const ctaW = Math.min(textMaxW, ctx.measureText(cText).width + 56);
      const cx = getBoxX(ctaW, leftX, rightX);
      ctx.fillStyle = '#059669';
      drawRoundedRect(ctx, cx, footerY - 56, ctaW, 64, 32);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.fillText(cText, cx + 28, footerY - 15);
    }

    if (draft.footerText.trim()) {
      ctx.fillStyle = mutedText;
      ctx.font = `700 ${isWide ? 22 : 24}px ${fontSans}`;
      drawAlignedText(draft.footerText.trim().slice(0, 72), height - (isWide ? 42 : 52), leftX, rightX);
    }

    ctx.restore();
    return;
  }

  // Para 'bottom_card' y 'top_bottom': dejamos la foto protagonista y alineamos izquierda/derecha
  const topShade = ctx.createLinearGradient(0, 0, 0, height * 0.28);
  topShade.addColorStop(0, isDark ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 253, 247, 0.78)');
  topShade.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topShade;
  ctx.fillRect(0, 0, width, height * 0.28);

  const topY = isWide ? 52 : isTall ? 72 : 52;
  if (draft.stylePreset === 'top_bottom') {
    if (draft.badge.trim()) {
      ctx.font = `900 ${isWide ? 20 : 24}px ${fontSans}`;
      const bLabel = draft.badge.trim().toUpperCase();
      const bw = Math.min(textMaxW * 0.7, ctx.measureText(bLabel).width + 44);
      const bx = isRight ? width - cardMargin - bw : cardMargin;
      ctx.fillStyle = accentBg;
      drawRoundedRect(ctx, bx, topY, bw, isWide ? 44 : 52, 26);
      ctx.fill();
      ctx.fillStyle = accentText;
      ctx.fillText(bLabel, bx + 22, topY + (isWide ? 29 : 34));
    }

    if (draft.priceTag?.trim()) {
      const pSize = isWide ? 36 : 44;
      ctx.font = `900 ${pSize}px ${fontSans}`;
      const pText = draft.priceTag.trim();
      const pw = Math.min(textMaxW * 0.5, ctx.measureText(pText).width + 48);
      const px = isRight ? cardMargin : width - cardMargin - pw;
      ctx.fillStyle = '#059669';
      drawRoundedRect(ctx, px, topY - 4, pw, pSize + 24, 24);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(pText, px + 24, topY + pSize - 2);
    }
  } else if (draft.brandName.trim()) {
    ctx.font = `900 ${isWide ? 20 : 22}px ${fontSans}`;
    const bText = draft.brandName.trim().toUpperCase();
    const bw = Math.min(textMaxW, ctx.measureText(bText).width + 40);
    const bx = isRight ? width - cardMargin - bw : cardMargin;
    ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255, 253, 247, 0.90)';
    drawRoundedRect(ctx, bx, topY, bw, 44, 22);
    ctx.fill();
    ctx.fillStyle = brandColor;
    ctx.fillText(bText, bx + 20, topY + 29);
  }

  // Cálculo dinámico de altura de la tarjeta inferior
  const headlineSize = isWide ? 40 : isTall ? 52 : 44;
  const subSize = isWide ? 24 : isTall ? 30 : 26;
  ctx.font = `900 ${headlineSize}px ${fontSans}`;
  const hLines = wrapCanvasText(ctx, draft.headline, textMaxW).slice(0, 2);
  ctx.font = `600 ${subSize}px ${fontSans}`;
  const sLines = wrapCanvasText(ctx, draft.subtitle, textMaxW).slice(0, 3);

  const showInlineBadge = draft.stylePreset === 'bottom_card' && Boolean(draft.badge.trim());
  const showInlinePrice = draft.stylePreset === 'bottom_card' && Boolean(draft.priceTag?.trim());
  const showCtaFooter = Boolean(draft.ctaText.trim() || draft.footerText.trim());

  let cardH = isWide ? 60 : 68;
  if (showInlineBadge || showInlinePrice) cardH += isWide ? 52 : 60;
  cardH += hLines.length * (headlineSize * 1.16);
  if (sLines.length > 0) cardH += 14 + sLines.length * (subSize * 1.28);
  if (showCtaFooter) cardH += isWide ? 70 : 80;

  const cardX = cardMargin;
  const cardY = height - cardMargin - cardH;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255, 253, 247, 0.94)';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = isDark ? 'rgba(251, 191, 36, 0.45)' : 'rgba(217, 119, 6, 0.35)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.stroke();

  let cy = cardY + (isWide ? 36 : 42);
  const innerPad = isWide ? 42 : 34;
  const innerLeft = cardX + innerPad;
  const innerRight = cardX + cardW - innerPad;

  if (showInlineBadge || showInlinePrice) {
    if (showInlineBadge) {
      ctx.font = `900 ${isWide ? 18 : 20}px ${fontSans}`;
      const bLabel = draft.badge.trim().toUpperCase();
      const bw = Math.min(textMaxW * 0.62, ctx.measureText(bLabel).width + 36);
      const bx = isRight ? innerRight - bw : innerLeft;
      ctx.fillStyle = accentBg;
      drawRoundedRect(ctx, bx, cy - 22, bw, 38, 19);
      ctx.fill();
      ctx.fillStyle = accentText;
      ctx.fillText(bLabel, bx + 18, cy + 4);
    }
    if (showInlinePrice && draft.priceTag) {
      ctx.font = `900 ${isWide ? 28 : 34}px ${fontSans}`;
      const pText = draft.priceTag.trim();
      const pw = Math.min(textMaxW * 0.45, ctx.measureText(pText).width + 36);
      const px = isRight ? innerLeft : innerRight - pw;
      ctx.fillStyle = '#059669';
      drawRoundedRect(ctx, px, cy - 26, pw, 46, 18);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(pText, px + 18, cy + 8);
    }
    cy += isWide ? 56 : 64;
  }

  ctx.fillStyle = primaryText;
  ctx.font = `900 ${headlineSize}px ${fontSans}`;
  hLines.forEach((line) => {
    drawAlignedText(line, cy + headlineSize * 0.45, innerLeft, innerRight);
    cy += headlineSize * 1.16;
  });

  if (sLines.length > 0) {
    cy += 10;
    ctx.fillStyle = mutedText;
    ctx.font = `600 ${subSize}px ${fontSans}`;
    sLines.forEach((line) => {
      drawAlignedText(line, cy + subSize * 0.45, innerLeft, innerRight);
      cy += subSize * 1.28;
    });
  }

  if (showCtaFooter) {
    const footY = cardY + cardH - (isWide ? 26 : 32);
    if (draft.ctaText.trim()) {
      ctx.font = `900 ${isWide ? 20 : 22}px ${fontSans}`;
      const cText = draft.ctaText.trim();
      const cw = Math.min(textMaxW * 0.56, ctx.measureText(cText).width + 44);
      const cx = isRight ? innerRight - cw : innerLeft;
      ctx.fillStyle = '#059669';
      drawRoundedRect(ctx, cx, footY - 36, cw, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(cText, cx + 22, footY - 4);
    }
    if (draft.footerText.trim()) {
      ctx.fillStyle = brandColor;
      ctx.font = `800 ${isWide ? 19 : 21}px ${fontSans}`;
      const fText = draft.footerText.trim().slice(0, 48);
      const fw = ctx.measureText(fText).width;
      const fx = isRight
        ? innerLeft
        : draft.ctaText.trim()
        ? Math.max(innerLeft, innerRight - fw)
        : innerLeft;
      ctx.fillText(fText, fx, footY - 4);
    }
  }

  ctx.restore();
}
