import { CountryCode, MasterInstance, MasterInstanceSummary } from '../types';
import { roundCurrencyAmount } from './platformCurrency';

export interface MasterUrlValidation {
  valid: boolean;
  url: string;
  reason?: string;
}

export interface MasterAggregateTotals {
  instancesTotal: number;
  instancesLive: number;
  instancesOnline: number;
  totalStores: number;
  activeStores: number;
  totalOrders: number;
  totalSalesUSD: number;
  totalSalesEUR: number;
  estimatedMrrUSD: number;
  estimatedMrrEUR: number;
  pendingDueAdminUSD: number;
  pendingDueAdminEUR: number;
}

export const RECOMMENDED_COUNTRY_BLUEPRINTS: Array<{
  id: string;
  name: string;
  countryCode: CountryCode;
  firebaseProjectId: string;
  suggestedRepo: string;
  suggestedRenderService: string;
  status: MasterInstance['status'];
  notes: string;
}> = [
  {
    id: 'blueprint-do',
    name: 'PaTí República Dominicana',
    countryCode: 'DO',
    firebaseProjectId: 'pati-rd-prod',
    suggestedRepo: 'pati-rd',
    suggestedRenderService: 'pati-plaza-rd',
    status: 'preview',
    notes: 'Próximo lanzamiento: moneda DOP (+1 · 809/829/849), bancos Popular / BHD / Banreservas, sin rieles de Cuba ni MLC.',
  },
  {
    id: 'blueprint-uy',
    name: 'PaTí Uruguay',
    countryCode: 'UY',
    firebaseProjectId: 'pati-uy-prod',
    suggestedRepo: 'pati-uy',
    suggestedRenderService: 'pati-plaza-uy',
    status: 'planned',
    notes: 'Planificado después de RD: moneda UYU (+598), departamentos y bancos BROU / Itaú / Santander / Mercado Pago.',
  },
];

/**
 * Valida la URL base de una instancia de país (solo http/https sin credenciales ni rutas peligrosas).
 */
export function validateSafeInstanceUrl(rawUrl?: string | null): MasterUrlValidation {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return { valid: true, url: '' };
  if (trimmed.length > 500) {
    return { valid: false, url: '', reason: 'La URL es demasiado larga (máx. 500 caracteres).' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, url: '', reason: 'La URL debe empezar con https:// o http://.' };
    }
    if (parsed.username || parsed.password) {
      return { valid: false, url: '', reason: 'No incluyas usuario ni contraseña en la URL.' };
    }
    const cleanOrigin = `${parsed.protocol}//${parsed.host}`;
    return { valid: true, url: cleanOrigin };
  } catch {
    return { valid: false, url: '', reason: 'Introduce una dirección web válida (ej. https://pati-rd.onrender.com).' };
  }
}

/**
 * Normaliza un ID seguro para guardar en Firestore (solo alfanumérico, guión y guión bajo).
 */
export function sanitizeMasterInstanceId(raw: string): string {
  const cleaned = String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || `pais-${Date.now()}`;
}

/**
 * Consolida métricas agregadas de múltiples países en USD y EUR sin mezclar bases de datos.
 */
export function aggregateMasterSummaries(params: {
  instances: MasterInstance[];
  summaries: Array<MasterInstanceSummary | null | undefined>;
  onlineFlags?: Array<boolean>;
}): MasterAggregateTotals {
  const { instances, summaries, onlineFlags = [] } = params;
  let totalStores = 0;
  let activeStores = 0;
  let totalOrders = 0;
  let totalSalesUSD = 0;
  let totalSalesEUR = 0;
  let estimatedMrrUSD = 0;
  let estimatedMrrEUR = 0;
  let pendingDueAdminUSD = 0;
  let pendingDueAdminEUR = 0;

  for (const s of summaries) {
    if (!s) continue;
    totalStores += Number(s.storesCount) || 0;
    activeStores += Number(s.activeStoresCount) || 0;
    totalOrders += Number(s.ordersCount) || 0;
    totalSalesUSD += Number(s.totalSalesUSD) || 0;
    totalSalesEUR += Number(s.totalSalesEUR) || 0;
    estimatedMrrUSD += Number(s.estimatedMrrUSD) || 0;
    estimatedMrrEUR += Number(s.estimatedMrrEUR) || 0;
    pendingDueAdminUSD += Number(s.pendingDueAdminUSD) || 0;
    pendingDueAdminEUR += Number(s.pendingDueAdminEUR) || 0;
  }

  return {
    instancesTotal: instances.length,
    instancesLive: instances.filter((i) => i.status === 'live').length,
    instancesOnline: onlineFlags.filter(Boolean).length,
    totalStores,
    activeStores,
    totalOrders,
    totalSalesUSD: roundCurrencyAmount(totalSalesUSD, 'USD'),
    totalSalesEUR: roundCurrencyAmount(totalSalesEUR, 'EUR'),
    estimatedMrrUSD: roundCurrencyAmount(estimatedMrrUSD, 'USD'),
    estimatedMrrEUR: roundCurrencyAmount(estimatedMrrEUR, 'EUR'),
    pendingDueAdminUSD: roundCurrencyAmount(pendingDueAdminUSD, 'USD'),
    pendingDueAdminEUR: roundCurrencyAmount(pendingDueAdminEUR, 'EUR'),
  };
}
