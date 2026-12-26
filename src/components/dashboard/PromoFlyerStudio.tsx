import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Sparkles, CheckCircle2, Palette } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  BRAND_VISUAL_ASSETS,
  CampaignAudience,
  PromoFlyerTemplate,
  VisualPillar,
  buildPromoFlyerTemplates,
} from '../../utils/socialCampaignKit';

interface PromoFlyerStudioProps {
  audience: CampaignAudience;
  onAudienceChange: (next: CampaignAudience) => void;
  countryName: string;
  currency: string;
  brandName: string;
  founderMonthly: number;
  standardMonthly: number;
  trialDays: number;
  founderOfferEndsLabel: string;
  founderBonusMonths: number;
  defaultContact: string;
  defaultWebsite: string;
}

function getCanvasSize(aspect: '1:1' | '16:9' | '9:16'): { w: number; h: number } {
  if (aspect === '16:9') return { w: 1600, h: 900 };
  if (aspect === '9:16') return { w: 1080, h: 1920 };
  return { w: 1080, h: 1080 };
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

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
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

export function PromoFlyerStudio({
  audience,
  onAudienceChange,
  countryName,
  currency,
  brandName,
  founderMonthly,
  standardMonthly,
  trialDays,
  founderOfferEndsLabel,
  founderBonusMonths,
  defaultContact,
  defaultWebsite,
}: PromoFlyerStudioProps) {
  const templates = useMemo(
    () =>
      buildPromoFlyerTemplates({
        audience,
        countryName,
        currency,
        founderMonthly,
        standardMonthly,
        trialDays,
        founderOfferEndsLabel,
        founderBonusMonths,
      }),
    [
      audience,
      countryName,
      currency,
      founderMonthly,
      standardMonthly,
      trialDays,
      founderOfferEndsLabel,
      founderBonusMonths,
    ]
  );

  const [pillarFilter, setPillarFilter] = useState<'all' | VisualPillar>('all');
  const [selectedId, setSelectedId] = useState<string>('seller-catalog');

  const activeTemplate: PromoFlyerTemplate = useMemo(
    () => templates.find((t) => t.id === selectedId) || templates[0],
    [templates, selectedId]
  );

  const [badge, setBadge] = useState(activeTemplate.badge);
  const [headline, setHeadline] = useState(activeTemplate.headline);
  const [subtitle, setSubtitle] = useState(activeTemplate.subtitle);
  const [bulletsText, setBulletsText] = useState(activeTemplate.bullets.join('\n'));
  const [ctaText, setCtaText] = useState(activeTemplate.ctaText);
  const [contactText, setContactText] = useState(defaultContact);
  const [websiteText, setWebsiteText] = useState(defaultWebsite);
  const [selectedAssetId, setSelectedAssetId] = useState(activeTemplate.assetId);

  const [rendering, setRendering] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync draft fields when template or audience changes
  useEffect(() => {
    setBadge(activeTemplate.badge);
    setHeadline(activeTemplate.headline);
    setSubtitle(activeTemplate.subtitle);
    setBulletsText(activeTemplate.bullets.join('\n'));
    setCtaText(activeTemplate.ctaText);
    setSelectedAssetId(activeTemplate.assetId);
  }, [activeTemplate]);

  useEffect(() => {
    setContactText(defaultContact);
  }, [defaultContact]);

  const selectableAssets = useMemo(
    () => BRAND_VISUAL_ASSETS.filter((a) => a.scope === 'global'),
    []
  );

  const activeAsset = useMemo(
    () => selectableAssets.find((a) => a.id === selectedAssetId) || selectableAssets[0],
    [selectableAssets, selectedAssetId]
  );

  const visibleTemplates = useMemo(
    () => (pillarFilter === 'all' ? templates : templates.filter((t) => t.pillar === pillarFilter)),
    [templates, pillarFilter]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeAsset) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    setRendering(true);
    const { w, h } = getCanvasSize(activeAsset.aspect);
    canvas.width = w;
    canvas.height = h;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      drawPoster(ctx, w, h, img);
      setRendering(false);
    };
    img.onerror = () => {
      if (cancelled) return;
      drawPoster(ctx, w, h, null);
      setRendering(false);
    };
    img.src = activeAsset.url;

    function drawPoster(
      c: CanvasRenderingContext2D,
      width: number,
      height: number,
      bg: HTMLImageElement | null
    ) {
      // Base cream gradient
      const baseGrad = c.createLinearGradient(0, 0, width, height);
      baseGrad.addColorStop(0, '#FFFDF7');
      baseGrad.addColorStop(1, '#F6E6C6');
      c.fillStyle = baseGrad;
      c.fillRect(0, 0, width, height);

      if (bg) {
        drawImageCover(c, bg, 0, 0, width, height);
      }

      const bullets = bulletsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 3);

      const fontSans = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

      if (activeAsset.aspect === '16:9') {
        // Horizontal 1600x900: text panel cleanly on the left half
        const leftGrad = c.createLinearGradient(0, 0, width * 0.66, 0);
        leftGrad.addColorStop(0, 'rgba(255, 250, 238, 0.98)');
        leftGrad.addColorStop(0.72, 'rgba(252, 241, 214, 0.94)');
        leftGrad.addColorStop(1, 'rgba(252, 241, 214, 0)');
        c.fillStyle = leftGrad;
        c.fillRect(0, 0, width * 0.72, height);

        const padX = 86;
        const maxTextW = 720;

        // Brand tag
        c.fillStyle = '#0F5132';
        c.font = `900 28px ${fontSans}`;
        c.fillText(brandName.toUpperCase(), padX, 108);

        // Badge pill
        let cursorY = 145;
        if (badge.trim()) {
          c.font = `900 22px ${fontSans}`;
          const bw = Math.min(maxTextW, c.measureText(badge.trim().toUpperCase()).width + 44);
          c.fillStyle = '#D97706';
          drawRoundedRect(c, padX, cursorY, bw, 46, 23);
          c.fill();
          c.fillStyle = '#FFFFFF';
          c.fillText(badge.trim().toUpperCase(), padX + 22, cursorY + 31);
          cursorY += 78;
        }

        // Headline
        c.fillStyle = '#2B1B0E';
        c.font = `900 66px ${fontSans}`;
        const hLines = wrapText(c, headline, maxTextW).slice(0, 3);
        for (const line of hLines) {
          c.fillText(line, padX, cursorY + 56);
          cursorY += 74;
        }
        cursorY += 12;

        // Subtitle
        c.fillStyle = '#5B432C';
        c.font = `600 30px ${fontSans}`;
        const sLines = wrapText(c, subtitle, maxTextW).slice(0, 2);
        for (const line of sLines) {
          c.fillText(line, padX, cursorY + 26);
          cursorY += 40;
        }
        cursorY += 22;

        // Solution bullets
        for (const b of bullets) {
          c.fillStyle = '#059669';
          c.beginPath();
          c.arc(padX + 14, cursorY + 12, 13, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#FFFFFF';
          c.font = `900 18px ${fontSans}`;
          c.fillText('✓', padX + 7, cursorY + 18);

          c.fillStyle = '#2B1B0E';
          c.font = `700 26px ${fontSans}`;
          c.fillText(b.slice(0, 56), padX + 40, cursorY + 20);
          cursorY += 46;
        }

        // CTA pill
        const ctaY = Math.min(height - 150, Math.max(cursorY + 18, 690));
        c.font = `900 28px ${fontSans}`;
        const ctaW = Math.min(maxTextW, c.measureText(ctaText).width + 76);
        c.fillStyle = '#059669';
        drawRoundedRect(c, padX, ctaY, ctaW, 68, 34);
        c.fill();
        c.fillStyle = '#FFFFFF';
        c.fillText(ctaText, padX + 38, ctaY + 44);

        // Footer contact line
        c.fillStyle = '#4E3620';
        c.font = `700 22px ${fontSans}`;
        const footerLine = [contactText ? `WhatsApp: ${contactText}` : '', websiteText].filter(Boolean).join('  ·  ');
        if (footerLine) {
          c.fillText(footerLine, padX, height - 42);
        }
        return;
      }

      if (activeAsset.aspect === '9:16') {
        // Vertical Story 1080x1920: crisp cream top & espresso-emerald bottom card
        const topGrad = c.createLinearGradient(0, 0, 0, 620);
        topGrad.addColorStop(0, 'rgba(255, 251, 240, 0.98)');
        topGrad.addColorStop(0.75, 'rgba(255, 248, 228, 0.92)');
        topGrad.addColorStop(1, 'rgba(255, 248, 228, 0)');
        c.fillStyle = topGrad;
        c.fillRect(0, 0, width, 640);

        const botGrad = c.createLinearGradient(0, 1260, 0, height);
        botGrad.addColorStop(0, 'rgba(26, 20, 12, 0)');
        botGrad.addColorStop(0.28, 'rgba(28, 20, 12, 0.92)');
        botGrad.addColorStop(1, 'rgba(20, 14, 9, 0.98)');
        c.fillStyle = botGrad;
        c.fillRect(0, 1260, width, height - 1260);

        // Brand
        c.textAlign = 'center';
        c.fillStyle = '#065F46';
        c.font = `900 34px ${fontSans}`;
        c.fillText(brandName.toUpperCase(), width / 2, 118);

        // Badge
        let topY = 158;
        if (badge.trim()) {
          c.font = `900 26px ${fontSans}`;
          const bw = Math.min(width - 140, c.measureText(badge.trim().toUpperCase()).width + 64);
          c.fillStyle = '#D97706';
          drawRoundedRect(c, (width - bw) / 2, topY, bw, 56, 28);
          c.fill();
          c.fillStyle = '#FFFFFF';
          c.fillText(badge.trim().toUpperCase(), width / 2, topY + 37);
          topY += 86;
        }

        // Headline
        c.fillStyle = '#2B1B0E';
        c.font = `900 84px ${fontSans}`;
        const hLines = wrapText(c, headline, width - 130).slice(0, 3);
        for (const line of hLines) {
          c.fillText(line, width / 2, topY + 74);
          topY += 94;
        }

        // Subtitle
        c.fillStyle = '#5B432C';
        c.font = `600 36px ${fontSans}`;
        const sLines = wrapText(c, subtitle, width - 160).slice(0, 2);
        for (const line of sLines) {
          c.fillText(line, width / 2, topY + 36);
          topY += 46;
        }

        // Bottom bullets
        c.textAlign = 'left';
        let by = 1435;
        for (const b of bullets) {
          c.fillStyle = 'rgba(255,255,255,0.12)';
          drawRoundedRect(c, 84, by, width - 168, 70, 20);
          c.fill();

          c.fillStyle = '#10B981';
          c.beginPath();
          c.arc(128, by + 35, 17, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#FFFFFF';
          c.font = `900 22px ${fontSans}`;
          c.fillText('✓', 120, by + 43);

          c.fillStyle = '#FFF9EC';
          c.font = `700 30px ${fontSans}`;
          c.fillText(b.slice(0, 44), 166, by + 45);
          by += 84;
        }

        // Bottom CTA
        c.textAlign = 'center';
        const ctaY = 1715;
        c.fillStyle = '#10B981';
        drawRoundedRect(c, 120, ctaY, width - 240, 86, 43);
        c.fill();
        c.fillStyle = '#FFFFFF';
        c.font = `900 36px ${fontSans}`;
        c.fillText(ctaText, width / 2, ctaY + 56);

        const footerLine = [contactText ? `WhatsApp: ${contactText}` : '', websiteText].filter(Boolean).join('  ·  ');
        if (footerLine) {
          c.fillStyle = '#FCD34D';
          c.font = `700 26px ${fontSans}`;
          c.fillText(footerLine, width / 2, 1858);
        }
        c.textAlign = 'left';
        return;
      }

      // Square 1080x1080
      const topGrad = c.createLinearGradient(0, 0, 0, 390);
      topGrad.addColorStop(0, 'rgba(255, 250, 238, 0.98)');
      topGrad.addColorStop(0.72, 'rgba(255, 247, 224, 0.90)');
      topGrad.addColorStop(1, 'rgba(255, 247, 224, 0)');
      c.fillStyle = topGrad;
      c.fillRect(0, 0, width, 400);

      const botGrad = c.createLinearGradient(0, 745, 0, height);
      botGrad.addColorStop(0, 'rgba(28, 20, 12, 0)');
      botGrad.addColorStop(0.32, 'rgba(28, 20, 12, 0.92)');
      botGrad.addColorStop(1, 'rgba(20, 14, 9, 0.98)');
      c.fillStyle = botGrad;
      c.fillRect(0, 745, width, height - 745);

      // Top bar: brand + badge
      const pad = 56;
      c.fillStyle = '#065F46';
      c.font = `900 26px ${fontSans}`;
      c.fillText(brandName.toUpperCase(), pad, 64);

      if (badge.trim()) {
        c.font = `900 20px ${fontSans}`;
        const bw = Math.min(440, c.measureText(badge.trim().toUpperCase()).width + 38);
        c.fillStyle = '#D97706';
        drawRoundedRect(c, width - pad - bw, 35, bw, 40, 20);
        c.fill();
        c.fillStyle = '#FFFFFF';
        c.textAlign = 'center';
        c.fillText(badge.trim().toUpperCase(), width - pad - bw / 2, 62);
        c.textAlign = 'left';
      }

      // Headline
      let hy = 104;
      c.fillStyle = '#2B1B0E';
      c.font = `900 62px ${fontSans}`;
      const hLines = wrapText(c, headline, width - pad * 2).slice(0, 2);
      for (const line of hLines) {
        c.fillText(line, pad, hy + 50);
        hy += 66;
      }

      // Subtitle
      c.fillStyle = '#5B432C';
      c.font = `600 28px ${fontSans}`;
      const sLines = wrapText(c, subtitle, width - pad * 2).slice(0, 2);
      for (const line of sLines) {
        c.fillText(line, pad, hy + 26);
        hy += 36;
      }

      // Bottom solution bullets
      let by = 815;
      for (const b of bullets) {
        c.fillStyle = '#10B981';
        c.beginPath();
        c.arc(pad + 12, by + 11, 12, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#FFFFFF';
        c.font = `900 17px ${fontSans}`;
        c.fillText('✓', pad + 6, by + 17);

        c.fillStyle = '#FFF9EC';
        c.font = `700 24px ${fontSans}`;
        c.fillText(b.slice(0, 56), pad + 36, by + 19);
        by += 39;
      }

      // Bottom CTA bar
      const ctaY = 958;
      c.font = `900 24px ${fontSans}`;
      const ctaW = Math.min(480, Math.max(280, c.measureText(ctaText).width + 58));
      c.fillStyle = '#10B981';
      drawRoundedRect(c, pad, ctaY, ctaW, 56, 28);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.textAlign = 'center';
      c.fillText(ctaText, pad + ctaW / 2, ctaY + 36);

      // Right contact info
      c.textAlign = 'right';
      if (contactText) {
        c.fillStyle = '#FCD34D';
        c.font = `900 23px ${fontSans}`;
        c.fillText(`WhatsApp: ${contactText}`, width - pad, ctaY + 26);
      }
      if (websiteText) {
        c.fillStyle = 'rgba(255, 249, 236, 0.85)';
        c.font = `600 20px ${fontSans}`;
        c.fillText(websiteText, width - pad, ctaY + 54);
      }
      c.textAlign = 'left';
    }

    return () => {
      cancelled = true;
    };
  }, [activeAsset, badge, headline, subtitle, bulletsText, ctaText, contactText, websiteText, brandName]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `pati-flyer-${activeTemplate.id}-${audience}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Flyer listo descargado en alta resolución (PNG).');
    } catch {
      toast.error('No se pudo exportar el flyer. Intenta de nuevo.');
    }
  };

  return (
    <Card className="rounded-3xl border-amber-500/35 bg-gradient-to-br from-amber-500/5 via-background to-emerald-500/5">
      <CardHeader className="pb-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base font-black flex items-center gap-2">
              <Palette className="w-4 h-4 text-amber-600" />
              Estudio de Flyers de Soluciones (Descarga PNG lista para publicar)
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Elige cualquiera de las 12 plantillas enfocadas en <strong>soluciones para vendedores y clientes</strong>, edita cualquier texto y descárgala sin fechas vencidas ni datos mezclados.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onAudienceChange('shareholder')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                audience === 'shareholder'
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background text-foreground border-border'
              }`}
            >
              País Accionista ({countryName})
            </button>
            <button
              type="button"
              onClick={() => onAudienceChange('cuba')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                audience === 'cuba'
                  ? 'bg-amber-500 text-slate-950 border-amber-500'
                  : 'bg-background text-foreground border-border'
              }`}
            >
              Cuba (Mis redes)
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Pillar filter + preset picker */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all' as const, label: `Todas (${templates.length})` },
              { id: 'seller' as const, label: 'Soluciones Vendedores' },
              { id: 'customer' as const, label: 'Soluciones Clientes' },
              { id: 'launch' as const, label: 'Lanzamiento' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPillarFilter(p.id)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer ${
                  pillarFilter === p.id
                    ? 'bg-foreground text-background border-foreground'
                    : 'bg-background text-muted-foreground border-border hover:text-foreground'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {visibleTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedId(tpl.id)}
                className={`text-left p-2.5 rounded-2xl border transition-all cursor-pointer ${
                  activeTemplate.id === tpl.id
                    ? 'border-emerald-600 bg-emerald-500/10 shadow-sm'
                    : 'border-border bg-background hover:border-amber-500/40'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <Badge variant="outline" className="text-[9px] font-black">
                    {tpl.pillarLabel}
                  </Badge>
                  {activeTemplate.id === tpl.id && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  )}
                </div>
                <div className="text-[11px] font-black text-foreground leading-snug">{tpl.title}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Editor + Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-3 bg-background/80 p-4 rounded-2xl border border-border text-xs">
            <div>
              <Label className="text-[11px] font-bold">Imagen de fondo (PaTí Multipaís)</Label>
              <select
                value={selectedAssetId}
                onChange={(e) => setSelectedAssetId(e.target.value)}
                className="mt-1 w-full h-9 rounded-xl border border-input bg-background px-2.5 text-xs font-bold"
              >
                {selectableAssets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title} ({a.aspect})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <Label className="text-[11px] font-bold">Etiqueta superior</Label>
                <Input value={badge} onChange={(e) => setBadge(e.target.value)} className="mt-1 h-9 rounded-xl text-xs" />
              </div>
              <div>
                <Label className="text-[11px] font-bold">Botón (CTA)</Label>
                <Input value={ctaText} onChange={(e) => setCtaText(e.target.value)} className="mt-1 h-9 rounded-xl text-xs" />
              </div>
            </div>
            <div>
              <Label className="text-[11px] font-bold">Titular principal</Label>
              <Input value={headline} onChange={(e) => setHeadline(e.target.value)} className="mt-1 h-9 rounded-xl text-xs font-bold" />
            </div>
            <div>
              <Label className="text-[11px] font-bold">Subtítulo</Label>
              <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="mt-1 h-9 rounded-xl text-xs" />
            </div>
            <div>
              <Label className="text-[11px] font-bold">3 beneficios / soluciones (uno por línea)</Label>
              <Textarea
                rows={3}
                value={bulletsText}
                onChange={(e) => setBulletsText(e.target.value)}
                className="mt-1 rounded-xl text-xs"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <Label className="text-[11px] font-bold">WhatsApp / contacto</Label>
                <Input
                  value={contactText}
                  onChange={(e) => setContactText(e.target.value)}
                  placeholder="Opcional"
                  className="mt-1 h-9 rounded-xl text-xs"
                />
              </div>
              <div>
                <Label className="text-[11px] font-bold">Enlace web / usuario</Label>
                <Input
                  value={websiteText}
                  onChange={(e) => setWebsiteText(e.target.value)}
                  placeholder="tu-plaza.com"
                  className="mt-1 h-9 rounded-xl text-xs"
                />
              </div>
            </div>
            <Button
              type="button"
              onClick={handleDownloadPng}
              className="w-full h-10 rounded-xl font-black text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
            >
              <Download className="w-4 h-4" />
              Descargar Flyer PNG ({activeAsset.aspect})
            </Button>
          </div>

          <div className="lg:col-span-7 flex flex-col items-center justify-center p-4 rounded-2xl border border-border bg-muted/30 min-h-[340px]">
            {rendering && (
              <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground mb-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Generando vista previa...
              </div>
            )}
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-[560px] rounded-2xl shadow-xl border border-border/60 bg-background"
              style={{ width: 'auto', height: 'auto' }}
            />
            <p className="text-[11px] text-muted-foreground mt-2.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Se exporta en alta resolución ({getCanvasSize(activeAsset.aspect).w} × {getCanvasSize(activeAsset.aspect).h} px) sin marcas de agua.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
