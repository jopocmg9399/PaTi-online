export type OverlayAspect = '1:1' | '16:9' | '9:16';
export type OverlayStylePreset = 'bottom_card' | 'top_bottom' | 'full_poster';
export type OverlayTheme = 'dark' | 'light';

export interface ImageTextOverlayDraft {
  imageUrl: string;
  aspect: OverlayAspect;
  stylePreset: OverlayStylePreset;
  theme: OverlayTheme;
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
      // Omite líneas que son únicamente encabezados de redes o separadores
      if (/^(whatsapp|facebook|instagram|telegram|tiktok|podcast|síguenos|siguenos|enlace|catálogo|catalogo)\s*:?\s*$/i.test(line)) {
        return false;
      }
      if (/^[-–—•·|]+$/.test(line)) return false;
      return line.length >= 12;
    });

  if (cleanedLines.length === 0) return '';

  // Si la primera línea suele ser el gancho o título, priorizarla + siguiente idea corta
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
  const fontSans = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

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

  if (draft.stylePreset === 'full_poster') {
    const wash = ctx.createLinearGradient(0, 0, 0, height);
    if (isDark) {
      wash.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
      wash.addColorStop(0.45, 'rgba(15, 23, 42, 0.62)');
      wash.addColorStop(1, 'rgba(15, 23, 42, 0.92)');
    } else {
      wash.addColorStop(0, 'rgba(255, 253, 247, 0.80)');
      wash.addColorStop(0.5, 'rgba(255, 248, 230, 0.76)');
      wash.addColorStop(1, 'rgba(246, 230, 198, 0.94)');
    }
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);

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
      ctx.fillText(draft.brandName.trim().toUpperCase(), padX, y);
      y += isWide ? 42 : 52;
    }

    if (draft.badge.trim()) {
      ctx.font = `900 ${isWide ? 20 : 24}px ${fontSans}`;
      const bw = Math.min(textMaxW, ctx.measureText(draft.badge.trim().toUpperCase()).width + 44);
      ctx.fillStyle = accentBg;
      drawRoundedRect(ctx, padX, y, bw, isWide ? 44 : 50, 25);
      ctx.fill();
      ctx.fillStyle = accentText;
      ctx.fillText(draft.badge.trim().toUpperCase(), padX + 22, y + (isWide ? 29 : 33));
      y += isWide ? 88 : 104;
    }

    ctx.fillStyle = primaryText;
    ctx.font = `900 ${headlineSize}px ${fontSans}`;
    hLines.forEach((line) => {
      ctx.fillText(line, padX, y);
      y += headlineSize * 1.15;
    });

    if (draft.priceTag?.trim()) {
      y += 14;
      const pSize = isWide ? 44 : 54;
      ctx.font = `900 ${pSize}px ${fontSans}`;
      const pw = Math.min(textMaxW, ctx.measureText(draft.priceTag.trim()).width + 52);
      ctx.fillStyle = '#059669';
      drawRoundedRect(ctx, padX, y - pSize * 0.85, pw, pSize * 1.25, 22);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(draft.priceTag.trim(), padX + 26, y + pSize * 0.08);
      y += pSize * 0.95;
    }

    y += 16;
    ctx.fillStyle = mutedText;
    ctx.font = `600 ${subSize}px ${fontSans}`;
    sLines.forEach((line) => {
      ctx.fillText(line, padX, y);
      y += subSize * 1.3;
    });

    const footerY = height - (isWide ? 105 : 130);
    if (draft.ctaText.trim()) {
      ctx.font = `900 ${isWide ? 24 : 28}px ${fontSans}`;
      const ctaW = Math.min(textMaxW, ctx.measureText(draft.ctaText.trim()).width + 56);
      ctx.fillStyle = '#059669';
      drawRoundedRect(ctx, padX, footerY - 56, ctaW, 64, 32);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(draft.ctaText.trim(), padX + 28, footerY - 15);
    }

    if (draft.footerText.trim()) {
      ctx.fillStyle = mutedText;
      ctx.font = `700 ${isWide ? 22 : 24}px ${fontSans}`;
      ctx.fillText(draft.footerText.trim().slice(0, 72), padX, height - (isWide ? 42 : 52));
    }
    return;
  }

  // Para 'bottom_card' y 'top_bottom': dejamos la foto protagonista y usamos degradado superior/inferior
  const topShade = ctx.createLinearGradient(0, 0, 0, height * 0.28);
  topShade.addColorStop(0, isDark ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 253, 247, 0.78)');
  topShade.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topShade;
  ctx.fillRect(0, 0, width, height * 0.28);

  const topY = isWide ? 52 : isTall ? 72 : 52;
  if (draft.stylePreset === 'top_bottom') {
    if (draft.badge.trim()) {
      ctx.font = `900 ${isWide ? 20 : 24}px ${fontSans}`;
      const bw = Math.min(textMaxW * 0.7, ctx.measureText(draft.badge.trim().toUpperCase()).width + 44);
      ctx.fillStyle = accentBg;
      drawRoundedRect(ctx, cardMargin, topY, bw, isWide ? 44 : 52, 26);
      ctx.fill();
      ctx.fillStyle = accentText;
      ctx.fillText(draft.badge.trim().toUpperCase(), cardMargin + 22, topY + (isWide ? 29 : 34));
    }

    if (draft.priceTag?.trim()) {
      const pSize = isWide ? 36 : 44;
      ctx.font = `900 ${pSize}px ${fontSans}`;
      const pText = draft.priceTag.trim();
      const pw = Math.min(textMaxW * 0.5, ctx.measureText(pText).width + 48);
      const px = width - cardMargin - pw;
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
    ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255, 253, 247, 0.90)';
    drawRoundedRect(ctx, cardMargin, topY, bw, 44, 22);
    ctx.fill();
    ctx.fillStyle = brandColor;
    ctx.fillText(bText, cardMargin + 20, topY + 29);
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

  let cardH = isWide ? 60 : 68; // padding top + bottom
  if (showInlineBadge || showInlinePrice) cardH += isWide ? 52 : 60;
  cardH += hLines.length * (headlineSize * 1.16);
  if (sLines.length > 0) cardH += 14 + sLines.length * (subSize * 1.28);
  if (showCtaFooter) cardH += isWide ? 70 : 80;

  const cardX = cardMargin;
  const cardY = height - cardMargin - cardH;

  // Sombra sutil y fondo de tarjeta
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255, 253, 247, 0.94)';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.fill();
  ctx.restore();

  // Borde fino de marca
  ctx.strokeStyle = isDark ? 'rgba(251, 191, 36, 0.45)' : 'rgba(217, 119, 6, 0.35)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.stroke();

  let cy = cardY + (isWide ? 36 : 42);
  const innerX = cardX + (isWide ? 42 : 34);

  if (showInlineBadge || showInlinePrice) {
    if (showInlineBadge) {
      ctx.font = `900 ${isWide ? 18 : 20}px ${fontSans}`;
      const bw = Math.min(textMaxW * 0.62, ctx.measureText(draft.badge.trim().toUpperCase()).width + 36);
      ctx.fillStyle = accentBg;
      drawRoundedRect(ctx, innerX, cy - 22, bw, 38, 19);
      ctx.fill();
      ctx.fillStyle = accentText;
      ctx.fillText(draft.badge.trim().toUpperCase(), innerX + 18, cy + 4);
    }
    if (showInlinePrice && draft.priceTag) {
      ctx.font = `900 ${isWide ? 28 : 34}px ${fontSans}`;
      const pText = draft.priceTag.trim();
      const pw = Math.min(textMaxW * 0.45, ctx.measureText(pText).width + 36);
      const px = cardX + cardW - (isWide ? 42 : 34) - pw;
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
    ctx.fillText(line, innerX, cy + headlineSize * 0.45);
    cy += headlineSize * 1.16;
  });

  if (sLines.length > 0) {
    cy += 10;
    ctx.fillStyle = mutedText;
    ctx.font = `600 ${subSize}px ${fontSans}`;
    sLines.forEach((line) => {
      ctx.fillText(line, innerX, cy + subSize * 0.45);
      cy += subSize * 1.28;
    });
  }

  if (showCtaFooter) {
    const footY = cardY + cardH - (isWide ? 26 : 32);
    if (draft.ctaText.trim()) {
      ctx.font = `900 ${isWide ? 20 : 22}px ${fontSans}`;
      const cText = draft.ctaText.trim();
      const cw = Math.min(textMaxW * 0.56, ctx.measureText(cText).width + 44);
      ctx.fillStyle = '#059669';
      drawRoundedRect(ctx, innerX, footY - 36, cw, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(cText, innerX + 22, footY - 4);
    }
    if (draft.footerText.trim()) {
      ctx.fillStyle = brandColor;
      ctx.font = `800 ${isWide ? 19 : 21}px ${fontSans}`;
      const fText = draft.footerText.trim().slice(0, 48);
      const fw = ctx.measureText(fText).width;
      const fx = draft.ctaText.trim()
        ? cardX + cardW - (isWide ? 42 : 34) - fw
        : innerX;
      ctx.fillText(fText, Math.max(innerX, fx), footY - 4);
    }
  }
}
