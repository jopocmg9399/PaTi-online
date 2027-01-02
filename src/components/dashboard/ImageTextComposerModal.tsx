import React, { useEffect, useRef, useState } from 'react';
import { AlignLeft, AlignRight, Copy, Download, Loader2, Sparkles, Type, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  ImageTextOverlayDraft,
  OverlayAspect,
  OverlayStylePreset,
  OverlayTextPosition,
  OverlayTheme,
  getOverlayCanvasSize,
  renderImageWithTextCanvas,
  resolveCanvasSafeImageUrl,
  resolveOverlayTextPosition,
} from '../../utils/marketingImageOverlay';

interface ImageTextComposerModalProps {
  draft: ImageTextOverlayDraft | null;
  onClose: () => void;
}

export function ImageTextComposerModal({ draft, onClose }: ImageTextComposerModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [aspect, setAspect] = useState<OverlayAspect>('1:1');
  const [stylePreset, setStylePreset] = useState<OverlayStylePreset>('bottom_card');
  const [theme, setTheme] = useState<OverlayTheme>('dark');
  const [textPosition, setTextPosition] = useState<OverlayTextPosition>('left');
  const [badge, setBadge] = useState('');
  const [headline, setHeadline] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [priceTag, setPriceTag] = useState('');
  const [ctaText, setCtaText] = useState('');
  const [footerText, setFooterText] = useState('');
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    if (!draft) return;
    setAspect(draft.aspect);
    setStylePreset(draft.stylePreset);
    setTheme(draft.theme);
    setTextPosition(resolveOverlayTextPosition(draft.textPosition));
    setBadge(draft.badge);
    setHeadline(draft.headline);
    setSubtitle(draft.subtitle);
    setPriceTag(draft.priceTag || '');
    setCtaText(draft.ctaText);
    setFooterText(draft.footerText);
  }, [draft]);

  useEffect(() => {
    if (!draft) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    setRendering(true);
    const { w, h } = getOverlayCanvasSize(aspect);
    canvas.width = w;
    canvas.height = h;

    const currentDraft: ImageTextOverlayDraft = {
      ...draft,
      aspect,
      stylePreset,
      theme,
      textPosition,
      badge,
      headline,
      subtitle,
      priceTag,
      ctaText,
      footerText,
    };

    const safeUrl = resolveCanvasSafeImageUrl(draft.imageUrl);
    if (!safeUrl) {
      renderImageWithTextCanvas(ctx, w, h, null, currentDraft);
      setRendering(false);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      renderImageWithTextCanvas(ctx, w, h, img, currentDraft);
      setRendering(false);
    };
    img.onerror = () => {
      if (cancelled) return;
      renderImageWithTextCanvas(ctx, w, h, null, currentDraft);
      setRendering(false);
    };
    img.src = safeUrl;

    return () => {
      cancelled = true;
    };
  }, [draft, aspect, stylePreset, theme, textPosition, badge, headline, subtitle, priceTag, ctaText, footerText]);

  if (!draft) return null;

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${draft.suggestedFilename}-${aspect.replace(':', 'x')}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Imagen con texto descargada en alta resolución (PNG).');
    } catch {
      toast.error('No se pudo exportar la imagen por permisos del servidor de origen. Prueba otra imagen.');
    }
  };

  const handleCopyFullText = () => {
    const text = draft.fullCopyToShare || [headline, subtitle, ctaText, footerText].filter(Boolean).join('\n\n');
    navigator.clipboard.writeText(text);
    toast.success('Texto completo copiado para pegar junto a tu imagen.');
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Poner texto sobre la imagen"
    >
      <div className="w-full max-w-5xl rounded-3xl bg-background border border-border shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border shrink-0">
          <div className="min-w-0">
            <h3 className="text-base font-black text-foreground flex items-center gap-2">
              <Type className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="truncate">Poner texto en la imagen propuesta</span>
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Edita el texto, elige el diseño y descarga el PNG listo para publicar en redes.
            </p>
          </div>
          <Button type="button" size="icon" variant="ghost" onClick={onClose} aria-label="Cerrar editor">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-5 overflow-y-auto">
          {/* Preview Canvas */}
          <div className="lg:col-span-6 flex flex-col items-center justify-start gap-3">
            <div className="relative w-full rounded-2xl border border-border bg-muted/40 overflow-hidden flex items-center justify-center p-2">
              {rendering && (
                <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
                  <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
                </div>
              )}
              <canvas
                ref={canvasRef}
                className="max-w-full max-h-[60vh] h-auto w-auto rounded-xl shadow-md"
              />
            </div>
            <div className="flex flex-wrap justify-center gap-2 w-full">
              <Button
                type="button"
                onClick={handleDownloadPng}
                className="h-10 rounded-xl text-xs font-black gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Download className="w-4 h-4" />
                Descargar PNG con texto
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleCopyFullText}
                className="h-10 rounded-xl text-xs font-bold gap-1.5"
              >
                <Copy className="w-4 h-4" />
                Copiar texto
              </Button>
            </div>
          </div>

          {/* Controls */}
          <div className="lg:col-span-6 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <Label className="text-[11px] font-bold">Formato</Label>
                <select
                  value={aspect}
                  onChange={(e) => setAspect(e.target.value as OverlayAspect)}
                  className="w-full h-9 rounded-xl border border-input bg-background px-2.5 text-xs font-bold"
                >
                  <option value="1:1">Cuadrado 1:1</option>
                  <option value="9:16">Historia 9:16</option>
                  <option value="16:9">Banner 16:9</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] font-bold">Diseño</Label>
                <select
                  value={stylePreset}
                  onChange={(e) => setStylePreset(e.target.value as OverlayStylePreset)}
                  className="w-full h-9 rounded-xl border border-input bg-background px-2.5 text-xs font-bold"
                >
                  <option value="bottom_card">Tarjeta inferior</option>
                  <option value="top_bottom">Arriba y abajo</option>
                  <option value="full_poster">Póster completo</option>
                  <option value="side_panel">Panel lateral</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] font-bold">Tema</Label>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as OverlayTheme)}
                  className="w-full h-9 rounded-xl border border-input bg-background px-2.5 text-xs font-bold"
                >
                  <option value="dark">Oscuro elegante</option>
                  <option value="light">Claro PaTí</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-[11px] font-bold">Posición del texto</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={textPosition === 'left' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTextPosition('left')}
                  className="h-9 rounded-xl text-xs font-bold gap-1.5"
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                  Izquierda
                </Button>
                <Button
                  type="button"
                  variant={textPosition === 'right' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTextPosition('right')}
                  className="h-9 rounded-xl text-xs font-bold gap-1.5"
                >
                  <AlignRight className="w-3.5 h-3.5" />
                  Derecha
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label className="text-[11px] font-bold">Etiqueta superior</Label>
                <Input
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="Ej. Lanzamiento · Tienda"
                  className="h-9 rounded-xl text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] font-bold">Precio destacado (opcional)</Label>
                <Input
                  value={priceTag}
                  onChange={(e) => setPriceTag(e.target.value)}
                  placeholder="Ej. $450 DOP"
                  className="h-9 rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-[11px] font-bold">Título principal</Label>
              <Input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Título llamativo"
                className="h-9 rounded-xl text-xs font-bold"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-[11px] font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Texto propuesto sobre la imagen
              </Label>
              <Textarea
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                rows={4}
                placeholder="Escribe o recorta la idea principal para que se lea claro en la imagen"
                className="rounded-xl text-xs leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label className="text-[11px] font-bold">Llamado a la acción</Label>
                <Input
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  placeholder="Ej. ¡Pídelo hoy!"
                  className="h-9 rounded-xl text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] font-bold">Pie (contacto / enlace)</Label>
                <Input
                  value={footerText}
                  onChange={(e) => setFooterText(e.target.value)}
                  placeholder="Ej. pati-plaza-rd.onrender.com"
                  className="h-9 rounded-xl text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
