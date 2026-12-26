import React, { useEffect, useMemo, useState } from 'react';
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import {
  CalendarDays,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Share2,
  Sparkles,
  Store as StoreIcon,
  Type,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { db } from '../../firebase';
import {
  PlatformSettings,
  Product,
  ShareholderProfile,
  Store,
} from '../../types';
import {
  COUNTRY_PRESET_LIST,
  isCubaProfile,
  resolveActiveCountryProfile,
} from '../../config/countryProfiles';
import { formatLaunchDateEs, computeLaunchSchedule } from '../../utils/saasPlans';
import {
  BRAND_VISUAL_ASSETS,
  CampaignAudience,
  buildSocialLaunchCalendar,
  buildSocialScriptMarkdown,
} from '../../utils/socialCampaignKit';
import {
  PromoChannel,
  buildDailyProductPromoCopy,
  pickDailyFeaturedProducts,
} from '../../utils/dailyProductPromoter';
import { getSocialNetworkOption, normalizeSocialProfiles } from '../../utils/socialProfiles';
import { PromoFlyerStudio } from './PromoFlyerStudio';
import { ImageTextComposerModal } from './ImageTextComposerModal';
import {
  ImageTextOverlayDraft,
  extractOverlayTextFromCopy,
} from '../../utils/marketingImageOverlay';

export type SocialHubSection = 'calendar' | 'daily' | 'gallery';

interface SocialCampaignHubProps {
  section: SocialHubSection;
  shareholderOnly?: boolean;
  shareholderEmail?: string;
  shareholderId?: string;
}

const DAILY_LOG_STORAGE_KEY = 'pati_daily_promo_published_log_v1';

function getTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function loadPublishedLog(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(DAILY_LOG_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function triggerMarkdownDownload(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function SocialCampaignHub({
  section,
  shareholderOnly = false,
  shareholderEmail,
  shareholderId,
}: SocialCampaignHubProps) {
  const [loading, setLoading] = useState(true);
  const [platformSettings, setPlatformSettings] = useState<Partial<PlatformSettings> | null>(null);
  const [shareholders, setShareholders] = useState<ShareholderProfile[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // Calendar state
  const [audience, setAudience] = useState<CampaignAudience>('shareholder');
  const [selectedShareholderId, setSelectedShareholderId] = useState<string>('');
  const [stageFilter, setStageFilter] = useState<string>('all');

  // Daily promoter state
  const [promoDate, setPromoDate] = useState<string>(getTodayIso());
  const [dailyCount, setDailyCount] = useState<1 | 2>(2);
  const [rerollOffset, setRerollOffset] = useState<number>(0);
  const [promoChannel, setPromoChannel] = useState<PromoChannel>('facebook');
  const [publishedLog, setPublishedLog] = useState<Record<string, string[]>>(() => loadPublishedLog());
  const [composerDraft, setComposerDraft] = useState<ImageTextOverlayDraft | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        try {
          const res = await fetch('/api/platform-settings');
          if (res.ok && active) {
            setPlatformSettings(await res.json());
          }
        } catch {}

        try {
          const snap = await getDoc(doc(db, 'platform_settings', 'global'));
          if (snap.exists() && active) {
            setPlatformSettings((prev) => ({ ...(prev || {}), ...(snap.data() as Partial<PlatformSettings>) }));
          }
        } catch {}

        try {
          const normalizedEmail = (shareholderEmail || '').trim().toLowerCase();
          const shQuery = shareholderOnly
            ? normalizedEmail
              ? query(collection(db, 'shareholders'), where('email', '==', normalizedEmail), limit(10))
              : null
            : query(collection(db, 'shareholders'), limit(50));
          if (shQuery) {
            const shSnap = await getDocs(shQuery);
            if (active) {
              const list = shSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShareholderProfile, 'id'>) }));
              setShareholders(list);
              if (shareholderId && list.some((s) => s.id === shareholderId)) {
                setSelectedShareholderId(shareholderId);
              } else if (list.length > 0) {
                setSelectedShareholderId(list[0].id);
              }
            }
          }
        } catch {}

        try {
          const stSnap = await getDocs(query(collection(db, 'stores'), limit(200)));
          if (active) {
            setStores(stSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Store, 'id'>) })));
          }
        } catch {}

        try {
          const prSnap = await getDocs(query(collection(db, 'products'), limit(400)));
          if (active) {
            setProducts(prSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) })));
          }
        } catch {}
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [shareholderOnly, shareholderEmail, shareholderId]);

  const activePlatformProfile = useMemo(
    () => resolveActiveCountryProfile(platformSettings),
    [platformSettings]
  );

  const selectedShareholder = useMemo(
    () => shareholders.find((s) => s.id === selectedShareholderId) || shareholders[0] || null,
    [shareholders, selectedShareholderId]
  );

  const shareholderCountryProfile = useMemo(() => {
    if (selectedShareholder) {
      const found = COUNTRY_PRESET_LIST.find((p) => p.code === selectedShareholder.countryCode);
      if (found) return found;
    }
    return isCubaProfile(activePlatformProfile)
      ? COUNTRY_PRESET_LIST.find((p) => p.code === 'DO') || activePlatformProfile
      : activePlatformProfile;
  }, [selectedShareholder, activePlatformProfile]);

  const adminSocials = useMemo(
    () => normalizeSocialProfiles(platformSettings?.socialProfiles),
    [platformSettings]
  );

  const shareholderSocials = useMemo(
    () => normalizeSocialProfiles(selectedShareholder?.socialProfiles),
    [selectedShareholder]
  );

  const computedSchedule = useMemo(
    () => computeLaunchSchedule(platformSettings?.saasPlanPricing),
    [platformSettings]
  );

  const shareholderCalendar = useMemo(
    () =>
      buildSocialLaunchCalendar({
        audience: 'shareholder',
        countryProfile: shareholderCountryProfile,
        platformPricing: platformSettings?.saasPlanPricing,
        brandName: platformSettings?.platformBrandName || 'PaTí Plaza Digital',
        shareholderName: selectedShareholder?.name,
        whatsappContact: selectedShareholder?.phone || undefined,
        socialProfiles: shareholderSocials,
      }),
    [shareholderCountryProfile, platformSettings, selectedShareholder, shareholderSocials]
  );

  const cubaCalendar = useMemo(
    () =>
      buildSocialLaunchCalendar({
        audience: 'cuba',
        countryProfile: activePlatformProfile,
        platformPricing: platformSettings?.saasPlanPricing,
        brandName: 'PaTí Plaza Digital',
        whatsappContact: platformSettings?.platformBillingWhatsapp || platformSettings?.supportWhatsapp || '+53 5466 1605',
        socialProfiles: adminSocials,
      }),
    [activePlatformProfile, platformSettings, adminSocials]
  );

  const visibleCalendar = useMemo(() => {
    const base = audience === 'cuba' ? cubaCalendar : shareholderCalendar;
    return stageFilter === 'all' ? base : base.filter((item) => item.stage === stageFilter);
  }, [audience, cubaCalendar, shareholderCalendar, stageFilter]);

  const dailyItems = useMemo(
    () =>
      pickDailyFeaturedProducts({
        products,
        stores,
        dateIso: promoDate,
        count: dailyCount,
        offset: rerollOffset,
      }),
    [products, stores, promoDate, dailyCount, rerollOffset]
  );

  const dailyTargetSocials = isCubaProfile(activePlatformProfile)
    ? adminSocials
    : shareholderSocials.length > 0
    ? shareholderSocials
    : adminSocials;

  const publishedToday = publishedLog[promoDate] || [];

  const togglePublished = (productId: string) => {
    setPublishedLog((prev) => {
      const current = prev[promoDate] || [];
      const nextList = current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId];
      const next = { ...prev, [promoDate]: nextList };
      try {
        localStorage.setItem(DAILY_LOG_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleCopy = (text: string, label = 'Texto copiado') => {
    navigator.clipboard.writeText(text);
    toast.success(label);
  };

  const handleDownloadFullScript = () => {
    const md = buildSocialScriptMarkdown({
      shareholderCalendar,
      cubaCalendar,
      countryName: shareholderCountryProfile.name,
      shareholderName: selectedShareholder?.name,
      shareholderSocials,
      cubaSocials: adminSocials,
      startDateLabel: formatLaunchDateEs(computedSchedule.launchStartAt),
    });
    triggerMarkdownDownload(md, `guion-redes-pati-${promoDate}.md`);
    toast.success('Documento de guión y calendario descargado (.md).');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[260px] gap-2 text-xs font-bold text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" />
        Cargando campañas, redes guardadas y productos activos...
      </div>
    );
  }

  if (section === 'gallery') {
    const globalAssets = BRAND_VISUAL_ASSETS.filter((a) => a.scope === 'global');
    const cubaAssets = BRAND_VISUAL_ASSETS.filter((a) => a.scope === 'cuba');
    const showCubaAssets = isCubaProfile(activePlatformProfile);
    const flyerIsCuba = audience === 'cuba';
    const flyerCountryName = flyerIsCuba ? 'Cuba' : shareholderCountryProfile.name;
    const flyerCurrency = flyerIsCuba ? 'CUP' : shareholderCountryProfile.defaultCurrency;
    const founderMonthly = platformSettings?.saasPlanPricing?.fundador?.monthlyPriceCUP ?? 1900;
    const standardMonthly =
      platformSettings?.saasPlanPricing?.estandar?.monthlyPriceCUP ??
      platformSettings?.saasPlanPricing?.pro?.monthlyPriceCUP ??
      2500;
    const flyerSocials = flyerIsCuba ? adminSocials : shareholderSocials;
    const defaultContact =
      flyerSocials.find((s) => s.network === 'whatsapp_channel')?.handleOrUrl ||
      (flyerIsCuba
        ? platformSettings?.platformBillingWhatsapp || platformSettings?.supportWhatsapp || '+53 5466 1605'
        : selectedShareholder?.phone || '');
    const defaultWebsite =
      typeof window !== 'undefined' ? window.location.host : '';

    return (
      <div className="space-y-6">
        <PromoFlyerStudio
          audience={audience}
          onAudienceChange={setAudience}
          countryName={flyerCountryName}
          currency={flyerCurrency}
          brandName={platformSettings?.platformBrandName || 'PaTí Plaza Digital'}
          founderMonthly={founderMonthly}
          standardMonthly={standardMonthly}
          trialDays={computedSchedule.trialDays}
          founderOfferEndsLabel={formatLaunchDateEs(computedSchedule.founderOfferEndsAt)}
          founderBonusMonths={computedSchedule.founderBonusMonths}
          defaultContact={defaultContact}
          defaultWebsite={defaultWebsite}
        />

        <Card className="rounded-3xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-black flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-amber-500" />
              Banco de Imágenes Oficiales — Multipaís (Sin datos de Cuba)
            </CardTitle>
            <CardDescription className="text-xs">
              Nuevas ilustraciones de alta resolución enfocadas en soluciones para vendedores y clientes. Sin fechas fijas, teléfonos ni monedas impresas.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {globalAssets.map((asset) => {
              const ext = asset.url.toLowerCase().endsWith('.png') ? 'png' : 'jpg';
              return (
                <div key={asset.id} className="rounded-2xl border border-border overflow-hidden bg-muted/20 flex flex-col">
                  <div className="bg-amber-50/60 dark:bg-muted/40 aspect-square max-h-64 flex items-center justify-center overflow-hidden">
                    <img
                      src={asset.url}
                      alt={asset.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-xs text-foreground">{asset.title}</span>
                        <Badge variant="outline" className="text-[9px] font-black shrink-0">{asset.aspect}</Badge>
                      </div>
                      {asset.pillar && (
                        <Badge className="text-[9px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30">
                          {asset.pillar === 'seller'
                            ? 'Solución Vendedor'
                            : asset.pillar === 'customer'
                            ? 'Solución Cliente'
                            : 'Lanzamiento'}
                        </Badge>
                      )}
                      <p className="text-[11px] text-muted-foreground">{asset.recommendedFor}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          setComposerDraft({
                            imageUrl: asset.url,
                            aspect: asset.aspect === '16:9' || asset.aspect === '9:16' ? asset.aspect : '1:1',
                            stylePreset: 'bottom_card',
                            theme: 'dark',
                            brandName: platformSettings?.platformBrandName || 'PaTí Plaza Digital',
                            badge:
                              asset.pillar === 'seller'
                                ? 'Solución Vendedor'
                                : asset.pillar === 'customer'
                                ? 'Solución Cliente'
                                : 'Lanzamiento',
                            headline: asset.title,
                            subtitle: asset.recommendedFor,
                            ctaText: '¡Únete hoy!',
                            footerText: typeof window !== 'undefined' ? window.location.host : 'PaTí Plaza Digital',
                            suggestedFilename: asset.id,
                          })
                        }
                        className="flex-1 h-8 rounded-xl text-[11px] font-black gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950"
                      >
                        <Type className="w-3.5 h-3.5" /> Poner texto
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => triggerDownload(asset.url, `${asset.id}.${ext}`)}
                        className="h-8 rounded-xl text-[11px] font-bold gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> Limpia
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {showCubaAssets && (
          <Card className="rounded-3xl border-amber-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-black flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-amber-600" />
                Referencias Originales de Cuba (con +53 5466 1605 / CUP)
              </CardTitle>
              <CardDescription className="text-xs">
                Tus piezas iniciales guardadas como referencia solo para Cuba. No se muestran en países de accionistas.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {cubaAssets.map((asset) => {
                const ext = asset.url.toLowerCase().endsWith('.png') ? 'png' : 'jpg';
                return (
                  <div key={asset.id} className="rounded-2xl border border-border overflow-hidden bg-muted/20 flex flex-col">
                    <div className="bg-amber-50/40 dark:bg-muted/40 h-56 flex items-center justify-center overflow-hidden">
                      <img
                        src={asset.url}
                        alt={asset.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-black text-xs text-foreground">{asset.title}</span>
                          <Badge variant="outline" className="text-[9px] font-black shrink-0">{asset.aspect}</Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground">{asset.recommendedFor}</p>
                        {asset.notes && <p className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold">{asset.notes}</p>}
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => triggerDownload(asset.url, `${asset.id}.${ext}`)}
                        className="w-full h-8 rounded-xl text-[11px] font-bold gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> Descargar referencia
                      </Button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}
        <ImageTextComposerModal draft={composerDraft} onClose={() => setComposerDraft(null)} />
      </div>
    );
  }

  if (section === 'daily') {
    return (
      <div className="space-y-5">
        <Card className="rounded-3xl border-emerald-500/30 bg-emerald-500/5">
          <CardContent className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-foreground flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  Promotor Diario de Productos (1 o 2 por día)
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Selecciona automáticamente productos rotando entre las tiendas activas e incluye el enlace directo al producto y a su catálogo.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  type="date"
                  value={promoDate}
                  onChange={(e) => {
                    setPromoDate(e.target.value || getTodayIso());
                    setRerollOffset(0);
                  }}
                  className="h-9 w-40 rounded-xl text-xs font-bold bg-background"
                />
                <div className="flex rounded-xl border border-border bg-background p-0.5">
                  {([1, 2] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setDailyCount(cnt)}
                      className={`px-3 h-8 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                        dailyCount === cnt
                          ? 'bg-emerald-600 text-white'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {cnt} / día
                    </button>
                  ))}
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setRerollOffset((n) => n + 1)}
                  className="h-9 rounded-xl text-xs font-bold gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Cambiar selección
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-muted-foreground">Adaptar texto para:</span>
              {(['facebook', 'whatsapp', 'instagram', 'telegram', 'tiktok'] as PromoChannel[]).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setPromoChannel(ch)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black capitalize border transition-colors cursor-pointer ${
                    promoChannel === ch
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>

            {dailyTargetSocials.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] font-bold text-muted-foreground">Tus redes incluidas al pie:</span>
                {dailyTargetSocials.map((s) => (
                  <Badge key={s.id} variant="outline" className="text-[10px] font-bold bg-background">
                    {getSocialNetworkOption(s.network).shortTag}: {s.label || s.handleOrUrl}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {dailyItems.length === 0 ? (
          <Card className="rounded-3xl border-dashed">
            <CardContent className="p-8 text-center space-y-2">
              <StoreIcon className="w-9 h-9 text-muted-foreground mx-auto opacity-60" />
              <p className="font-black text-sm text-foreground">No hay productos activos disponibles para promocionar todavía</p>
              <p className="text-xs text-muted-foreground">
                A medida que se creen tiendas con productos activos, aparecerán aquí automáticamente con enlace directo a su catálogo.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {dailyItems.map((item, idx) => {
              const promo = buildDailyProductPromoCopy({
                item,
                channel: promoChannel,
                countryProfile: activePlatformProfile,
                isCuba: isCubaProfile(activePlatformProfile),
                socialProfiles: dailyTargetSocials,
              });
              const isPublished = publishedToday.includes(item.product.id);
              const waHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(promo.fullText)}`;
              const tgHref = `https://t.me/share/url?url=${encodeURIComponent(item.productUrl)}&text=${encodeURIComponent(promo.body)}`;

              return (
                <Card
                  key={item.product.id}
                  className={`rounded-3xl overflow-hidden ${isPublished ? 'border-emerald-500/60 bg-emerald-500/5' : ''}`}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12">
                    <div className="sm:col-span-5 bg-muted/40 min-h-[180px] flex items-center justify-center overflow-hidden">
                      <img
                        src={item.imageUrl}
                        alt={item.product.name}
                        className="w-full h-full object-cover max-h-64"
                      />
                    </div>
                    <div className="sm:col-span-7 p-4 space-y-2 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <Badge className="text-[9px] font-black bg-amber-500 text-slate-950">
                            Destacado #{idx + 1} · {promoDate}
                          </Badge>
                          {isPublished && (
                            <Badge className="text-[9px] font-black bg-emerald-600 text-white">
                              Publicado
                            </Badge>
                          )}
                        </div>
                        <h4 className="font-black text-sm text-foreground">{item.product.name}</h4>
                        <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{item.priceLabel}</p>
                        <p className="text-[11px] text-muted-foreground">Tienda: <strong className="text-foreground">{item.store.name}</strong></p>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        <a
                          href={item.catalogUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 dark:text-sky-400 hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" /> Abrir catálogo
                        </a>
                        <span className="text-muted-foreground">·</span>
                        <a
                          href={item.productUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-400 hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" /> Ver producto
                        </a>
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-4 pt-3 space-y-3 border-t border-border">
                    <div className="p-3 rounded-2xl bg-muted/40 border border-border text-xs whitespace-pre-wrap leading-relaxed select-all max-h-52 overflow-y-auto">
                      {promo.fullText}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleCopy(promo.fullText, 'Texto y enlace al catálogo copiados.')}
                        className="h-8 rounded-xl text-[11px] font-black gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copiar texto
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          setComposerDraft({
                            imageUrl: item.imageUrl,
                            aspect: '1:1',
                            stylePreset: 'top_bottom',
                            theme: 'dark',
                            brandName: platformSettings?.platformBrandName || 'PaTí Plaza Digital',
                            badge: item.store.name,
                            headline: item.product.name,
                            subtitle: extractOverlayTextFromCopy(promo.body, 120) || 'Disponible ahora en PaTí Plaza Digital.',
                            priceTag: item.priceLabel,
                            ctaText: '¡Pídelo hoy!',
                            footerText: typeof window !== 'undefined' ? window.location.host : item.store.name,
                            suggestedFilename: `producto-${item.product.id}-texto`,
                            fullCopyToShare: promo.fullText,
                          })
                        }
                        className="h-8 rounded-xl text-[11px] font-black gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950"
                      >
                        <Type className="w-3.5 h-3.5" /> Texto en foto
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => triggerDownload(item.imageUrl, `producto-${item.product.id}.png`)}
                        className="h-8 rounded-xl text-[11px] font-bold gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> Imagen
                      </Button>
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
                      >
                        <Share2 className="w-3.5 h-3.5" /> WhatsApp
                      </a>
                      <a
                        href={tgHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold"
                      >
                        <Share2 className="w-3.5 h-3.5" /> Telegram
                      </a>
                      <Button
                        type="button"
                        size="sm"
                        variant={isPublished ? 'default' : 'outline'}
                        onClick={() => togglePublished(item.product.id)}
                        className={`h-8 rounded-xl text-[11px] font-bold gap-1.5 ml-auto ${
                          isPublished ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isPublished ? 'Publicado hoy' : 'Marcar publicado'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
        <ImageTextComposerModal draft={composerDraft} onClose={() => setComposerDraft(null)} />
      </div>
    );
  }

  // Default section: 'calendar'
  const activeSocials = audience === 'cuba' ? adminSocials : shareholderSocials;

  return (
    <div className="space-y-5">
      <Card className="rounded-3xl border-amber-500/30 bg-amber-500/5">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-foreground flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-amber-600" />
                Guión y Calendario de Publicaciones (Sincronizado con el Lanzamiento)
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Inicio de prueba configurado: <strong>{formatLaunchDateEs(computedSchedule.launchStartAt)}</strong> · Todas las fechas del calendario se actualizan solas si cambias el Calendario de Lanzamiento.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={handleDownloadFullScript}
              className="h-9 rounded-xl text-xs font-black gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Descargar Guión Completo (.md)
            </Button>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setAudience('shareholder')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black border flex items-center gap-1.5 cursor-pointer transition-colors ${
                  audience === 'shareholder'
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-foreground border-border hover:border-primary/40'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Accionista ({shareholderCountryProfile.name})
              </button>
              <button
                type="button"
                onClick={() => setAudience('cuba')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black border flex items-center gap-1.5 cursor-pointer transition-colors ${
                  audience === 'cuba'
                    ? 'bg-amber-500 text-slate-950 border-amber-500'
                    : 'bg-background text-foreground border-border hover:border-amber-500/40'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                Mis redes en Cuba
              </button>
            </div>

            {audience === 'shareholder' && shareholders.length > 0 && (
              <select
                value={selectedShareholderId}
                onChange={(e) => setSelectedShareholderId(e.target.value)}
                className="h-9 rounded-xl border border-input bg-background px-3 text-xs font-bold"
              >
                {shareholders.map((sh) => (
                  <option key={sh.id} value={sh.id}>
                    {sh.name} ({sh.countryCode})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'Todas las etapas' },
              { id: 'expectativa', label: '1. Expectativa' },
              { id: 'prueba_gratis', label: '2. Prueba Gratis' },
              { id: 'plan_fundador', label: '3. Plan Fundador' },
              { id: 'bono_estandar', label: '4. Bono Estándar' },
              { id: 'permanente', label: '5. Permanente' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStageFilter(st.id)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer ${
                  stageFilter === st.id
                    ? 'bg-foreground text-background border-foreground'
                    : 'bg-background text-muted-foreground border-border hover:text-foreground'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="p-3 rounded-2xl bg-background/80 border border-border text-[11px]">
            {activeSocials.length === 0 ? (
              <span className="text-muted-foreground">
                {audience === 'cuba'
                  ? 'Aún no has guardado tus redes oficiales en Configuración → Mis Redes Sociales Oficiales.'
                  : 'Este accionista aún no tiene redes guardadas en su ficha (Accionistas → Editar redes).'}
              </span>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-foreground">Redes incluidas en este guión:</span>
                {activeSocials.map((s) => (
                  <Badge key={s.id} variant="outline" className="text-[10px] font-bold">
                    {getSocialNetworkOption(s.network).shortTag}: {s.label || s.handleOrUrl}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {visibleCalendar.map((post) => {
          const fullCopy = `${post.copy}\n\n${post.hashtags.join(' ')}`;
          const waHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(fullCopy)}`;
          return (
            <Card key={post.id} className="rounded-3xl overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-4 bg-muted/30 p-4 flex flex-col justify-between gap-3 border-b lg:border-b-0 lg:border-r border-border">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <Badge className="text-[9px] font-black bg-amber-500 text-slate-950">
                        #{post.order} · {post.stageLabel}
                      </Badge>
                      <span className="text-[11px] font-black text-foreground">{post.dateLabel}</span>
                    </div>
                    <h4 className="text-sm font-black text-foreground">{post.title}</h4>
                    <p className="text-[11px] text-muted-foreground">{post.objective}</p>
                    <div className="text-[10px] text-muted-foreground space-y-1">
                      <div><strong className="text-foreground">Canales:</strong> {post.channels.join(', ')}</div>
                      <div><strong className="text-foreground">Formato:</strong> {post.recommendedFormat}</div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="rounded-2xl overflow-hidden border border-border bg-background max-h-52 flex items-center justify-center">
                      <img src={post.asset.url} alt={post.asset.title} className="w-full h-full object-contain max-h-52" />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          setComposerDraft({
                            imageUrl: post.asset.url,
                            aspect:
                              post.asset.aspect === '16:9' || post.asset.aspect === '9:16'
                                ? post.asset.aspect
                                : '1:1',
                            stylePreset: 'bottom_card',
                            theme: 'dark',
                            brandName: platformSettings?.platformBrandName || 'PaTí Plaza Digital',
                            badge: `${post.stageLabel} · ${post.dateLabel}`,
                            headline: post.title,
                            subtitle: extractOverlayTextFromCopy(post.copy, 155) || post.objective,
                            ctaText: '¡Descúbrelo hoy!',
                            footerText:
                              activeSocials[0]?.handleOrUrl && !activeSocials[0].handleOrUrl.startsWith('http')
                                ? activeSocials[0].handleOrUrl
                                : typeof window !== 'undefined'
                                ? window.location.host
                                : 'PaTí Plaza Digital',
                            suggestedFilename: `${post.id}-${post.asset.id}-con-texto`,
                            fullCopyToShare: fullCopy,
                          })
                        }
                        className="flex-1 h-8 rounded-xl text-[11px] font-black gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950"
                      >
                        <Type className="w-3.5 h-3.5" /> Poner texto en imagen
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => triggerDownload(post.asset.url, `${post.id}-${post.asset.id}.png`)}
                        className="h-8 rounded-xl text-[11px] font-bold gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> Limpia
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-8 p-4 sm:p-5 flex flex-col justify-between gap-3">
                  <div className="p-3.5 rounded-2xl bg-muted/35 border border-border text-xs whitespace-pre-wrap leading-relaxed select-all">
                    {fullCopy}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleCopy(fullCopy, `Publicación #${post.order} copiada.`)}
                      className="h-8 rounded-xl text-[11px] font-black gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copiar publicación
                    </Button>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Enviar a WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <ImageTextComposerModal draft={composerDraft} onClose={() => setComposerDraft(null)} />
    </div>
  );
}
