import { Currency, StoreSettings } from '../types';
import { CURRENCY_METADATA, getCachedActiveCountryProfile, isCubaProfile } from '../config/countryProfiles';

export interface PaymentConversionOption {
  currency: Currency;
  label: string;
  rateToCUP: number; // how many CUP 1 unit of this currency equals
}

export const DEFAULT_STORE_RATES_VS_CUP: Record<string, number> = {
  CUP: 1,
  USD: 320,
  MLC: 270,
  EUR: 340,
  ZELLE: 320,
  DOP: 5.5,
  UYU: 8,
  MXN: 18,
  COP: 0.08,
  ARS: 0.35,
};

/**
 * Returns global payment currency options configured by a store.
 * Products remain strictly in their entry currency on Catalog & PDP;
 * this utility converts the order total only when a customer chooses an alternative global payment currency in Cart/Checkout.
 */
export function getStorePaymentCurrencyOptions(settings?: StoreSettings | null): PaymentConversionOption[] {
  const activeCountry = getCachedActiveCountryProfile();
  const isCuba = isCubaProfile(activeCountry);
  const rawRates = settings?.exchangeRates || {};
  const fallbackCurrencies: Currency[] = isCuba
    ? (['CUP', 'MLC', 'USD', 'ZELLE'] as Currency[])
    : [activeCountry.defaultCurrency, ...activeCountry.secondaryCurrencies];
  const enabled = settings?.enabledCurrencies && settings.enabledCurrencies.length > 0
    ? settings.enabledCurrencies
    : fallbackCurrencies;

  const baseCurrency: Currency = isCuba ? 'CUP' : activeCountry.defaultCurrency;

  const options: PaymentConversionOption[] = [
    {
      currency: baseCurrency,
      label: isCuba ? 'CUP (Moneda Local)' : CURRENCY_METADATA[baseCurrency]?.label || baseCurrency,
      rateToCUP: 1,
    },
  ];

  const candidateCurrencies = Array.from(
    new Set<Currency>(
      isCuba
        ? (['MLC', 'USD', 'EUR', 'ZELLE'] as Currency[])
        : [...activeCountry.secondaryCurrencies, 'USD', 'EUR']
    )
  ).filter((c) => c !== baseCurrency && !(activeCountry.hideMlcCurrency && c === 'MLC'));

  candidateCurrencies.forEach((curr) => {
    const rate = Number(rawRates[curr]) || DEFAULT_STORE_RATES_VS_CUP[curr] || 1;
    const isEnabled = enabled.includes(curr) || Number(rawRates[curr]) > 0;
    if (isEnabled && rate > 0) {
      options.push({
        currency: curr,
        label: curr === 'USD' && isCuba ? 'USD (Efectivo)' : CURRENCY_METADATA[curr]?.label || curr,
        rateToCUP: rate,
      });
    }
  });

  return options;
}

/**
 * Converts combined CUP and MLC order totals into a chosen preferred payment currency using store exchangeRates (vs CUP).
 */
export function calculateConvertedOrderTotal(params: {
  totalCUP: number;
  totalMLC: number;
  targetCurrency: Currency | 'NATIVE';
  settings?: StoreSettings | null;
}): {
  isConverted: boolean;
  paymentCurrency?: Currency;
  convertedTotal: number;
  appliedExchangeRate: number;
  mlcToCupRate: number;
} {
  const { totalCUP, totalMLC, targetCurrency, settings } = params;
  if (!targetCurrency || targetCurrency === 'NATIVE') {
    return {
      isConverted: false,
      convertedTotal: 0,
      appliedExchangeRate: 1,
      mlcToCupRate: Number(settings?.exchangeRates?.MLC) || DEFAULT_STORE_RATES_VS_CUP.MLC,
    };
  }

  const rates = settings?.exchangeRates || {};
  const mlcRate = Number(rates.MLC) > 0 ? Number(rates.MLC) : DEFAULT_STORE_RATES_VS_CUP.MLC;
  const targetRate =
    targetCurrency === 'CUP'
      ? 1
      : Number(rates[targetCurrency]) > 0
      ? Number(rates[targetCurrency])
      : DEFAULT_STORE_RATES_VS_CUP[targetCurrency] || 1;

  // Normalize entire order into CUP first, then divide by target currency rate
  const combinedCUP = (totalCUP || 0) + (totalMLC || 0) * mlcRate;
  const converted =
    targetCurrency === 'CUP'
      ? Math.round(combinedCUP)
      : Number((combinedCUP / targetRate).toFixed(2));

  return {
    isConverted: true,
    paymentCurrency: targetCurrency,
    convertedTotal: converted,
    appliedExchangeRate: targetRate,
    mlcToCupRate: mlcRate,
  };
}
