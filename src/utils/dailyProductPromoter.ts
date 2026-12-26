import { Product, SocialProfileEntry, Store } from '../types';
import { CountryProfile } from '../config/countryProfiles';
import { formatSocialProfilesBlock, normalizeSocialProfiles } from './socialProfiles';

export interface DailyFeaturedItem {
  product: Product;
  store: Store;
  catalogUrl: string;
  productUrl: string;
  priceLabel: string;
  imageUrl: string;
}

export type PromoChannel = 'facebook' | 'instagram' | 'whatsapp' | 'telegram' | 'tiktok';

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Selects 1 or 2 products deterministically for a given YYYY-MM-DD date and offset,
 * prioritizing different active stores so every merchant gets fair daily exposure.
 */
export function pickDailyFeaturedProducts(params: {
  products: Product[];
  stores: Store[];
  dateIso: string;
  count?: 1 | 2;
  offset?: number;
}): DailyFeaturedItem[] {
  const { products, stores, dateIso, count = 2, offset = 0 } = params;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const activeStoresMap = new Map<string, Store>();
  for (const st of stores) {
    if (!st?.id) continue;
    if (st.active === false || st.status === 'suspended' || st.status === 'disabled') continue;
    activeStoresMap.set(st.id, st);
  }

  // Group eligible products by store
  const byStore = new Map<string, Product[]>();
  for (const p of products) {
    if (!p?.id || !p?.name || !p?.storeId) continue;
    if ((p as any).active === false || (p as any).hidden === true || (p as any).status === 'archived') continue;
    if (!activeStoresMap.has(p.storeId)) continue;
    const list = byStore.get(p.storeId) || [];
    list.push(p);
    byStore.set(p.storeId, list);
  }

  const storeEntries = Array.from(byStore.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([storeId, list]) => ({
      storeId,
      store: activeStoresMap.get(storeId)!,
      products: [...list].sort((a, b) => a.id.localeCompare(b.id)),
    }));

  if (storeEntries.length === 0) return [];

  const seed = hashSeed(dateIso) + offset * 37;
  const chosen: DailyFeaturedItem[] = [];
  const usedProductIds = new Set<string>();

  for (let slot = 0; slot < count; slot += 1) {
    const storeIdx = (seed + slot) % storeEntries.length;
    const bucket = storeEntries[storeIdx];
    const prodStart = (Math.floor(seed / Math.max(1, storeEntries.length)) + slot) % bucket.products.length;

    let pickedProd: Product | undefined;
    for (let attempt = 0; attempt < bucket.products.length; attempt += 1) {
      const candidate = bucket.products[(prodStart + attempt) % bucket.products.length];
      if (!usedProductIds.has(candidate.id)) {
        pickedProd = candidate;
        break;
      }
    }

    if (!pickedProd) {
      // Fallback: pick any unused product from any bucket
      for (const other of storeEntries) {
        const candidate = other.products.find((p) => !usedProductIds.has(p.id));
        if (candidate) {
          pickedProd = candidate;
          break;
        }
      }
    }
    if (!pickedProd) break;

    usedProductIds.add(pickedProd.id);
    const store = activeStoresMap.get(pickedProd.storeId) || bucket.store;
    const storePath = store.slug || store.id;
    const catalogUrl = origin ? `${origin}/store/${encodeURIComponent(storePath)}` : `/store/${encodeURIComponent(storePath)}`;
    const productUrl = `${catalogUrl}?product=${encodeURIComponent(pickedProd.id)}`;
    const numericPrice = Number((pickedProd as any).price ?? (pickedProd as any).priceCUP ?? 0);
    const currency = (pickedProd as any).currency || (store as any).currency || '';
    const priceLabel = numericPrice > 0
      ? `${numericPrice.toLocaleString('es')}${currency ? ` ${currency}` : ''}`
      : 'Consultar en catálogo';
    const imageUrl =
      pickedProd.image ||
      (Array.isArray((pickedProd as any).images) ? (pickedProd as any).images[0] : '') ||
      store.logo ||
      '/assets/aistudio/Supplier760813632_original_cf1f04a5.png';

    chosen.push({
      product: pickedProd,
      store,
      catalogUrl,
      productUrl,
      priceLabel,
      imageUrl,
    });
  }

  return chosen;
}

export function buildDailyProductPromoCopy(params: {
  item: DailyFeaturedItem;
  channel: PromoChannel;
  countryProfile: CountryProfile;
  isCuba: boolean;
  socialProfiles?: SocialProfileEntry[];
}): { headline: string; body: string; hashtags: string[]; fullText: string } {
  const { item, channel, countryProfile, isCuba, socialProfiles } = params;
  const prodName = item.product.name.trim();
  const storeName = item.store.name.trim();
  const shortDesc = typeof item.product.description === 'string'
    ? item.product.description.replace(/\s+/g, ' ').trim().slice(0, 140)
    : '';
  const countryTag = (isCuba ? 'Cuba' : countryProfile.name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '');
  const hashtags = isCuba
    ? ['#PaTí', '#ProductoDelDia', '#TiendasDeCuba', '#CompraOnline']
    : ['#PaTí', '#ProductoDelDia', `#ComprarEn${countryTag}`, '#CatalogoDigital'];

  const socials = formatSocialProfilesBlock(normalizeSocialProfiles(socialProfiles));
  const socialsLine = socials ? `\n\n🌐 Nuestros canales:\n${socials}` : '';
  const headline = `Producto destacado del día: ${prodName}`;

  let body = '';
  if (channel === 'whatsapp') {
    body = [
      `✨ *PRODUCTO DESTACADO DE HOY* ✨`,
      ``,
      `🛍️ *${prodName}*`,
      `💰 Precio: *${item.priceLabel}*`,
      `🏪 Tienda: *${storeName}*`,
      shortDesc ? `📝 ${shortDesc}${item.product.description && item.product.description.length > 140 ? '…' : ''}` : '',
      ``,
      `🔗 Ver producto directo:\n${item.productUrl}`,
      `📂 Ver catálogo completo de ${storeName}:\n${item.catalogUrl}`,
    ]
      .filter((line) => line !== undefined && !(line === '' && false))
      .join('\n') + socialsLine;
  } else if (channel === 'telegram') {
    body = [
      `🔥 **DESTACADO DEL DÍA EN PATÍ**`,
      ``,
      `📦 **${prodName}**`,
      `💵 Precio: ${item.priceLabel}`,
      `🏬 Tienda: ${storeName}`,
      shortDesc ? `${shortDesc}` : '',
      ``,
      `👉 Ver producto: ${item.productUrl}`,
      `📚 Catálogo completo: ${item.catalogUrl}`,
    ]
      .filter(Boolean)
      .join('\n') + socialsLine;
  } else if (channel === 'instagram' || channel === 'tiktok') {
    body = [
      `🌟 ${prodName.toUpperCase()} — ${item.priceLabel}`,
      ``,
      `Disponible hoy en ${storeName} dentro de PaTí Plaza Digital.`,
      shortDesc || 'Revisa disponibilidad, fotos y otros artículos en su catálogo.',
      ``,
      `🔗 Catálogo: ${item.catalogUrl}`,
      `🛒 Producto: ${item.productUrl}`,
    ].join('\n') + socialsLine;
  } else {
    body = [
      `🛍️ ¡Recomendado del día en PaTí Plaza Digital!`,
      ``,
      `Descubre ${prodName} (${item.priceLabel}), disponible en la tienda ${storeName}.`,
      shortDesc || 'Entra al catálogo para ver disponibilidad, fotos y más opciones.',
      ``,
      `👉 Ver producto directo: ${item.productUrl}`,
      `📂 Ver catálogo completo de ${storeName}: ${item.catalogUrl}`,
    ].join('\n') + socialsLine;
  }

  return {
    headline,
    body,
    hashtags,
    fullText: `${body}\n\n${hashtags.join(' ')}`,
  };
}
