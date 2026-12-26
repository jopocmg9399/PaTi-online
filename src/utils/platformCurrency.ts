import {
  AdminUsdCommissionAccount,
  CountryCode,
  Currency,
  Order,
  PlatformExchangeRates,
  PlatformSettings,
  Product,
  Store,
} from '../types';
import {
  CURRENCY_METADATA,
  CountryProfile,
  getCachedActiveCountryProfile,
  isCubaProfile,
  resolveActiveCountryProfile,
} from '../config/countryProfiles';

/**
 * Tipos de cambio de referencia por defecto: cuánto equivale 1 USD en la moneda base del país.
 */
export const DEFAULT_USD_RATE_BY_CURRENCY: Record<Currency, number> = {
  CUP: 320,
  MLC: 1.18,
  USD: 1,
  EUR: 0.92,
  ZELLE: 1,
  DOP: 60,
  UYU: 42,
  MXN: 18,
  COP: 4200,
  ARS: 1050,
  GYD: 209,
};

/**
 * Tipos de cambio de referencia por defecto: cuánto equivale 1 EUR en la moneda base del país.
 */
export const DEFAULT_EUR_RATE_BY_CURRENCY: Record<Currency, number> = {
  CUP: 340,
  MLC: 1.26,
  USD: 1.09,
  EUR: 1,
  ZELLE: 1.09,
  DOP: 65,
  UYU: 46,
  MXN: 19.5,
  COP: 4550,
  ARS: 1140,
  GYD: 226,
};

export interface ResolvedPlatformRates {
  baseCurrency: Currency;
  baseSymbol: string;
  baseLabel: string;
  usdRate: number; // 1 USD = usdRate * baseCurrency
  eurRate: number; // 1 EUR = eurRate * baseCurrency
  updatedAt?: number;
  notes?: string;
}

export function getActiveProfileOrFallback(
  platformSettings?: Partial<PlatformSettings> | null,
  explicitProfile?: CountryProfile | null
): CountryProfile {
  if (explicitProfile) return explicitProfile;
  if (platformSettings && (platformSettings.countryCode || platformSettings.countryConfig)) {
    return resolveActiveCountryProfile(platformSettings);
  }
  return getCachedActiveCountryProfile();
}

/**
 * Resuelve la moneda base activa de la plataforma (CUP en Cuba, DOP en RD, UYU en Uruguay, etc.).
 */
export function resolvePlatformBaseCurrency(
  platformSettings?: Partial<PlatformSettings> | null,
  explicitProfile?: CountryProfile | null
): Currency {
  const profile = getActiveProfileOrFallback(platformSettings, explicitProfile);
  if (isCubaProfile(profile)) return 'CUP';
  return profile.defaultCurrency || 'USD';
}

export function resolveCurrencySymbol(currency: Currency): string {
  return CURRENCY_METADATA[currency]?.symbol || '$';
}

/**
 * Resuelve el par de tasas USD y EUR respecto a la moneda base del país.
 * Garantiza valores positivos válidos en todo momento.
 */
export function resolvePlatformExchangeRates(
  platformSettings?: Partial<PlatformSettings> | null,
  explicitProfile?: CountryProfile | null
): ResolvedPlatformRates {
  const baseCurrency = resolvePlatformBaseCurrency(platformSettings, explicitProfile);
  const raw: Partial<PlatformExchangeRates> | undefined = platformSettings?.platformExchangeRates;
  const sameBase = !raw?.baseCurrency || raw.baseCurrency === baseCurrency;

  const fallbackUsd = DEFAULT_USD_RATE_BY_CURRENCY[baseCurrency] || 1;
  const fallbackEur = DEFAULT_EUR_RATE_BY_CURRENCY[baseCurrency] || 1;

  const rawUsd = sameBase ? Number(raw?.usdRate) : NaN;
  const rawEur = sameBase ? Number(raw?.eurRate) : NaN;

  const usdRate =
    baseCurrency === 'USD'
      ? 1
      : Number.isFinite(rawUsd) && rawUsd > 0
      ? rawUsd
      : fallbackUsd;

  const eurRate =
    baseCurrency === 'EUR'
      ? 1
      : Number.isFinite(rawEur) && rawEur > 0
      ? rawEur
      : fallbackEur;

  return {
    baseCurrency,
    baseSymbol: resolveCurrencySymbol(baseCurrency),
    baseLabel: CURRENCY_METADATA[baseCurrency]?.label || baseCurrency,
    usdRate,
    eurRate,
    updatedAt: raw?.updatedAt,
    notes: raw?.notes,
  };
}

/**
 * Devuelve la tasa de conversión de una moneda hacia la moneda base (1 unidad de `currency` = X baseCurrency).
 */
export function getRateToBase(currency: Currency, rates: Pick<ResolvedPlatformRates, 'baseCurrency' | 'usdRate' | 'eurRate'>): number {
  if (currency === rates.baseCurrency) return 1;
  if (currency === 'USD' || currency === 'ZELLE') return rates.usdRate > 0 ? rates.usdRate : 1;
  if (currency === 'EUR') return rates.eurRate > 0 ? rates.eurRate : 1;
  const baseInUsd = DEFAULT_USD_RATE_BY_CURRENCY[rates.baseCurrency] || 1;
  const fromInUsd = DEFAULT_USD_RATE_BY_CURRENCY[currency] || 1;
  return fromInUsd > 0 ? baseInUsd / fromInUsd : 1;
}

/**
 * Convierte un monto entre la moneda base, USD, EUR o ZELLE usando las tasas configuradas.
 */
export function convertPlatformCurrency(
  amount: number,
  fromCurrency: Currency,
  toCurrency: Currency,
  rates: Pick<ResolvedPlatformRates, 'baseCurrency' | 'usdRate' | 'eurRate'>
): number {
  const safe = Number(amount);
  if (!Number.isFinite(safe) || safe === 0) return 0;
  if (fromCurrency === toCurrency) return roundCurrencyAmount(safe, toCurrency);

  const amountInBase = safe * getRateToBase(fromCurrency, rates);
  const targetRate = getRateToBase(toCurrency, rates);
  if (!Number.isFinite(targetRate) || targetRate <= 0) return 0;
  return roundCurrencyAmount(amountInBase / targetRate, toCurrency);
}

export function roundCurrencyAmount(amount: number, currency: Currency): number {
  if (currency === 'CUP' || currency === 'COP' || currency === 'ARS' || currency === 'GYD') {
    return Math.round(amount);
  }
  return Math.round(amount * 100) / 100;
}

export function formatPlatformAmount(
  amount: number,
  currency: Currency,
  options?: { includeCode?: boolean; maximumFractionDigits?: number }
): string {
  const includeCode = options?.includeCode !== false;
  const sym = resolveCurrencySymbol(currency);
  const safe = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const isWhole = currency === 'CUP' || currency === 'COP' || currency === 'ARS' || currency === 'GYD';
  const formattedNum = safe.toLocaleString('es', {
    minimumFractionDigits: 0,
    maximumFractionDigits: options?.maximumFractionDigits ?? (isWhole ? 0 : 2),
  });
  const base = sym === '€' ? `${formattedNum}€` : `${sym}${formattedNum}`;
  return includeCode ? `${base} ${currency}` : base;
}

export function formatBaseCurrency(
  amount: number,
  platformSettings?: Partial<PlatformSettings> | null,
  explicitProfile?: CountryProfile | null,
  options?: { includeCode?: boolean }
): string {
  const baseCurrency = resolvePlatformBaseCurrency(platformSettings, explicitProfile);
  return formatPlatformAmount(amount, baseCurrency, options);
}

export function formatWithUsdEurEquivalents(
  amountBase: number,
  rates: ResolvedPlatformRates
): {
  base: string;
  usd: string;
  eur: string;
  amountUSD: number;
  amountEUR: number;
} {
  const amountUSD = convertPlatformCurrency(amountBase, rates.baseCurrency, 'USD', rates);
  const amountEUR = convertPlatformCurrency(amountBase, rates.baseCurrency, 'EUR', rates);
  return {
    base: formatPlatformAmount(amountBase, rates.baseCurrency),
    usd: formatPlatformAmount(amountUSD, 'USD'),
    eur: formatPlatformAmount(amountEUR, 'EUR'),
    amountUSD,
    amountEUR,
  };
}

/**
 * Sustituye etiquetas textuales "CUP" por la moneda base configurada fuera de Cuba.
 * En Cuba (CU) devuelve el texto sin cambios.
 */
export function localizeBaseCurrencyText(
  text: string,
  platformSettings?: Partial<PlatformSettings> | null,
  explicitProfile?: CountryProfile | null
): string {
  const base = resolvePlatformBaseCurrency(platformSettings, explicitProfile);
  if (base === 'CUP' || !text) return text;
  return text.replace(/\bCUP\b/g, base);
}

export interface ResolvedAdminUsdAccount {
  enabled: boolean;
  label: string;
  accountNumber: string;
  holderName: string;
  bankOrProvider: string;
  instructions: string;
  appliesToCurrencies: Currency[];
  allowedCountries: CountryCode[];
  isVisibleInCurrentCountry: boolean;
}

/**
 * Resuelve la cuenta USD directa del administrador para cobrar comisiones a tiendas que venden en USD o ZELLE.
 * En Cuba se identifica por defecto como "Tarjeta CLÁSICA (USD)".
 */
export function resolveAdminUsdCommissionAccount(
  platformSettings?: Partial<PlatformSettings> | null,
  explicitProfile?: CountryProfile | null
): ResolvedAdminUsdAccount {
  const profile = getActiveProfileOrFallback(platformSettings, explicitProfile);
  const isCuba = isCubaProfile(profile);
  const raw: Partial<AdminUsdCommissionAccount> | undefined = platformSettings?.adminUsdCommissionAccount;

  const defaultLabel = isCuba ? 'Tarjeta CLÁSICA (USD)' : 'Cuenta USD / Zelle (Administrador)';
  const allowedCountries = Array.isArray(raw?.allowedCountries)
    ? raw!.allowedCountries.filter((c): c is CountryCode => typeof c === 'string')
    : [];
  const appliesToCurrencies: Currency[] =
    Array.isArray(raw?.appliesToCurrencies) && raw!.appliesToCurrencies.length > 0
      ? raw!.appliesToCurrencies
      : ['USD', 'ZELLE'];

  const enabled = Boolean(raw?.enabled);
  const countryAllowed = allowedCountries.length === 0 || allowedCountries.includes(profile.code);

  return {
    enabled,
    label: raw?.label?.trim() || defaultLabel,
    accountNumber: raw?.accountNumber?.trim() || '',
    holderName: raw?.holderName?.trim() || '',
    bankOrProvider: raw?.bankOrProvider?.trim() || (isCuba ? 'Tarjeta CLÁSICA (USD) Cuba' : 'Cuenta USD / Zelle'),
    instructions:
      raw?.instructions?.trim() ||
      (isCuba
        ? 'Para tiendas con ventas en USD o ZELLE: liquida la comisión correspondiente en la Tarjeta CLÁSICA (USD) del administrador y comparte el comprobante.'
        : 'Para tiendas con ventas en USD o ZELLE: realiza el pago de la comisión en la cuenta USD del administrador y registra la referencia.'),
    appliesToCurrencies,
    allowedCountries,
    isVisibleInCurrentCountry: enabled && countryAllowed,
  };
}

/**
 * Detecta si una tienda opera o vende en USD o ZELLE.
 */
export function doesStoreOperateInUsdOrZelle(
  store?: Partial<Store> | null,
  products?: Array<Partial<Product>> | null,
  orders?: Array<Partial<Order>> | null,
  targetCurrencies: Currency[] = ['USD', 'ZELLE']
): boolean {
  const targetSet = new Set<string>(targetCurrencies.map((c) => String(c).toUpperCase()));
  if (store?.settings?.mainCurrency && targetSet.has(String(store.settings.mainCurrency).toUpperCase())) {
    return true;
  }
  if (
    Array.isArray(store?.settings?.enabledCurrencies) &&
    store!.settings!.enabledCurrencies!.some((c) => targetSet.has(String(c).toUpperCase()))
  ) {
    return true;
  }
  if (store?.settings?.zelleAccount && store.settings.zelleAccount.trim().length > 0 && targetSet.has('ZELLE')) {
    return true;
  }
  if (
    Array.isArray(store?.settings?.activePaymentMethods) &&
    store!.settings!.activePaymentMethods!.some((m) => String(m).toLowerCase() === 'zelle') &&
    targetSet.has('ZELLE')
  ) {
    return true;
  }
  if (Array.isArray(products) && products.some((p) => p?.currency && targetSet.has(String(p.currency).toUpperCase()))) {
    return true;
  }
  if (
    Array.isArray(orders) &&
    orders.some(
      (o) =>
        (o?.paymentCurrency && targetSet.has(String(o.paymentCurrency).toUpperCase())) ||
        (Array.isArray(o?.items) && o.items.some((i) => i?.currency && targetSet.has(String(i.currency).toUpperCase())))
    )
  ) {
    return true;
  }
  return false;
}
