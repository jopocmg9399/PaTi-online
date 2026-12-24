import { Currency, ShareholderPayout, ShareholderProfile } from '../types';
import { ResolvedPlatformRates, convertPlatformCurrency, roundCurrencyAmount } from './platformCurrency';

export interface ShareholderSplitNormalized {
  subscriptionSharePercent: number;
  adminSubscriptionPercent: number;
  commissionSharePercent: number;
  adminCommissionPercent: number;
}

export interface ShareholderRevenueSummary {
  baseCurrency: Currency;
  grossSubscriptionsBase: number;
  grossCommissionsBase: number;
  totalGrossBase: number;
  shareholderSubscriptionCutBase: number;
  shareholderCommissionCutBase: number;
  shareholderTotalCutBase: number;
  adminSubscriptionCutBase: number;
  adminCommissionCutBase: number;
  adminTotalCutBase: number;
  paidShareholderToAdminBase: number;
  paidAdminToShareholderBase: number;
  netBalanceDueToAdminBase: number; // Positive => shareholder still owes admin externally
  netBalanceDueToAdminUSD: number;
  netBalanceDueToAdminEUR: number;
  adminTotalCutUSD: number;
  adminTotalCutEUR: number;
  shareholderTotalCutUSD: number;
  shareholderTotalCutEUR: number;
  totalGrossUSD: number;
  totalGrossEUR: number;
}

export function normalizeShareholderEmail(email?: string | null): string {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function clampSharePercent(value: unknown, fallback = 0): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(100, Math.round(n * 100) / 100));
}

export function normalizeShareholderSplit(
  subscriptionSharePercent: unknown,
  commissionSharePercent: unknown
): ShareholderSplitNormalized {
  const sub = clampSharePercent(subscriptionSharePercent, 0);
  const comm = clampSharePercent(commissionSharePercent, 0);
  return {
    subscriptionSharePercent: sub,
    adminSubscriptionPercent: Math.round((100 - sub) * 100) / 100,
    commissionSharePercent: comm,
    adminCommissionPercent: Math.round((100 - comm) * 100) / 100,
  };
}

/**
 * Valida enlaces de documentos de respaldo permitiendo solo HTTPS, HTTP o rutas internas /uploads/.
 */
export function validateSafeDocumentUrl(rawUrl?: string | null): { valid: boolean; url: string; reason?: string } {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return { valid: true, url: '' };
  if (trimmed.length > 2000) {
    return { valid: false, url: '', reason: 'La URL del documento es demasiado larga (máx. 2000 caracteres).' };
  }
  if (trimmed.startsWith('/uploads/')) {
    return { valid: true, url: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return { valid: true, url: parsed.toString() };
    }
    return { valid: false, url: '', reason: 'Solo se permiten enlaces http://, https:// o archivos subidos.' };
  } catch {
    return { valid: false, url: '', reason: 'El enlace del documento no tiene un formato URL válido.' };
  }
}

/**
 * Calcula el reparto de ingresos entre el accionista (quien aporta la cuenta bancaria receptora)
 * y el administrador de la plataforma, descontando los pagos externos registrados con respaldo.
 */
export function calculateShareholderRevenueSummary(params: {
  totalSubscriptionsBase: number;
  totalCommissionsBase: number;
  shareholder?: Partial<ShareholderProfile> | null;
  payouts?: Array<Partial<ShareholderPayout>> | null;
  rates: ResolvedPlatformRates;
}): ShareholderRevenueSummary {
  const { totalSubscriptionsBase, totalCommissionsBase, shareholder, payouts, rates } = params;
  const baseCurrency = rates.baseCurrency;

  const grossSub = Math.max(0, Number(totalSubscriptionsBase) || 0);
  const grossComm = Math.max(0, Number(totalCommissionsBase) || 0);
  const totalGrossBase = roundCurrencyAmount(grossSub + grossComm, baseCurrency);

  const split = normalizeShareholderSplit(
    shareholder?.subscriptionSharePercent ?? 0,
    shareholder?.commissionSharePercent ?? 0
  );

  const shareholderSubscriptionCutBase = roundCurrencyAmount(
    (grossSub * split.subscriptionSharePercent) / 100,
    baseCurrency
  );
  const shareholderCommissionCutBase = roundCurrencyAmount(
    (grossComm * split.commissionSharePercent) / 100,
    baseCurrency
  );
  const shareholderTotalCutBase = roundCurrencyAmount(
    shareholderSubscriptionCutBase + shareholderCommissionCutBase,
    baseCurrency
  );

  const adminSubscriptionCutBase = roundCurrencyAmount(grossSub - shareholderSubscriptionCutBase, baseCurrency);
  const adminCommissionCutBase = roundCurrencyAmount(grossComm - shareholderCommissionCutBase, baseCurrency);
  const adminTotalCutBase = roundCurrencyAmount(adminSubscriptionCutBase + adminCommissionCutBase, baseCurrency);

  const relevantPayouts = Array.isArray(payouts)
    ? payouts.filter((p) => !shareholder?.id || !p.shareholderId || p.shareholderId === shareholder.id)
    : [];

  let paidToAdminRaw = 0;
  let paidToShareholderRaw = 0;
  relevantPayouts.forEach((p) => {
    const pBase =
      typeof p.amountBase === 'number' && Number.isFinite(p.amountBase) && p.amountBase > 0
        ? p.baseCurrency && p.baseCurrency !== baseCurrency
          ? convertPlatformCurrency(p.amountBase, p.baseCurrency, baseCurrency, rates)
          : p.amountBase
        : 0;
    if (p.direction === 'admin_to_shareholder') {
      paidToShareholderRaw += pBase;
    } else {
      paidToAdminRaw += pBase;
    }
  });

  const paidShareholderToAdminBase = roundCurrencyAmount(paidToAdminRaw, baseCurrency);
  const paidAdminToShareholderBase = roundCurrencyAmount(paidToShareholderRaw, baseCurrency);

  // Cuando el accionista recauda todo en su cuenta bancaria, le adeuda al administrador su parte menos lo ya pagado externamente.
  const netBalanceDueToAdminBase = roundCurrencyAmount(
    adminTotalCutBase - paidShareholderToAdminBase + paidAdminToShareholderBase,
    baseCurrency
  );

  return {
    baseCurrency,
    grossSubscriptionsBase: roundCurrencyAmount(grossSub, baseCurrency),
    grossCommissionsBase: roundCurrencyAmount(grossComm, baseCurrency),
    totalGrossBase,
    shareholderSubscriptionCutBase,
    shareholderCommissionCutBase,
    shareholderTotalCutBase,
    adminSubscriptionCutBase,
    adminCommissionCutBase,
    adminTotalCutBase,
    paidShareholderToAdminBase,
    paidAdminToShareholderBase,
    netBalanceDueToAdminBase,
    netBalanceDueToAdminUSD: convertPlatformCurrency(netBalanceDueToAdminBase, baseCurrency, 'USD', rates),
    netBalanceDueToAdminEUR: convertPlatformCurrency(netBalanceDueToAdminBase, baseCurrency, 'EUR', rates),
    adminTotalCutUSD: convertPlatformCurrency(adminTotalCutBase, baseCurrency, 'USD', rates),
    adminTotalCutEUR: convertPlatformCurrency(adminTotalCutBase, baseCurrency, 'EUR', rates),
    shareholderTotalCutUSD: convertPlatformCurrency(shareholderTotalCutBase, baseCurrency, 'USD', rates),
    shareholderTotalCutEUR: convertPlatformCurrency(shareholderTotalCutBase, baseCurrency, 'EUR', rates),
    totalGrossUSD: convertPlatformCurrency(totalGrossBase, baseCurrency, 'USD', rates),
    totalGrossEUR: convertPlatformCurrency(totalGrossBase, baseCurrency, 'EUR', rates),
  };
}
