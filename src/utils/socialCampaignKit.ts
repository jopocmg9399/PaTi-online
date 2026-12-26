import { SaasPlanPricingOverrides, SocialProfileEntry } from '../types';
import { CountryProfile } from '../config/countryProfiles';
import {
  DEFAULT_SAAS_PLAN_PRICING,
  computeLaunchSchedule,
  addCalendarDays,
  formatLaunchDateEs,
  formatDateInputValue,
} from './saasPlans';
import { formatSocialProfilesBlock, normalizeSocialProfiles } from './socialProfiles';

export type CampaignAudience = 'shareholder' | 'cuba';

export type VisualPillar = 'launch' | 'seller' | 'customer';

export interface BrandVisualAsset {
  id: string;
  title: string;
  aspect: '1:1' | '16:9' | '9:16';
  scope: 'global' | 'cuba';
  pillar?: VisualPillar;
  url: string;
  recommendedFor: string;
  notes?: string;
}

/**
 * Curated assets for PaTí Plaza Digital.
 * All 6 newly generated high-resolution illustrations have zero hardcoded dates,
 * phone numbers, or currencies so they work cleanly across ALL countries (Cuba + shareholders).
 * Original user-uploaded Cuba pieces remain tagged `scope: 'cuba'` as historical references.
 */
export const BRAND_VISUAL_ASSETS: BrandVisualAsset[] = [
  {
    id: 'pati-launch-global',
    title: 'Gran Lanzamiento — Plaza Digital (Nueva · Multipaís)',
    aspect: '1:1',
    scope: 'global',
    pillar: 'launch',
    url: '/assets/images/pati_launch_global_1798234234468.jpg',
    recommendedFor: 'Publicación principal de lanzamiento y apertura en cualquier país. Sin fecha fija ni teléfono impreso.',
  },
  {
    id: 'pati-seller-catalog',
    title: 'Solución Vendedor — Tu Catálogo Online en Minutos',
    aspect: '1:1',
    scope: 'global',
    pillar: 'seller',
    url: '/assets/images/pati_seller_catalog_1798234237182.jpg',
    recommendedFor: 'Captación de negocios: muestra cómo organizar productos, fotos y precios en un solo enlace.',
  },
  {
    id: 'pati-seller-ai',
    title: 'Solución Vendedor — Inventario, Caja y Asistente IA',
    aspect: '1:1',
    scope: 'global',
    pillar: 'seller',
    url: '/assets/images/pati_seller_ai_inventory_1798234237183.jpg',
    recommendedFor: 'Destaca el control total del negocio, tickets, inventario y el asistente con IA para vender más.',
  },
  {
    id: 'pati-customer-compare',
    title: 'Solución Cliente — Compara Precios y Compra Seguro',
    aspect: '1:1',
    scope: 'global',
    pillar: 'customer',
    url: '/assets/images/pati_customer_compare_1798234237628.jpg',
    recommendedFor: 'Atrae compradores mostrando comparación de precios, transparencia y ahorro real en la plaza.',
  },
  {
    id: 'pati-customer-delivery',
    title: 'Solución Cliente — Pide Rápido y Recibe en Casa (Banner 16:9)',
    aspect: '16:9',
    scope: 'global',
    pillar: 'customer',
    url: '/assets/images/pati_customer_delivery_1798234238483.jpg',
    recommendedFor: 'Portadas de Facebook, publicaciones panorámicas, YouTube y mensajes de entrega a domicilio.',
  },
  {
    id: 'pati-stories-launch',
    title: 'Vertical Stories / Reels / Estados (9:16 Multipaís)',
    aspect: '9:16',
    scope: 'global',
    pillar: 'launch',
    url: '/assets/images/pati_stories_launch_1798234239613.jpg',
    recommendedFor: 'Historias de Instagram y Facebook, Estados de WhatsApp, Reels y TikTok en cualquier país.',
  },
  {
    id: 'global-logo',
    title: 'Logo Oficial PaTí',
    aspect: '1:1',
    scope: 'global',
    pillar: 'launch',
    url: '/assets/aistudio/1797950412923_a3d9010f.jpg',
    recommendedFor: 'Foto de perfil, marca de agua o cierre en publicaciones de todos los países.',
  },
  {
    id: 'global-launch-square',
    title: 'Referencia anterior — Tu Mercado Digital (Multipaís)',
    aspect: '1:1',
    scope: 'global',
    pillar: 'launch',
    url: '/assets/aistudio/Supplier760813632_original_cf1f04a5.png',
    recommendedFor: 'Imagen previa limpia sin teléfono ni moneda local.',
  },
  {
    id: 'cuba-seller-offer',
    title: 'Referencia Cuba — Oferta Fundador 1.900 CUP',
    aspect: '1:1',
    scope: 'cuba',
    pillar: 'seller',
    url: '/assets/aistudio/Supplier290822603_original_c01ad631.png',
    recommendedFor: 'Referencia de la campaña inicial de Cuba.',
    notes: 'Contiene texto fijo "Hasta el 31 de enero", 1.900 CUP y +53 5466 1605. Usa el Estudio de Flyers para fechas nuevas.',
  },
  {
    id: 'cuba-seller-recruit',
    title: 'Referencia Cuba — ¡Únete como Vendedor!',
    aspect: '1:1',
    scope: 'cuba',
    pillar: 'seller',
    url: '/assets/aistudio/Supplier395381548_original_bfd5fe73.png',
    recommendedFor: 'Referencia inicial de captación en Cuba.',
    notes: 'Incluye WhatsApp 54661605.',
  },
  {
    id: 'cuba-launch-wide',
    title: 'Referencia Cuba — ¡Gran Lanzamiento! 16:9',
    aspect: '16:9',
    scope: 'cuba',
    pillar: 'launch',
    url: '/assets/aistudio/Supplier68650970_original_c1021e22.png',
    recommendedFor: 'Banner horizontal de la primera campaña en Cuba.',
    notes: 'Incluye WhatsApp 54661605.',
  },
  {
    id: 'cuba-launch-vertical',
    title: 'Referencia Cuba — ¡Gran Lanzamiento! Vertical 9:16',
    aspect: '9:16',
    scope: 'cuba',
    pillar: 'launch',
    url: '/assets/aistudio/Supplier977542956_original_1666fa37.png',
    recommendedFor: 'Historia vertical de la primera campaña en Cuba.',
    notes: 'Incluye WhatsApp +53 5466 1605.',
  },
  {
    id: 'cuba-podcast-ref',
    title: 'Referencia Cuba — Post Podcast Tiendas del Futuro + IA',
    aspect: '9:16',
    scope: 'cuba',
    pillar: 'seller',
    url: '/assets/aistudio/Screenshot_20261123-145916_b72c7833.jpg',
    recommendedFor: 'Referencia de tono y hashtags para episodios del podcast #TiendasDelFuturo.',
  },
];

export interface PromoFlyerTemplate {
  id: string;
  title: string;
  pillar: VisualPillar;
  pillarLabel: string;
  assetId: string;
  badge: string;
  headline: string;
  subtitle: string;
  bullets: string[];
  ctaText: string;
}

export function buildPromoFlyerTemplates(params: {
  audience: CampaignAudience;
  countryName: string;
  currency: string;
  founderMonthly: number;
  standardMonthly: number;
  trialDays: number;
  founderOfferEndsLabel: string;
  founderBonusMonths: number;
}): PromoFlyerTemplate[] {
  const founderPrice = `${Math.round(params.founderMonthly).toLocaleString('es')} ${params.currency}`;
  const standardPrice = `${Math.round(params.standardMonthly).toLocaleString('es')} ${params.currency}`;
  const isCuba = params.audience === 'cuba';

  return [
    {
      id: 'seller-catalog',
      title: 'Vendedor · Catálogo online propio',
      pillar: 'seller',
      pillarLabel: 'Solución Vendedor',
      assetId: 'pati-seller-catalog',
      badge: 'SOLUCIÓN VENDEDOR',
      headline: 'Adiós al "precio por privado"',
      subtitle: 'Tu tienda online lista en minutos con un solo enlace para compartir.',
      bullets: [
        'Fotos, precios y stock actualizados al instante',
        'Tus clientes envían el pedido listo al carrito',
        'Ideal para WhatsApp, Facebook e Instagram',
      ],
      ctaText: `Pruébalo gratis ${params.trialDays} días`,
    },
    {
      id: 'seller-ai',
      title: 'Vendedor · Inventario, caja e IA',
      pillar: 'seller',
      pillarLabel: 'Solución Vendedor',
      assetId: 'pati-seller-ai',
      badge: 'CON INTELIGENCIA ARTIFICIAL',
      headline: 'Controla y vende más cada día',
      subtitle: 'Inventario, recibos y un asistente con IA que redacta tus anuncios.',
      bullets: [
        'Textos listos para promocionar en redes',
        'Control de ventas, costos y ganancias reales',
        'Impresión de tickets y alertas de bajo stock',
      ],
      ctaText: 'Activa tu tienda inteligente',
    },
    {
      id: 'seller-founder-offer',
      title: 'Vendedor · Oferta Plan Fundador (dinámica)',
      pillar: 'seller',
      pillarLabel: 'Solución Vendedor',
      assetId: 'pati-seller-catalog',
      badge: `HASTA ${params.founderOfferEndsLabel.toUpperCase()}`,
      headline: `Plan Fundador: ${founderPrice}`,
      subtitle: `1er mes con Pro + IA (regular ${standardPrice}) y ${params.founderBonusMonths} meses de bono.`,
      bullets: [
        isCuba ? 'Cobro local en CUP y gestión desde el exterior' : `Tarifa local en ${params.currency} para ${params.countryName}`,
        'Sin contratos forzosos ni tarjeta obligatoria',
        'Promoción diaria destacada en la plaza',
      ],
      ctaText: 'Asegura tu cupo Fundador',
    },
    {
      id: 'seller-payments',
      title: 'Vendedor · Cobra local y desde fuera',
      pillar: 'seller',
      pillarLabel: 'Solución Vendedor',
      assetId: 'pati-launch-global',
      badge: 'MÁS VENTAS, CERO FRICCIÓN',
      headline: isCuba ? 'Vende en Cuba y al exterior' : `Vende dentro y fuera de ${params.countryName}`,
      subtitle: 'Multiplica tus compradores recibiendo pedidos locales e internacionales.',
      bullets: [
        isCuba ? 'Soporte para pagos locales y pedidos del exterior' : 'Precios claros en moneda local y referencia internacional',
        'Gestión centralizada de pedidos y entregas',
        'Tu tienda abierta 24/7 aunque estés descansando',
      ],
      ctaText: 'Abre tu tienda hoy',
    },
    {
      id: 'seller-daily-exposure',
      title: 'Vendedor · Exposición diaria (Story 9:16)',
      pillar: 'seller',
      pillarLabel: 'Solución Vendedor',
      assetId: 'pati-stories-launch',
      badge: 'VISIBILIDAD DIARIA',
      headline: 'No vendes solo en la plaza',
      subtitle: 'Cada día destacamos productos reales con enlace directo al catálogo.',
      bullets: [
        '1 a 2 productos destacados diarios en redes',
        'Enlace directo a tu producto y a tu tienda',
        'Comunidad activa de compradores locales',
      ],
      ctaText: `Empieza gratis ${params.trialDays} días`,
    },
    {
      id: 'customer-compare',
      title: 'Cliente · Compara precios y ahorra',
      pillar: 'customer',
      pillarLabel: 'Solución Cliente',
      assetId: 'pati-customer-compare',
      badge: 'SOLUCIÓN CLIENTE',
      headline: 'Compara precios antes de pagar',
      subtitle: 'Encuentra todo en un solo lugar sin buscar en 20 grupos distintos.',
      bullets: [
        'Precios claros y disponibilidad real en cada tienda',
        'Filtra por categoría, zona o mejor oferta',
        'Ahorra tiempo y dinero en cada compra',
      ],
      ctaText: 'Explora las tiendas hoy',
    },
    {
      id: 'customer-delivery',
      title: 'Cliente · Pide fácil, recibe en casa (16:9)',
      pillar: 'customer',
      pillarLabel: 'Solución Cliente',
      assetId: 'pati-customer-delivery',
      badge: 'ENTREGA COORDINADA',
      headline: 'Pide desde tu móvil, recibe en casa',
      subtitle: 'Compra directo a tiendas reales con seguimiento claro de tu pedido.',
      bullets: [
        'Recoge en tienda o coordina entrega a domicilio',
        'Historial de compras y atención directa',
        'Rápido, transparente y desde cualquier teléfono',
      ],
      ctaText: 'Haz tu pedido en minutos',
    },
    {
      id: 'customer-trust',
      title: 'Cliente · Compra segura y transparente',
      pillar: 'customer',
      pillarLabel: 'Solución Cliente',
      assetId: 'pati-customer-compare',
      badge: 'COMPRA CON CONFIANZA',
      headline: 'Cero sorpresas al comprar',
      subtitle: 'Revisa fotos reales, valoraciones y condiciones antes de confirmar.',
      bullets: [
        'Resumen exacto de tu pedido antes de enviar',
        'Reseñas y reputación de tiendas activas',
        'Soporte claro y contacto directo con el vendedor',
      ],
      ctaText: 'Descubre tiendas verificadas',
    },
    {
      id: 'customer-volume',
      title: 'Cliente · Ahorra comprando por volumen',
      pillar: 'customer',
      pillarLabel: 'Solución Cliente',
      assetId: 'pati-launch-global',
      badge: 'OFERTAS Y COMBOS',
      headline: 'Más ahorro en combos y cajas',
      subtitle: 'Aprovecha promociones por volumen para tu familia o tu negocio.',
      bullets: [
        'Descuentos automáticos por cantidad y combos',
        'Ideal para compras familiares o en grupo',
        'Promociones destacadas todas las semanas',
      ],
      ctaText: 'Ver ofertas disponibles',
    },
    {
      id: 'launch-global-square',
      title: 'Lanzamiento · Gran Apertura (1:1)',
      pillar: 'launch',
      pillarLabel: 'Lanzamiento',
      assetId: 'pati-launch-global',
      badge: `GRAN LANZAMIENTO`,
      headline: isCuba ? 'Ya llegó PaTí Plaza Digital' : `PaTí llega a ${params.countryName}`,
      subtitle: 'La plaza online que conecta tiendas reales con compradores de hoy.',
      bullets: [
        `Vendedores: ${params.trialDays} días de prueba gratis`,
        'Clientes: compara precios y pide en un clic',
        'Catálogo, inventario, IA y entregas en una app',
      ],
      ctaText: 'Entra ahora a la plaza',
    },
    {
      id: 'launch-story-vertical',
      title: 'Lanzamiento · Stories / Reels (9:16)',
      pillar: 'launch',
      pillarLabel: 'Lanzamiento',
      assetId: 'pati-stories-launch',
      badge: `${params.trialDays} DÍAS GRATIS`,
      headline: '¡Ya estamos abiertos!',
      subtitle: isCuba ? 'Compra y vende fácil en toda Cuba.' : `Compra y vende fácil en ${params.countryName}.`,
      bullets: [
        'Abre tu catálogo online en minutos',
        'Compara precios y pide desde tu móvil',
        'Oferta Plan Fundador por tiempo limitado',
      ],
      ctaText: 'Toca el enlace y únete',
    },
    {
      id: 'launch-seller-banner',
      title: 'Lanzamiento · Banner Horizontal (16:9)',
      pillar: 'launch',
      pillarLabel: 'Lanzamiento',
      assetId: 'pati-customer-delivery',
      badge: 'TIENDAS Y COMPRADORES',
      headline: 'Un solo lugar para vender y comprar',
      subtitle: 'Soluciones reales para pequeños negocios y familias modernas.',
      bullets: [
        'Para vendedores: catálogo + inventario + IA',
        'Para clientes: ahorro + rapidez + confianza',
        `Prueba gratis de ${params.trialDays} días activa`,
      ],
      ctaText: 'Conoce PaTí Plaza Digital',
    },
  ];
}

export type SocialCalendarStage =
  | 'expectativa'
  | 'prueba_gratis'
  | 'plan_fundador'
  | 'bono_estandar'
  | 'permanente';

export interface SocialCalendarEntry {
  id: string;
  order: number;
  stage: SocialCalendarStage;
  stageLabel: string;
  dateIso: string;
  dateLabel: string;
  title: string;
  objective: string;
  channels: string[];
  recommendedFormat: string;
  asset: BrandVisualAsset;
  copy: string;
  hashtags: string[];
}

export interface BuildSocialCalendarOptions {
  audience: CampaignAudience;
  countryProfile: CountryProfile;
  platformPricing?: SaasPlanPricingOverrides;
  brandName?: string;
  siteUrl?: string;
  shareholderName?: string;
  whatsappContact?: string;
  socialProfiles?: SocialProfileEntry[];
}

function toIsoDate(ts: number): string {
  return formatDateInputValue(ts);
}

function formatCurrencyPrice(amount: number, currency: string): string {
  return `${Math.round(amount).toLocaleString('es')} ${currency}`;
}

function pickPrimaryAsset(audience: CampaignAudience, preferredId: string): BrandVisualAsset {
  const found = BRAND_VISUAL_ASSETS.find((a) => a.id === preferredId && (audience === 'cuba' || a.scope === 'global'));
  if (found) return found;
  return BRAND_VISUAL_ASSETS.find((a) => a.scope === 'global') || BRAND_VISUAL_ASSETS[0];
}

function buildFooter(options: {
  siteUrl: string;
  whatsappContact?: string;
  socialProfiles?: SocialProfileEntry[];
  ctaLabel: string;
}): string {
  const lines: string[] = [];
  if (options.siteUrl) {
    lines.push(`🔗 ${options.ctaLabel}: ${options.siteUrl}`);
  }
  if (options.whatsappContact) {
    lines.push(`📲 WhatsApp: ${options.whatsappContact}`);
  }
  const socialsBlock = formatSocialProfilesBlock(options.socialProfiles);
  if (socialsBlock) {
    lines.push(`🌐 Síguenos en:\n${socialsBlock}`);
  }
  return lines.join('\n');
}

export function buildSocialLaunchCalendar(options: BuildSocialCalendarOptions): SocialCalendarEntry[] {
  const isCuba = options.audience === 'cuba';
  const brand = (options.brandName || 'PaTí Plaza Digital').trim();
  const countryName = isCuba ? 'Cuba' : options.countryProfile.name;
  const countryTag = countryName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]/g, '');
  const currency = isCuba ? 'CUP' : options.countryProfile.defaultCurrency;
  const siteUrl = (options.siteUrl || (typeof window !== 'undefined' ? window.location.origin : '')).replace(/\/$/, '');
  const plusUrl = siteUrl ? `${siteUrl}/plus` : '';
  const pricing: SaasPlanPricingOverrides = options.platformPricing || DEFAULT_SAAS_PLAN_PRICING;
  const computed = computeLaunchSchedule(pricing);
  const startTs = computed.launchStartAt;
  const trialEndTs = computed.trialEndsAt;
  const founderEndTs = computed.founderOfferEndsAt;
  const bonusEndTs = computed.founderBonusEndsAt;

  const founderMonthly = pricing.fundador?.monthlyPriceCUP ?? 1900;
  const standardMonthly = pricing.estandar?.monthlyPriceCUP ?? pricing.pro?.monthlyPriceCUP ?? 2500;
  const founderPriceStr = formatCurrencyPrice(founderMonthly, currency);
  const standardPriceStr = formatCurrencyPrice(standardMonthly, currency);

  const profiles = normalizeSocialProfiles(options.socialProfiles);
  const whatsappFromProfile = profiles.find((p) => p.network === 'whatsapp_channel')?.handleOrUrl;
  const podcastUrl = profiles.find((p) => p.network === 'podcast')?.handleOrUrl;
  const whatsappContact = options.whatsappContact || whatsappFromProfile || (isCuba ? '+53 5466 1605' : '');

  const footer = buildFooter({
    siteUrl: plusUrl || siteUrl,
    whatsappContact,
    socialProfiles: profiles,
    ctaLabel: 'Registra tu tienda o conoce los planes',
  });

  const shopperFooter = buildFooter({
    siteUrl,
    whatsappContact,
    socialProfiles: profiles,
    ctaLabel: 'Explora las tiendas y catálogos',
  });

  const baseHashtags = isCuba
    ? ['#PaTí', '#PaTíPlazaDigital', '#TiendasDelFuturo', '#EmprenderEnCuba', '#InteligenciaArtificial']
    : ['#PaTí', '#PaTíPlazaDigital', `#EmprenderEn${countryTag}`, '#TiendaOnline', '#ComercioDigital'];

  const assetLaunchGlobal = pickPrimaryAsset(options.audience, 'pati-launch-global');
  const assetSellerCatalog = pickPrimaryAsset(options.audience, 'pati-seller-catalog');
  const assetSellerAi = pickPrimaryAsset(options.audience, 'pati-seller-ai');
  const assetCustomerCompare = pickPrimaryAsset(options.audience, 'pati-customer-compare');
  const assetCustomerDelivery = pickPrimaryAsset(options.audience, 'pati-customer-delivery');
  const assetStoriesVertical = pickPrimaryAsset(options.audience, 'pati-stories-launch');

  const dMinus7 = addCalendarDays(startTs, -7);
  const dMinus3 = addCalendarDays(startTs, -3);
  const dTrial1 = startTs;
  const dTrial3 = addCalendarDays(startTs, 2);
  const dTrial7 = addCalendarDays(startTs, 6);
  const dTrialLast = addCalendarDays(trialEndTs, -2);
  const dFounder1 = addCalendarDays(trialEndTs, 1);
  const dFounder10 = addCalendarDays(trialEndTs, 10);
  const dFounder20 = addCalendarDays(trialEndTs, 20);
  const dFounderEnd = addCalendarDays(founderEndTs, -3);
  const dBonus1 = addCalendarDays(founderEndTs, 1);
  const dPermanent = addCalendarDays(bonusEndTs, 1);

  const items: Array<Omit<SocialCalendarEntry, 'id' | 'order' | 'dateIso' | 'dateLabel'> & { dateTs: number }> = [
    {
      dateTs: dMinus7,
      stage: 'expectativa',
      stageLabel: '1. Expectativa',
      title: `Expectativa: llega ${brand} a ${countryName}`,
      objective: 'Despertar curiosidad entre emprendedores y compradores locales antes de abrir la prueba gratis.',
      channels: ['Facebook', 'Instagram', 'TikTok', 'WhatsApp', 'Telegram'],
      recommendedFormat: 'Banner 16:9 / Solución integral',
      asset: assetCustomerDelivery,
      copy: isCuba
        ? `⏳ Falta muy poco para el lanzamiento oficial de ${brand} en Cuba.\n\nImagina tener tu propia tienda online, tu catálogo con carrito, precios organizados y un asistente con Inteligencia Artificial ayudándote a vender todos los días.\n\n📅 El ${formatLaunchDateEs(computed.launchStartAt)} abrimos la prueba gratis de ${computed.trialDays} días.\n\n¿Tienes un negocio y quieres ser de los primeros en entrar? Escríbenos hoy mismo.\n\n${footer}`
        : `⏳ Falta muy poco para la llegada de ${brand} a ${countryName}.\n\nUna plaza digital pensada para que cualquier comercio cree su tienda online en minutos, comparta su catálogo por enlace y atienda pedidos desde cualquier teléfono.\n\n📅 El ${formatLaunchDateEs(computed.launchStartAt)} iniciamos nuestra prueba gratis de ${computed.trialDays} días${options.shareholderName ? ` junto a ${options.shareholderName}` : ''}.\n\nSi tienes un negocio en ${countryName}, guarda esta fecha y únete desde el primer día.\n\n${footer}`,
      hashtags: [...baseHashtags, '#Proximamente'],
    },
    {
      dateTs: dMinus3,
      stage: 'expectativa',
      stageLabel: '1. Expectativa',
      title: 'Cuenta regresiva (3 días): prepara tu catálogo',
      objective: 'Hacer que los vendedores tengan sus fotos y precios listos para registrarse el día 1.',
      channels: ['Instagram Stories', 'Estados de WhatsApp', 'Facebook Stories', 'TikTok'],
      recommendedFormat: 'Vertical 9:16 (Stories / Reels / Estados)',
      asset: assetStoriesVertical,
      copy: `🚨 ¡En solo 3 días abrimos ${brand} en ${countryName}!\n\nPrepárate con 5 fotos de tus productos más buscados y abre tu tienda en minutos.\n\n✅ ${computed.trialDays} días de prueba gratis desde el ${formatLaunchDateEs(computed.launchStartAt)}\n✅ Sin contratos forzosos\n✅ Tu catálogo con enlace propio para compartir en WhatsApp, Facebook e Instagram\n\n${footer}`,
      hashtags: [...baseHashtags, '#CuentaRegresiva'],
    },
    {
      dateTs: dTrial1,
      stage: 'prueba_gratis',
      stageLabel: `2. Prueba Gratis (${computed.trialDays} días)`,
      title: '¡Gran Lanzamiento! Ya estamos abiertos',
      objective: 'Anunciar la apertura oficial e invitar a crear tiendas en prueba gratis.',
      channels: ['Facebook', 'Instagram', 'WhatsApp', 'Telegram', 'TikTok'],
      recommendedFormat: 'Imagen 1:1 Gran Lanzamiento',
      asset: assetLaunchGlobal,
      copy: isCuba
        ? `🎉 ¡GRAN LANZAMIENTO DE ${brand.toUpperCase()}!\n\nYa puedes crear tu tienda online y probar todas las herramientas GRATIS durante ${computed.trialDays} días (hasta el ${formatLaunchDateEs(computed.trialEndsAt)}).\n\n✨ Qué incluye tu tienda:\n• Catálogo online listo para compartir por WhatsApp y redes\n• Cobro en Cuba y gestión de pedidos desde el exterior\n• Control de inventario y precios en tiempo real\n• Herramientas de marketing con IA\n\nNo esperes más: los primeros en llegar se aseguran la oferta Plan Fundador.\n\n${footer}`
        : `🎉 ¡GRAN LANZAMIENTO DE ${brand.toUpperCase()} EN ${countryName.toUpperCase()}!\n\nDesde hoy y hasta el ${formatLaunchDateEs(computed.trialEndsAt)} puedes abrir tu tienda online con ${computed.trialDays} días de PRUEBA GRATIS.\n\n✨ Qué recibes al crear tu tienda:\n• Catálogo profesional con enlace directo para compartir\n• Gestión de pedidos, inventario y promociones\n• Herramientas inteligentes para vender más en redes\n• Visibilidad dentro de la plaza digital de ${countryName}\n\n${footer}`,
      hashtags: [...baseHashtags, '#GranLanzamiento', '#PruebaGratis'],
    },
    {
      dateTs: dTrial3,
      stage: 'prueba_gratis',
      stageLabel: `2. Prueba Gratis (${computed.trialDays} días)`,
      title: 'Llamado a vendedores: ¿por qué abrir tu tienda ahora?',
      objective: 'Resolver objeciones y atraer negocios locales que hoy solo venden por mensajes sueltos.',
      channels: ['Facebook (Grupos y Página)', 'WhatsApp', 'Instagram'],
      recommendedFormat: 'Imagen 1:1 Solución Vendedor',
      asset: assetSellerCatalog,
      copy: `¿Sigues respondiendo "precio por privado" todo el día? 😓\n\nCon ${brand} organizas todos tus productos en un solo enlace. Tus clientes ven fotos, precios y disponibilidad al instante, y te envían el pedido listo.\n\n🎁 Aprovecha la prueba gratis activa hasta el ${formatLaunchDateEs(computed.trialEndsAt)}.\n\n${footer}`,
      hashtags: [...baseHashtags, '#VendeMas', '#CatalogoDigital'],
    },
    {
      dateTs: dTrial7,
      stage: 'prueba_gratis',
      stageLabel: `2. Prueba Gratis (${computed.trialDays} días)`,
      title: 'Para compradores: compara precios y compra seguro',
      objective: 'Generar tráfico real de compradores hacia las tiendas que ya se crearon.',
      channels: ['Facebook', 'Instagram', 'Telegram', 'Estados de WhatsApp'],
      recommendedFormat: 'Imagen 1:1 Solución Cliente',
      asset: assetCustomerCompare,
      copy: `🛍️ ¿Buscas productos cerca de ti sin perder tiempo preguntando en 20 grupos?\n\nYa hay tiendas abiertas en ${brand} (${countryName}). Entra, compara precios, revisa el catálogo de cada negocio y haz tu pedido directo.\n\n👉 Cada día destacaremos 1 o 2 productos recomendados con enlace directo a su catálogo.\n\n${shopperFooter}`,
      hashtags: [...baseHashtags, '#CompraLocal', '#TiendasOnline'],
    },
    {
      dateTs: dTrialLast,
      stage: 'prueba_gratis',
      stageLabel: `2. Prueba Gratis (${computed.trialDays} días)`,
      title: 'Últimas 48h de la apertura gratuita',
      objective: 'Urgencia sana para pasar a la ventana del Plan Fundador.',
      channels: ['Stories', 'WhatsApp', 'Telegram', 'Facebook'],
      recommendedFormat: 'Vertical 9:16 (Stories / Estados)',
      asset: assetStoriesVertical,
      copy: `⏰ ¡Últimas 48 horas de la prueba gratis de lanzamiento!\n\nEl ${formatLaunchDateEs(computed.trialEndsAt)} cierra la primera etapa y damos paso a la ventana especial del Plan Fundador.\n\nAbre tu tienda hoy y asegura tu lugar en ${brand}.\n\n${footer}`,
      hashtags: [...baseHashtags, '#UltimosDias'],
    },
    {
      dateTs: dFounder1,
      stage: 'plan_fundador',
      stageLabel: `3. Oferta Plan Fundador (${computed.founderWindowDays} días)`,
      title: `Abre la oferta Plan Fundador (${founderPriceStr}/mes)`,
      objective: 'Convertir tiendas de prueba y nuevos vendedores al Plan Fundador con Pro + IA.',
      channels: ['Facebook', 'Instagram', 'WhatsApp', 'Telegram'],
      recommendedFormat: 'Imagen 1:1 / Flyer dinámico sin fecha impresa',
      asset: assetSellerCatalog,
      copy: isCuba
        ? `🔥 ¡OFERTA EXCLUSIVA PLAN FUNDADOR EN ${brand.toUpperCase()}!\n\nDesde hoy y hasta el ${formatLaunchDateEs(computed.founderOfferEndsAt)} puedes activar el Plan Fundador:\n\n💰 ${founderPriceStr} el primer mes con TODO el poder de Pro + IA (tarifa regular ${standardPriceStr}/mes).\n🎁 Además, te llevas ${computed.founderBonusMonths} meses de bono Pro + IA a tarifa Estándar (${standardPriceStr}/mes).\n✅ Sin tarjeta internacional • Sin contratos forzosos.\n\n${footer}`
        : `🔥 ¡OFERTA PLAN FUNDADOR EN ${brand.toUpperCase()} (${countryName.toUpperCase()})!\n\nDisponible solo hasta el ${formatLaunchDateEs(computed.founderOfferEndsAt)}:\n\n💰 ${founderPriceStr} el primer mes con acceso completo a Pro + IA (valor regular ${standardPriceStr}/mes).\n🎁 Incluye ${computed.founderBonusMonths} meses adicionales de bono Pro + IA a tarifa Estándar (${standardPriceStr}/mes).\n✅ Sin contratos forzosos • Activa y cancela cuando quieras.\n\n${footer}`,
      hashtags: [...baseHashtags, '#PlanFundador', '#OfertaDeLanzamiento'],
    },
    {
      dateTs: dFounder10,
      stage: 'plan_fundador',
      stageLabel: `3. Oferta Plan Fundador (${computed.founderWindowDays} días)`,
      title: '¿Cómo te ayuda la IA, el inventario y la caja?',
      objective: 'Explicar el valor práctico de Pro + IA para redactar anuncios y controlar el negocio.',
      channels: ['Facebook', 'Instagram', 'TikTok', 'Podcast'],
      recommendedFormat: 'Imagen 1:1 Solución Vendedor + IA',
      asset: assetSellerAi,
      copy: `🤖 ¿No sabes qué escribir para promocionar tus productos o llevas el inventario en libretas?\n\nCon el Plan Fundador (Pro + IA) de ${brand} controlas stock, caja, tickets y creas textos listos para WhatsApp, Facebook, Instagram y Telegram en segundos.\n\n${podcastUrl ? `🎧 Escucha también nuestro podcast y aprende ideas reales para crecer tu tienda:\n${podcastUrl}\n\n` : ''}⏳ Oferta activa hasta el ${formatLaunchDateEs(computed.founderOfferEndsAt)} por solo ${founderPriceStr} el primer mes.\n\n${footer}`,
      hashtags: [...baseHashtags, '#MarketingDigital', '#VentasConIA'],
    },
    {
      dateTs: dFounder20,
      stage: 'plan_fundador',
      stageLabel: `3. Oferta Plan Fundador (${computed.founderWindowDays} días)`,
      title: 'Pide rápido, recibe en casa + escaparate diario',
      objective: 'Mostrar que estar en la plaza trae entregas coordinadas y exposición diaria automática.',
      channels: ['Facebook', 'Telegram', 'WhatsApp'],
      recommendedFormat: 'Banner 16:9 Entregas',
      asset: assetCustomerDelivery,
      copy: `📣 Cuando creas tu tienda en ${brand}, no vendes solo.\n\nPromocionamos cada día productos destacados de las tiendas activas con enlace directo a su catálogo, y tus clientes eligen recoger en tienda o recibir en casa.\n\nAsegura tu Plan Fundador antes del ${formatLaunchDateEs(computed.founderOfferEndsAt)} (${founderPriceStr} el primer mes + ${computed.founderBonusMonths} meses bono Pro + IA).\n\n${footer}`,
      hashtags: [...baseHashtags, '#ProductoDelDia', '#Emprendedores'],
    },
    {
      dateTs: dFounderEnd,
      stage: 'plan_fundador',
      stageLabel: `3. Oferta Plan Fundador (${computed.founderWindowDays} días)`,
      title: 'Últimos 3 días para asegurar Plan Fundador',
      objective: 'Cierre de ventana promocional con fecha exacta.',
      channels: ['Instagram Stories', 'Estados de WhatsApp', 'Facebook', 'Telegram'],
      recommendedFormat: 'Vertical 9:16 Urgencia',
      asset: assetStoriesVertical,
      copy: `🚨 ¡Quedan solo 3 días para entrar con el Plan Fundador!\n\nEl ${formatLaunchDateEs(computed.founderOfferEndsAt)} termina el precio especial de ${founderPriceStr} el primer mes con Pro + IA.\n\nNo lo dejes para después: asegura tu tienda hoy y conserva tus ${computed.founderBonusMonths} meses de bono.\n\n${footer}`,
      hashtags: [...baseHashtags, '#UltimaOportunidad', '#PlanFundador'],
    },
    {
      dateTs: dBonus1,
      stage: 'bono_estandar',
      stageLabel: `4. Bono Pro+IA (${computed.founderBonusMonths} meses)`,
      title: 'Seguimos creciendo: tarifa Estándar con tiendas fundadoras',
      objective: 'Mantener el ritmo comercial tras el cierre de la oferta Fundador.',
      channels: ['Facebook', 'Instagram', 'Telegram', 'WhatsApp'],
      recommendedFormat: 'Imagen 1:1 Solución Vendedor',
      asset: assetSellerAi,
      copy: `👏 ¡Gracias a todas las tiendas fundadoras que ya forman parte de ${brand} en ${countryName}!\n\nDurante los próximos ${computed.founderBonusMonths} meses (hasta el ${formatLaunchDateEs(computed.founderBonusEndsAt)}), las tiendas fundadoras disfrutan su bono Pro + IA a tarifa Estándar.\n\nSi todavía no has abierto tu catálogo, puedes sumarte en cualquier momento desde nuestro plan Estándar (${standardPriceStr}/mes).\n\n${footer}`,
      hashtags: [...baseHashtags, '#ComunidadDeTiendas'],
    },
    {
      dateTs: dPermanent,
      stage: 'permanente',
      stageLabel: '5. Planes Permanentes y Rutina Semanal',
      title: 'Rutina semanal permanente (captación + producto diario)',
      objective: 'Sostener crecimiento continuo todo el año.',
      channels: ['Facebook', 'Instagram', 'WhatsApp', 'Telegram', 'TikTok'],
      recommendedFormat: 'Rotación: 1–2 productos diarios + flyers de soluciones',
      asset: assetCustomerCompare,
      copy: `📅 Agenda semanal recomendada en ${brand} (${countryName}):\n\n• Lunes a Domingo (1 o 2 veces/día): Publica el producto destacado del Promotor Diario con enlace a su catálogo.\n• Miércoles: Flyer de solución para vendedores (catálogo, inventario o IA).\n• Viernes: Flyer para compradores (comparar precios, combos o entregas).\n${podcastUrl ? `• Fin de semana: Nuevo episodio del Podcast:\n${podcastUrl}\n` : ''}\n${shopperFooter}`,
      hashtags: [...baseHashtags, '#CatalogoOnline'],
    },
  ];

  return items.map((item, idx) => ({
    id: `${options.audience}-${idx + 1}`,
    order: idx + 1,
    stage: item.stage,
    stageLabel: item.stageLabel,
    dateIso: toIsoDate(item.dateTs),
    dateLabel: formatLaunchDateEs(item.dateTs),
    title: item.title,
    objective: item.objective,
    channels: item.channels,
    recommendedFormat: item.recommendedFormat,
    asset: item.asset,
    copy: item.copy,
    hashtags: item.hashtags,
  }));
}

export function buildSocialScriptMarkdown(params: {
  shareholderCalendar: SocialCalendarEntry[];
  cubaCalendar: SocialCalendarEntry[];
  countryName: string;
  shareholderName?: string;
  shareholderSocials?: SocialProfileEntry[];
  cubaSocials?: SocialProfileEntry[];
  startDateLabel: string;
}): string {
  const lines: string[] = [
    '# Guión y Calendario de Publicaciones — PaTí Plaza Digital',
    '',
    `> Fecha base de inicio de prueba: **${params.startDateLabel}**`,
    '> Todas las fechas se calculan automáticamente a partir del **Calendario de Lanzamiento** en Administración Global → Configuración → Tarifas SaaS.',
    '',
    '---',
    '',
    `## Parte 1 — Redes del Accionista en ${params.countryName}${params.shareholderName ? ` (${params.shareholderName})` : ''}`,
    '',
  ];

  const shSocials = formatSocialProfilesBlock(params.shareholderSocials);
  lines.push(shSocials ? `**Redes configuradas:**\n${shSocials}` : '_Aún no se han cargado las redes del accionista en su ficha._');
  lines.push('');

  for (const post of params.shareholderCalendar) {
    lines.push(`### ${post.order}. ${post.title}`);
    lines.push(`- **Fecha sugerida:** ${post.dateLabel}`);
    lines.push(`- **Etapa:** ${post.stageLabel}`);
    lines.push(`- **Objetivo:** ${post.objective}`);
    lines.push(`- **Canales:** ${post.channels.join(', ')}`);
    lines.push(`- **Formato / Imagen:** ${post.recommendedFormat} — \`${post.asset.title}\``);
    lines.push('');
    lines.push('```text');
    lines.push(`${post.copy}\n\n${post.hashtags.join(' ')}`);
    lines.push('```');
    lines.push('');
  }

  lines.push('---');
  lines.push('');
  lines.push('## Parte 2 — Mis Redes en Cuba (Administrador)');
  lines.push('');

  const cuSocials = formatSocialProfilesBlock(params.cubaSocials);
  lines.push(cuSocials ? `**Redes configuradas:**\n${cuSocials}` : '_Configura tus redes en Administración Global → Configuración → Mis Redes Sociales Oficiales._');
  lines.push('');

  for (const post of params.cubaCalendar) {
    lines.push(`### ${post.order}. ${post.title}`);
    lines.push(`- **Fecha sugerida:** ${post.dateLabel}`);
    lines.push(`- **Etapa:** ${post.stageLabel}`);
    lines.push(`- **Objetivo:** ${post.objective}`);
    lines.push(`- **Canales:** ${post.channels.join(', ')}`);
    lines.push(`- **Formato / Imagen:** ${post.recommendedFormat} — \`${post.asset.title}\``);
    lines.push('');
    lines.push('```text');
    lines.push(`${post.copy}\n\n${post.hashtags.join(' ')}`);
    lines.push('```');
    lines.push('');
  }

  lines.push('---');
  lines.push('');
  lines.push('## Parte 3 — Rutina de Promoción Diaria (1 o 2 productos por día)');
  lines.push('');
  lines.push('1. Abre **Marketing Kit → Promotor Diario (1–2/día)**.');
  lines.push('2. El sistema selecciona automáticamente 1 o 2 productos distintos rotando entre las tiendas activas.');
  lines.push('3. Copia el texto generado (ya incluye precio, tienda, enlace directo al producto y enlace al catálogo).');
  lines.push('4. Descarga la imagen del producto y publícala o prográmala en tus redes o Meta Business Suite.');
  lines.push('5. Marca cada producto como **Publicado hoy** para llevar el control.');
  lines.push('');

  return lines.join('\n');
}
