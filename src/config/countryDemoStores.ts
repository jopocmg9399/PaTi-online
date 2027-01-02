import { CountryCode, Currency, Product, Store } from '../types';
import { CountryProfile, getCachedActiveCountryProfile, isCubaProfile } from './countryProfiles';

export interface CountryDemoStoreBlueprint {
  name: string;
  description: string;
  ownerName: string;
  phone: string;
  telegramUsername: string;
  region: string;
  city: string;
  locality: string;
  address: string;
  coordinates: { lat: number; lng: number };
  homeDeliveryPlaces: string;
  zones: Array<{ id: string; name: string; price: number; estimatedTime: string }>;
  deliveryFee: number;
  baseDeliveryPrice: number;
  deliveryPricePerKm: number;
  minOrderAmount: number;
  freeDeliveryThreshold: number;
  shippingPolicy: string;
}

const DEMO_STORE_BLUEPRINTS: Partial<Record<CountryCode, CountryDemoStoreBlueprint>> = {
  DO: {
    name: 'Colmado & Tienda Demo Piantini',
    description:
      'Tienda de ejemplo oficial PaTí en Santo Domingo con víveres, bebidas y productos del hogar. Pedidos directos por WhatsApp.',
    ownerName: 'Carlos Méndez (Tienda Demo RD)',
    phone: '18095550148',
    telegramUsername: 'pati_demo_rd',
    region: 'Distrito Nacional',
    city: 'Santo Domingo',
    locality: 'Piantini',
    address: 'Av. Abraham Lincoln #204, Piantini, Santo Domingo',
    coordinates: { lat: 18.4728, lng: -69.9392 },
    homeDeliveryPlaces: 'Piantini, Naco, Serrallés, Bella Vista, Gazcue',
    zones: [
      { id: 'zone-do-1', name: 'Piantini / Naco', price: 150, estimatedTime: '25 - 40 min' },
      { id: 'zone-do-2', name: 'Bella Vista / Mirador', price: 200, estimatedTime: '30 - 45 min' },
      { id: 'zone-do-3', name: 'Gazcue / Zona Colonial', price: 250, estimatedTime: '35 - 50 min' },
    ],
    deliveryFee: 150,
    baseDeliveryPrice: 120,
    deliveryPricePerKm: 25,
    minOrderAmount: 500,
    freeDeliveryThreshold: 3500,
    shippingPolicy:
      'Entregas el mismo día en el Distrito Nacional y Santo Domingo para pedidos confirmados antes de las 5:00 PM. Envío gratis desde RD$3,500.',
  },
  UY: {
    name: 'Almacén & Tienda Demo Pocitos',
    description:
      'Tienda de ejemplo oficial PaTí en Montevideo con alimentos, limpieza y bebidas. Pedidos claros en pesos uruguayos ($U) vía WhatsApp.',
    ownerName: 'Martín Silva (Tienda Demo UY)',
    phone: '59899555148',
    telegramUsername: 'pati_demo_uy',
    region: 'Montevideo',
    city: 'Montevideo',
    locality: 'Pocitos',
    address: 'Av. Brasil 2740, Pocitos, Montevideo',
    coordinates: { lat: -34.9102, lng: -56.1539 },
    homeDeliveryPlaces: 'Pocitos, Punta Carretas, Parque Rodó, Cordón, Centro, Malvín',
    zones: [
      { id: 'zone-uy-1', name: 'Pocitos / Punta Carretas', price: 120, estimatedTime: '25 - 40 min' },
      { id: 'zone-uy-2', name: 'Cordón / Centro / Parque Rodó', price: 160, estimatedTime: '30 - 45 min' },
      { id: 'zone-uy-3', name: 'Malvín / Buceo / Carrasco', price: 220, estimatedTime: '40 - 55 min' },
    ],
    deliveryFee: 120,
    baseDeliveryPrice: 100,
    deliveryPricePerKm: 20,
    minOrderAmount: 450,
    freeDeliveryThreshold: 2500,
    shippingPolicy:
      'Entregas en el día en Montevideo para pedidos confirmados antes de las 5:00 PM. Envío gratis en compras desde $U2,500.',
  },
  US: {
    name: 'Market & Tienda Demo Calle 8',
    description:
      'Tienda de ejemplo oficial PaTí en Miami con víveres, bebidas y artículos esenciales en USD y pedidos directos por WhatsApp.',
    ownerName: 'Luis Navarro (Tienda Demo USA)',
    phone: '13055550148',
    telegramUsername: 'pati_demo_usa',
    region: 'Florida',
    city: 'Miami',
    locality: 'Little Havana',
    address: '1540 SW 8th St, Miami, FL 33135, USA',
    coordinates: { lat: 25.7654, lng: -80.2206 },
    homeDeliveryPlaces: 'Miami, Little Havana, Coral Gables, Brickell, Hialeah, Doral',
    zones: [
      { id: 'zone-us-1', name: 'Little Havana / Brickell', price: 5, estimatedTime: '25 - 40 min' },
      { id: 'zone-us-2', name: 'Coral Gables / Downtown', price: 7, estimatedTime: '30 - 45 min' },
      { id: 'zone-us-3', name: 'Doral / Hialeah', price: 10, estimatedTime: '40 - 55 min' },
    ],
    deliveryFee: 5,
    baseDeliveryPrice: 4,
    deliveryPricePerKm: 1,
    minOrderAmount: 15,
    freeDeliveryThreshold: 75,
    shippingPolicy:
      'Entregas locales el mismo día en Miami para pedidos confirmados antes de las 5:00 PM. Envío gratis en órdenes de $75 USD o más.',
  },
  GY: {
    name: 'Supermarket & Tienda Demo Georgetown',
    description:
      'Tienda de ejemplo oficial PaTí en Georgetown con alimentos, aseo y bebidas en dólares guyaneses (GYD) vía WhatsApp.',
    ownerName: 'David Persaud (Tienda Demo GY)',
    phone: '5926000148',
    telegramUsername: 'pati_demo_gy',
    region: 'Demerara-Mahaica',
    city: 'Georgetown',
    locality: 'Kitty',
    address: '112 Regent Street, Georgetown, Guyana',
    coordinates: { lat: 6.8095, lng: -58.1552 },
    homeDeliveryPlaces: 'Georgetown, Kitty, Campbellville, Eccles, Diamond',
    zones: [
      { id: 'zone-gy-1', name: 'Georgetown Central / Kitty', price: 600, estimatedTime: '25 - 40 min' },
      { id: 'zone-gy-2', name: 'Campbellville / Subryanville', price: 800, estimatedTime: '30 - 45 min' },
      { id: 'zone-gy-3', name: 'Eccles / Providence / Diamond', price: 1200, estimatedTime: '40 - 60 min' },
    ],
    deliveryFee: 600,
    baseDeliveryPrice: 500,
    deliveryPricePerKm: 100,
    minOrderAmount: 2000,
    freeDeliveryThreshold: 15000,
    shippingPolicy:
      'Entregas en el día en Georgetown y zonas cercanas para pedidos confirmados antes de las 5:00 PM. Envío gratis desde G$15,000.',
  },
  MX: {
    name: 'Abarrotes & Tienda Demo Roma Norte',
    description:
      'Tienda de ejemplo oficial PaTí en Ciudad de México con despensa, bebidas y limpieza en MXN vía WhatsApp.',
    ownerName: 'Sofía Ramírez (Tienda Demo MX)',
    phone: '525555550148',
    telegramUsername: 'pati_demo_mx',
    region: 'CDMX',
    city: 'Ciudad de México',
    locality: 'Roma Norte',
    address: 'Av. Álvaro Obregón 185, Roma Norte, CDMX',
    coordinates: { lat: 19.4175, lng: -99.1623 },
    homeDeliveryPlaces: 'Roma Norte, Condesa, Juárez, Narvarte, Del Valle',
    zones: [
      { id: 'zone-mx-1', name: 'Roma / Condesa', price: 35, estimatedTime: '25 - 40 min' },
      { id: 'zone-mx-2', name: 'Juárez / Narvarte', price: 50, estimatedTime: '30 - 45 min' },
      { id: 'zone-mx-3', name: 'Del Valle / Polanco', price: 65, estimatedTime: '40 - 55 min' },
    ],
    deliveryFee: 35,
    baseDeliveryPrice: 30,
    deliveryPricePerKm: 8,
    minOrderAmount: 150,
    freeDeliveryThreshold: 900,
    shippingPolicy:
      'Entregas locales el mismo día para pedidos confirmados antes de las 5:00 PM. Envío gratis desde MX$900.',
  },
  CO: {
    name: 'Tienda Demo Chapinero',
    description:
      'Tienda de ejemplo oficial PaTí en Bogotá con alimentos, aseo y bebidas en pesos colombianos (COP) vía WhatsApp.',
    ownerName: 'Andrés Torres (Tienda Demo CO)',
    phone: '573005550148',
    telegramUsername: 'pati_demo_co',
    region: 'Bogotá D.C.',
    city: 'Bogotá',
    locality: 'Chapinero',
    address: 'Calle 57 #13-40, Chapinero, Bogotá',
    coordinates: { lat: 4.6435, lng: -74.0631 },
    homeDeliveryPlaces: 'Chapinero, Teusaquillo, Chicó, Cedritos, Usaquén',
    zones: [
      { id: 'zone-co-1', name: 'Chapinero / Teusaquillo', price: 6000, estimatedTime: '25 - 40 min' },
      { id: 'zone-co-2', name: 'Chicó / Rosales', price: 8500, estimatedTime: '35 - 50 min' },
      { id: 'zone-co-3', name: 'Usaquén / Cedritos', price: 11000, estimatedTime: '45 - 60 min' },
    ],
    deliveryFee: 6000,
    baseDeliveryPrice: 5000,
    deliveryPricePerKm: 1200,
    minOrderAmount: 25000,
    freeDeliveryThreshold: 150000,
    shippingPolicy:
      'Entregas en el día en Bogotá para pedidos confirmados antes de las 5:00 PM. Envío gratis desde COL$150,000.',
  },
  ES: {
    name: 'Tienda de Barrio Demo Salamanca',
    description:
      'Tienda de ejemplo oficial PaTí en Madrid con alimentación, bebidas y hogar en EUR vía WhatsApp.',
    ownerName: 'Elena Ruiz (Tienda Demo ES)',
    phone: '34600555148',
    telegramUsername: 'pati_demo_es',
    region: 'Madrid',
    city: 'Madrid',
    locality: 'Salamanca',
    address: 'Calle de Velázquez 82, 28006 Madrid',
    coordinates: { lat: 40.4316, lng: -3.6838 },
    homeDeliveryPlaces: 'Salamanca, Chamberí, Retiro, Centro, Chamartín',
    zones: [
      { id: 'zone-es-1', name: 'Salamanca / Retiro', price: 3, estimatedTime: '25 - 40 min' },
      { id: 'zone-es-2', name: 'Chamberí / Centro', price: 4, estimatedTime: '35 - 50 min' },
      { id: 'zone-es-3', name: 'Chamartín / Tetuán', price: 5, estimatedTime: '40 - 55 min' },
    ],
    deliveryFee: 3,
    baseDeliveryPrice: 2.5,
    deliveryPricePerKm: 0.8,
    minOrderAmount: 15,
    freeDeliveryThreshold: 60,
    shippingPolicy:
      'Reparto en el día en Madrid para pedidos confirmados antes de las 17:00. Envío gratis desde 60 €.',
  },
  PA: {
    name: 'Minisúper Demo Calle 50',
    description:
      'Tienda de ejemplo oficial PaTí en Ciudad de Panamá con víveres, bebidas y aseo en USD vía WhatsApp.',
    ownerName: 'Ricardo Gómez (Tienda Demo PA)',
    phone: '50760000148',
    telegramUsername: 'pati_demo_pa',
    region: 'Panamá',
    city: 'Ciudad de Panamá',
    locality: 'San Francisco',
    address: 'Calle 50 #215, San Francisco, Ciudad de Panamá',
    coordinates: { lat: 8.9852, lng: -79.5094 },
    homeDeliveryPlaces: 'San Francisco, Bella Vista, Obarrio, El Cangrejo, Costa del Este',
    zones: [
      { id: 'zone-pa-1', name: 'San Francisco / Obarrio', price: 3, estimatedTime: '25 - 40 min' },
      { id: 'zone-pa-2', name: 'Bella Vista / El Cangrejo', price: 4, estimatedTime: '30 - 45 min' },
      { id: 'zone-pa-3', name: 'Costa del Este / Punta Pacífica', price: 5, estimatedTime: '40 - 55 min' },
    ],
    deliveryFee: 3,
    baseDeliveryPrice: 2.5,
    deliveryPricePerKm: 0.75,
    minOrderAmount: 12,
    freeDeliveryThreshold: 55,
    shippingPolicy:
      'Entregas el mismo día en Ciudad de Panamá para pedidos confirmados antes de las 5:00 PM. Envío gratis desde $55 USD.',
  },
};

export function getCountryDemoStoreBlueprint(profile: CountryProfile): CountryDemoStoreBlueprint {
  const matched = DEMO_STORE_BLUEPRINTS[profile.code];
  if (matched) return matched;
  return {
    name: `Tienda Demo ${profile.defaultCity || profile.name}`,
    description: `Tienda de ejemplo oficial PaTí en ${profile.name} con víveres, bebidas y productos del hogar. Pedidos vía WhatsApp.`,
    ownerName: `Emprendedor Demo ${profile.name}`,
    phone: `${profile.phoneCountryCode || '1'}5550148`,
    telegramUsername: `pati_demo_${profile.code.toLowerCase()}`,
    region: profile.defaultRegion || 'Capital',
    city: profile.defaultCity || 'Centro',
    locality: profile.defaultCity || 'Centro',
    address: profile.defaultAddressPlaceholder || `Dirección principal, ${profile.defaultCity}, ${profile.name}`,
    coordinates: { lat: profile.mapCenter[0], lng: profile.mapCenter[1] },
    homeDeliveryPlaces: `${profile.defaultCity}, zonas cercanas`,
    zones: [
      { id: 'zone-custom-1', name: profile.defaultCity || 'Zona Centro', price: 3, estimatedTime: '25 - 40 min' },
      { id: 'zone-custom-2', name: 'Zonas cercanas', price: 5, estimatedTime: '40 - 55 min' },
    ],
    deliveryFee: 3,
    baseDeliveryPrice: 2,
    deliveryPricePerKm: 1,
    minOrderAmount: 10,
    freeDeliveryThreshold: 50,
    shippingPolicy: `Entregas locales en ${profile.defaultCity}, ${profile.name}, coordinadas directamente vía WhatsApp.`,
  };
}

/**
 * Adapta los textos, dirección, teléfonos y medios de pago de la TIENDA DE EJEMPLO OFICIAL
 * al país activo cuando NO es Cuba. Nunca modifica tiendas reales ni afecta a Cuba.
 */
export function applyCountryDemoStoreLocalization(
  store: Store,
  countryProfile?: CountryProfile | null
): Store {
  const profile = countryProfile || getCachedActiveCountryProfile();
  if (isCubaProfile(profile)) return store;

  const bp = getCountryDemoStoreBlueprint(profile);
  const baseCur = profile.defaultCurrency;
  const secondary = (profile.secondaryCurrencies || []).filter((c) => c !== 'MLC' && c !== 'CUP');
  const enabledCurrencies: Currency[] = Array.from(new Set<Currency>([baseCur, ...secondary, 'USD']));
  const transferText = profile.paymentLabels?.transferInstructions || 'Transferencia bancaria local al confirmar por WhatsApp.';

  return {
    ...store,
    name: bp.name,
    description: bp.description,
    ownerName: bp.ownerName,
    ownerPhone: bp.phone,
    location: {
      ...(store.location || {}),
      province: bp.region,
      municipality: bp.city,
      locality: bp.locality,
      address: bp.address,
      coordinates: bp.coordinates,
    },
    settings: store.settings
      ? {
          ...store.settings,
          name: bp.name,
          description: bp.description,
          phone: bp.phone,
          whatsappNumber: bp.phone,
          telegramUsername: bp.telegramUsername,
          address: bp.address,
          minOrderAmount: bp.minOrderAmount,
          deliveryFee: bp.deliveryFee,
          deliveryFeePerKm: bp.deliveryPricePerKm,
          freeDeliveryThreshold: bp.freeDeliveryThreshold,
          homeDeliveryPlaces: bp.homeDeliveryPlaces,
          homeDeliveryPrice: bp.deliveryFee,
          homeDeliveryBasePrice: bp.baseDeliveryPrice,
          homeDeliveryPricePerKm: bp.deliveryPricePerKm,
          homeDeliveryZones: bp.zones,
          mainCurrency: baseCur,
          enabledCurrencies,
          exchangeRates: {
            ...(store.settings.exchangeRates || {}),
            [baseCur]: 1,
          },
          activePaymentMethods: ['cash', 'transfer'],
          cupPaymentInstructions: transferText,
          mlcPaymentInstructions: '',
          policies: {
            ...(store.settings.policies || {}),
            shippingPolicy: bp.shippingPolicy,
          },
          socialLinks: {
            ...(store.settings.socialLinks || {}),
            whatsapp: bp.phone,
          },
        }
      : store.settings,
  };
}

/**
 * Adapta la moneda de un producto de TIENDA DEMO / EJEMPLO a la moneda principal del país
 * configurado cuando NO es Cuba. Nunca modifica productos de Cuba ni tiendas reales.
 */
export function applyCountryDemoProductLocalization(
  product: Product,
  countryProfile?: CountryProfile | null
): Product {
  if (!product) return product;
  const profile = countryProfile || getCachedActiveCountryProfile();
  if (isCubaProfile(profile)) return product;

  const baseCur = profile.defaultCurrency;
  const shouldReplace = (cur?: string) => !cur || cur === 'CUP' || cur === 'MLC';
  const nextCurrency: Currency = shouldReplace(product.currency) ? baseCur : product.currency;

  const nextPackaging = Array.isArray(product.packagingOptions)
    ? product.packagingOptions.map((pkg) => {
        const pkgAny = pkg as any;
        const pkgCur = shouldReplace(pkgAny?.currency) ? baseCur : pkgAny?.currency;
        return pkgCur !== pkgAny?.currency ? { ...pkg, currency: pkgCur } : pkg;
      })
    : product.packagingOptions;

  return {
    ...product,
    currency: nextCurrency,
    packagingOptions: nextPackaging,
  };
}
