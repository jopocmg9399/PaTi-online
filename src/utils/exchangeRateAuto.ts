import { Currency } from '../types';

export const SUPPORTED_AUTO_FX_CURRENCIES = new Set<Currency>([
  'CUP',
  'DOP',
  'UYU',
  'MXN',
  'COP',
  'ARS',
  'GYD',
  'USD',
  'EUR',
]);

export interface LiveFxRateResult {
  baseCurrency: Currency;
  usdRate: number;
  eurRate: number;
  provider: string;
  fetchedAt: number;
  isOfficialReferenceOnly: boolean;
}

export function isCubaReferenceOnlyCurrency(currency: Currency): boolean {
  return currency === 'CUP';
}

export function roundRateForCurrency(value: number, currency: Currency): number {
  if (!Number.isFinite(value) || value <= 0) return 1;
  if (currency === 'CUP' || currency === 'COP' || currency === 'ARS' || currency === 'GYD') {
    return Math.round(value * 10) / 10;
  }
  return Math.round(value * 100) / 100;
}

/**
 * Calcula las tasas `1 USD -> baseCurrency` y `1 EUR -> baseCurrency`
 * a partir del mapa de tasas base USD devuelto por el proveedor externo.
 */
export function computeCrossRatesFromUsdMap(
  baseCurrency: Currency,
  usdRatesMap: Record<string, unknown>
): { usdRate: number; eurRate: number } | null {
  if (!usdRatesMap || typeof usdRatesMap !== 'object') return null;

  const usdToBase = baseCurrency === 'USD' ? 1 : Number(usdRatesMap[baseCurrency]);
  const usdToEur = Number(usdRatesMap.EUR);

  if (!Number.isFinite(usdToBase) || usdToBase <= 0) return null;
  if (!Number.isFinite(usdToEur) || usdToEur <= 0) return null;

  const eurToBase = baseCurrency === 'EUR' ? 1 : usdToBase / usdToEur;
  if (!Number.isFinite(eurToBase) || eurToBase <= 0) return null;

  return {
    usdRate: roundRateForCurrency(usdToBase, baseCurrency),
    eurRate: roundRateForCurrency(eurToBase, baseCurrency),
  };
}

/**
 * Valida que las tasas de cambio ingresadas sean números positivos finitos y razonables.
 */
export function validateExchangeRatePair(
  baseCurrency: Currency,
  rawUsdRate: unknown,
  rawEurRate: unknown
): { ok: true; usdRate: number; eurRate: number } | { ok: false; error: string } {
  const usdRate = baseCurrency === 'USD' ? 1 : Number(rawUsdRate);
  const eurRate = baseCurrency === 'EUR' ? 1 : Number(rawEurRate);

  if (!Number.isFinite(usdRate) || usdRate < 0.0001 || usdRate > 1_000_000) {
    return { ok: false, error: `La tasa USD → ${baseCurrency} no es válida.` };
  }
  if (!Number.isFinite(eurRate) || eurRate < 0.0001 || eurRate > 1_000_000) {
    return { ok: false, error: `La tasa EUR → ${baseCurrency} no es válida.` };
  }

  return {
    ok: true,
    usdRate: Math.round(usdRate * 10000) / 10000,
    eurRate: Math.round(eurRate * 10000) / 10000,
  };
}
