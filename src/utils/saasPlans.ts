import { PlatformSettings, SaasLaunchCampaign, SaasLaunchSchedule, SaasPlanPricingOverrides, Store } from '../types';
import { resolveActiveCountryProfile } from '../config/countryProfiles';
import {
  localizeBaseCurrencyText,
  resolveAdminUsdCommissionAccount,
  resolvePlatformBaseCurrency,
} from './platformCurrency';

export type SaasPlanId = 'trial' | 'fundador' | 'estandar' | 'pro' | 'diaspora';
export type SaasBillingCycle = 'monthly' | 'annual';
export type SaasPaymentMethod = 'transfermovil' | 'enzona' | 'zelle' | 'cash' | 'bank_transfer' | 'usd_card';

export type SaasFeatureKey =
  | 'core_store'
  | 'promotions'
  | 'product_creation'
  | 'wholesale_packaging'
  | 'protected_pricing'
  | 'finance_reports'
  | 'daily_closing'
  | 'thermal_printing'
  | 'inventory_control'
  | 'lots_consignment'
  | 'affiliates_network'
  | 'gps_dispatch'
  | 'ai_assistant';

export const DEFAULT_COMMISSION_MAX_DAYS = 10;
export const DEFAULT_COMMISSION_ALERT_THRESHOLD_CUP = 1000;

export interface SaasPlanDefinition {
  id: SaasPlanId;
  name: string;
  tagline: string;
  monthlyPriceCUP: number;
  annualPriceCUP: number;
  monthlyPriceUSD: number;
  annualPriceUSD: number;
  primaryCurrency: 'CUP' | 'USD';
  badge: string;
  highlighted?: boolean;
  isLimitedOffer?: boolean;
  isPermanent?: boolean;
  features: string[];
}

export const DEFAULT_FUNDADOR_OFFER_ENDS_AT = new Date('2027-01-31T23:59:59-05:00').getTime();
export const DEFAULT_FUNDADOR_BONUS_MONTHS = 3;
export const DEFAULT_LAUNCH_TRIAL_DAYS = 14;
export const DEFAULT_LAUNCH_FOUNDER_WINDOW_DAYS = 30;
export const DEFAULT_LAUNCH_FOUNDER_FIRST_PERIOD_MONTHS = 1;

export type LaunchPhase = 'scheduled' | 'trial_window' | 'founder_offer' | 'founder_bonus' | 'permanent';

export interface LaunchTimelineStage {
  id: 'trial' | 'founder_offer' | 'founder_bonus' | 'permanent';
  label: string;
  shortLabel: string;
  startAt: number;
  endAt: number | null;
  startDateStr: string;
  endDateStr: string | null;
  durationLabel: string;
  status: 'upcoming' | 'active' | 'completed';
  summary: string;
}

export interface ComputedLaunchSchedule {
  enabled: boolean;
  campaignName: string;
  startDate: string;
  trialDays: number;
  founderWindowDays: number;
  founderFirstPeriodMonths: number;
  founderBonusMonths: number;
  launchStartAt: number;
  trialStartsAt: number;
  trialEndsAt: number;
  founderOfferStartsAt: number;
  founderOfferEndsAt: number;
  founderFirstPeriodEndsAt: number;
  founderBonusStartsAt: number;
  founderBonusEndsAt: number;
  permanentStartsAt: number;
  phase: LaunchPhase;
  isUpcoming: boolean;
  isTrialWindowActive: boolean;
  isFounderOfferActive: boolean;
  isFounderBonusActive: boolean;
  isPermanentPhase: boolean;
  daysUntilStart: number;
  daysUntilTrialEnds: number;
  daysUntilOfferEnds: number;
  daysUntilBonusEnds: number;
  stages: LaunchTimelineStage[];
}

export function addCalendarMonths(baseTimestamp: number, months: number): number {
  const safeMonths = Math.max(0, Math.round(months));
  const d = new Date(baseTimestamp);
  d.setMonth(d.getMonth() + safeMonths);
  return d.getTime();
}

export function addCalendarDays(baseTimestamp: number, days: number): number {
  const safeDays = Math.round(days);
  const d = new Date(baseTimestamp);
  d.setDate(d.getDate() + safeDays);
  return d.getTime();
}

export function formatDateInputValue(ts: number): string {
  const d = new Date(ts);
  if (!Number.isFinite(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function parseLocalDateStart(dateStr?: string | null): number | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const trimmed = dateStr.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return null;
  const d = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null;
  return d.getTime();
}

function endOfLocalDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

function startOfLocalDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function formatLaunchDateEs(ts: number, long = false): string {
  try {
    return new Date(ts).toLocaleDateString(
      'es-ES',
      long
        ? { day: 'numeric', month: 'long', year: 'numeric' }
        : { day: '2-digit', month: '2-digit', year: 'numeric' }
    );
  } catch {
    return formatDateInputValue(ts);
  }
}

function sanitizeIntRange(raw: unknown, min: number, max: number, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function normalizeLaunchSchedule(
  raw?: SaasLaunchSchedule | null,
  fallbackBonusMonths: number = DEFAULT_FUNDADOR_BONUS_MONTHS,
  fallbackOfferEndsAt: number = DEFAULT_FUNDADOR_OFFER_ENDS_AT
): Required<SaasLaunchSchedule> {
  const parsedStart = parseLocalDateStart(raw?.startDate);
  const trialDays = sanitizeIntRange(raw?.trialDays, 1, 180, DEFAULT_LAUNCH_TRIAL_DAYS);
  const founderWindowDays = sanitizeIntRange(raw?.founderWindowDays, 1, 365, DEFAULT_LAUNCH_FOUNDER_WINDOW_DAYS);
  const founderFirstPeriodMonths = sanitizeIntRange(
    raw?.founderFirstPeriodMonths,
    1,
    12,
    DEFAULT_LAUNCH_FOUNDER_FIRST_PERIOD_MONTHS
  );
  const founderBonusMonths = sanitizeIntRange(raw?.founderBonusMonths, 0, 24, fallbackBonusMonths);

  // If no startDate is stored yet, derive a consistent start date backward from fallbackOfferEndsAt
  const derivedStartTs =
    parsedStart !== null
      ? parsedStart
      : startOfLocalDay(addCalendarDays(fallbackOfferEndsAt, -(trialDays + founderWindowDays - 1)));

  const campaignName =
    typeof raw?.campaignName === 'string' && raw.campaignName.trim()
      ? raw.campaignName.trim().slice(0, 80)
      : 'Lanzamiento Oficial';

  return {
    enabled: Boolean(raw?.enabled),
    campaignName,
    startDate: formatDateInputValue(derivedStartTs),
    trialDays,
    founderWindowDays,
    founderFirstPeriodMonths,
    founderBonusMonths,
    updatedAt: typeof raw?.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : Date.now(),
  };
}

export function normalizeLaunchCampaigns(raw?: SaasLaunchCampaign[] | null): SaasLaunchCampaign[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((c) => c && typeof c === 'object' && typeof c.id === 'string' && parseLocalDateStart(c.startDate) !== null)
    .slice(0, 20)
    .map((c) => ({
      id: String(c.id).slice(0, 64),
      name: String(c.name || 'Campaña de Lanzamiento').trim().slice(0, 80) || 'Campaña de Lanzamiento',
      startDate: String(c.startDate).trim(),
      trialDays: sanitizeIntRange(c.trialDays, 1, 180, DEFAULT_LAUNCH_TRIAL_DAYS),
      founderWindowDays: sanitizeIntRange(c.founderWindowDays, 1, 365, DEFAULT_LAUNCH_FOUNDER_WINDOW_DAYS),
      founderFirstPeriodMonths: sanitizeIntRange(
        c.founderFirstPeriodMonths,
        1,
        12,
        DEFAULT_LAUNCH_FOUNDER_FIRST_PERIOD_MONTHS
      ),
      founderBonusMonths: sanitizeIntRange(c.founderBonusMonths, 0, 24, DEFAULT_FUNDADOR_BONUS_MONTHS),
      ...(typeof c.fundadorMonthlyPriceCUP === 'number' ? { fundadorMonthlyPriceCUP: Math.max(0, Math.round(c.fundadorMonthlyPriceCUP)) } : {}),
      ...(typeof c.fundadorAnnualPriceCUP === 'number' ? { fundadorAnnualPriceCUP: Math.max(0, Math.round(c.fundadorAnnualPriceCUP)) } : {}),
      ...(typeof c.estandarMonthlyPriceCUP === 'number' ? { estandarMonthlyPriceCUP: Math.max(0, Math.round(c.estandarMonthlyPriceCUP)) } : {}),
      ...(typeof c.proMonthlyPriceCUP === 'number' ? { proMonthlyPriceCUP: Math.max(0, Math.round(c.proMonthlyPriceCUP)) } : {}),
      ...(typeof c.diasporaMonthlyPriceUSD === 'number' ? { diasporaMonthlyPriceUSD: Math.max(0, Math.round(c.diasporaMonthlyPriceUSD)) } : {}),
      status: c.status === 'active' || c.status === 'archived' ? c.status : 'scheduled',
      createdAt: typeof c.createdAt === 'number' && Number.isFinite(c.createdAt) ? c.createdAt : Date.now(),
      updatedAt: typeof c.updatedAt === 'number' && Number.isFinite(c.updatedAt) ? c.updatedAt : Date.now(),
    }));
}

export function computeLaunchSchedule(
  overrides?: SaasPlanPricingOverrides | null,
  nowMs: number = Date.now()
): ComputedLaunchSchedule {
  const rawBonus =
    overrides?.launchSchedule?.founderBonusMonths ??
    overrides?.fundador?.bonusMonths ??
    DEFAULT_FUNDADOR_BONUS_MONTHS;
  const rawOfferEnd = overrides?.fundador?.offerEndsAt || DEFAULT_FUNDADOR_OFFER_ENDS_AT;
  const sched = normalizeLaunchSchedule(overrides?.launchSchedule, rawBonus, rawOfferEnd);

  const launchStartAt = parseLocalDateStart(sched.startDate) ?? startOfLocalDay(nowMs);
  const trialStartsAt = launchStartAt;
  const trialEndsAt = endOfLocalDay(addCalendarDays(trialStartsAt, sched.trialDays - 1));
  const founderOfferStartsAt = startOfLocalDay(addCalendarDays(trialEndsAt, 1));
  const founderOfferEndsAt = endOfLocalDay(addCalendarDays(founderOfferStartsAt, sched.founderWindowDays - 1));
  const founderFirstPeriodEndsAt = endOfLocalDay(addCalendarMonths(founderOfferEndsAt, sched.founderFirstPeriodMonths));
  const founderBonusStartsAt = startOfLocalDay(addCalendarDays(founderOfferEndsAt, 1));
  const founderBonusEndsAt =
    sched.founderBonusMonths > 0
      ? endOfLocalDay(addCalendarMonths(founderOfferEndsAt, sched.founderBonusMonths))
      : founderOfferEndsAt;
  const permanentStartsAt = startOfLocalDay(addCalendarDays(founderBonusEndsAt, 1));

  const dayMs = 1000 * 60 * 60 * 24;
  const isUpcoming = nowMs < launchStartAt;
  const isTrialWindowActive = nowMs >= trialStartsAt && nowMs <= trialEndsAt;
  const isFounderOfferActive = nowMs > trialEndsAt && nowMs <= founderOfferEndsAt;
  const isFounderBonusActive =
    sched.founderBonusMonths > 0 && nowMs > founderOfferEndsAt && nowMs <= founderBonusEndsAt;
  const isPermanentPhase = nowMs > founderBonusEndsAt;

  const phase: LaunchPhase = isUpcoming
    ? 'scheduled'
    : isTrialWindowActive
    ? 'trial_window'
    : isFounderOfferActive
    ? 'founder_offer'
    : isFounderBonusActive
    ? 'founder_bonus'
    : 'permanent';

  const stageStatus = (startAt: number, endAt: number | null): 'upcoming' | 'active' | 'completed' => {
    if (nowMs < startAt) return 'upcoming';
    if (endAt !== null && nowMs > endAt) return 'completed';
    return 'active';
  };

  const stages: LaunchTimelineStage[] = [
    {
      id: 'trial',
      label: `Prueba Gratis (${sched.trialDays} días)`,
      shortLabel: `Prueba ${sched.trialDays}d`,
      startAt: trialStartsAt,
      endAt: trialEndsAt,
      startDateStr: formatLaunchDateEs(trialStartsAt),
      endDateStr: formatLaunchDateEs(trialEndsAt),
      durationLabel: `${sched.trialDays} días`,
      status: stageStatus(trialStartsAt, trialEndsAt),
      summary: 'Alta libre para probar el catálogo, carrito y pedidos por WhatsApp sin tarjeta.',
    },
    {
      id: 'founder_offer',
      label: `Oferta Plan Fundador (${sched.founderWindowDays} días)`,
      shortLabel: `Fundador ${sched.founderWindowDays}d`,
      startAt: founderOfferStartsAt,
      endAt: founderOfferEndsAt,
      startDateStr: formatLaunchDateEs(founderOfferStartsAt),
      endDateStr: formatLaunchDateEs(founderOfferEndsAt),
      durationLabel: `${sched.founderWindowDays} días`,
      status: stageStatus(founderOfferStartsAt, founderOfferEndsAt),
      summary: `Inscripción a tarifa preferencial Fundador (${sched.founderFirstPeriodMonths} mes${sched.founderFirstPeriodMonths === 1 ? '' : 'es'} inicial con todo Pro + IA).`,
    },
    {
      id: 'founder_bonus',
      label: `Bono Pro + IA a tarifa Estándar (${sched.founderBonusMonths} meses)`,
      shortLabel: `Bono +${sched.founderBonusMonths}m`,
      startAt: founderBonusStartsAt,
      endAt: founderBonusEndsAt,
      startDateStr: formatLaunchDateEs(founderBonusStartsAt),
      endDateStr: formatLaunchDateEs(founderBonusEndsAt),
      durationLabel: `${sched.founderBonusMonths} meses`,
      status: sched.founderBonusMonths > 0 ? stageStatus(founderBonusStartsAt, founderBonusEndsAt) : 'completed',
      summary: 'Al cerrar el lanzamiento, los Fundadores pagan tarifa Estándar y conservan funciones Pro + IA.',
    },
    {
      id: 'permanent',
      label: 'Planes Permanentes',
      shortLabel: 'Permanente',
      startAt: permanentStartsAt,
      endAt: null,
      startDateStr: formatLaunchDateEs(permanentStartsAt),
      endDateStr: null,
      durationLabel: 'Indefinido',
      status: stageStatus(permanentStartsAt, null),
      summary: 'Cada comercio elige libremente Estándar, Pro + IA o Diáspora a tarifa regular.',
    },
  ];

  return {
    enabled: sched.enabled,
    campaignName: sched.campaignName,
    startDate: sched.startDate,
    trialDays: sched.trialDays,
    founderWindowDays: sched.founderWindowDays,
    founderFirstPeriodMonths: sched.founderFirstPeriodMonths,
    founderBonusMonths: sched.founderBonusMonths,
    launchStartAt,
    trialStartsAt,
    trialEndsAt,
    founderOfferStartsAt,
    founderOfferEndsAt,
    founderFirstPeriodEndsAt,
    founderBonusStartsAt,
    founderBonusEndsAt,
    permanentStartsAt,
    phase,
    isUpcoming,
    isTrialWindowActive,
    isFounderOfferActive,
    isFounderBonusActive,
    isPermanentPhase,
    daysUntilStart: isUpcoming ? Math.max(1, Math.ceil((launchStartAt - nowMs) / dayMs)) : 0,
    daysUntilTrialEnds: nowMs <= trialEndsAt ? Math.max(0, Math.ceil((trialEndsAt - nowMs) / dayMs)) : 0,
    daysUntilOfferEnds: nowMs <= founderOfferEndsAt ? Math.max(0, Math.ceil((founderOfferEndsAt - nowMs) / dayMs)) : 0,
    daysUntilBonusEnds: nowMs <= founderBonusEndsAt ? Math.max(0, Math.ceil((founderBonusEndsAt - nowMs) / dayMs)) : 0,
    stages,
  };
}

export function applyLaunchScheduleToPricing(
  overrides: SaasPlanPricingOverrides | null | undefined,
  patch: Partial<SaasLaunchSchedule>
): SaasPlanPricingOverrides {
  const normalized = normalizeSaasPlanPricingOverrides(overrides);
  const mergedSchedule = normalizeLaunchSchedule(
    {
      ...normalized.launchSchedule,
      ...patch,
      updatedAt: Date.now(),
    },
    patch.founderBonusMonths ?? normalized.launchSchedule.founderBonusMonths ?? normalized.fundador.bonusMonths,
    normalized.fundador.offerEndsAt
  );
  const computed = computeLaunchSchedule({
    ...normalized,
    launchSchedule: mergedSchedule,
  });

  return {
    ...normalized,
    launchSchedule: mergedSchedule,
    fundador: {
      ...normalized.fundador,
      offerEndsAt: mergedSchedule.enabled ? computed.founderOfferEndsAt : normalized.fundador.offerEndsAt,
      bonusMonths: mergedSchedule.enabled ? mergedSchedule.founderBonusMonths : normalized.fundador.bonusMonths,
    },
  };
}

export function createLaunchCampaignSnapshot(
  overrides: SaasPlanPricingOverrides | null | undefined,
  name: string,
  status: 'scheduled' | 'active' | 'archived' = 'scheduled'
): SaasLaunchCampaign {
  const norm = normalizeSaasPlanPricingOverrides(overrides);
  const sched = norm.launchSchedule;
  return {
    id: `camp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim().slice(0, 80) || sched.campaignName || 'Nueva Campaña',
    startDate: sched.startDate,
    trialDays: sched.trialDays,
    founderWindowDays: sched.founderWindowDays,
    founderFirstPeriodMonths: sched.founderFirstPeriodMonths,
    founderBonusMonths: sched.founderBonusMonths,
    fundadorMonthlyPriceCUP: norm.fundador.monthlyPriceCUP,
    fundadorAnnualPriceCUP: norm.fundador.annualPriceCUP,
    estandarMonthlyPriceCUP: norm.estandar.monthlyPriceCUP,
    proMonthlyPriceCUP: norm.pro.monthlyPriceCUP,
    diasporaMonthlyPriceUSD: norm.diaspora.monthlyPriceUSD,
    status,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export const DEFAULT_SAAS_PLAN_PRICING: Required<{
  fundador: {
    monthlyPriceCUP: number;
    annualPriceCUP: number;
    offerEnabled: boolean;
    offerEndsAt: number;
    bonusMonths: number;
  };
  estandar: { monthlyPriceCUP: number; annualPriceCUP: number };
  pro: { monthlyPriceCUP: number; annualPriceCUP: number };
  diaspora: { monthlyPriceUSD: number; annualPriceUSD: number };
}> = {
  fundador: {
    monthlyPriceCUP: 1900,
    annualPriceCUP: 19000,
    offerEnabled: true,
    offerEndsAt: DEFAULT_FUNDADOR_OFFER_ENDS_AT,
    bonusMonths: DEFAULT_FUNDADOR_BONUS_MONTHS,
  },
  estandar: { monthlyPriceCUP: 2500, annualPriceCUP: 25000 },
  pro: { monthlyPriceCUP: 4500, annualPriceCUP: 45000 },
  diaspora: { monthlyPriceUSD: 9, annualPriceUSD: 90 },
};

export const SAAS_PLANS: SaasPlanDefinition[] = [
  {
    id: 'trial',
    name: 'Prueba Gratis',
    tagline: '14 días para validar tu catálogo',
    monthlyPriceCUP: 0,
    annualPriceCUP: 0,
    monthlyPriceUSD: 0,
    annualPriceUSD: 0,
    primaryCurrency: 'CUP',
    badge: 'Sin Tarjeta',
    isPermanent: true,
    features: [
      'Hasta 3 tiendas de prueba con productos demo',
      'Enlace directo listo para compartir por WhatsApp',
      'Carrito inteligente con cálculo automático en CUP/MLC/USD',
      'Modo Ahorro de Datos y catálogo visible sin internet',
    ],
  },
  {
    id: 'fundador',
    name: 'Plan Fundador',
    tagline: 'Oferta limitada: Pro + IA hoy y +3 meses extra al cerrar',
    monthlyPriceCUP: DEFAULT_SAAS_PLAN_PRICING.fundador.monthlyPriceCUP,
    annualPriceCUP: DEFAULT_SAAS_PLAN_PRICING.fundador.annualPriceCUP,
    monthlyPriceUSD: 0,
    annualPriceUSD: 0,
    primaryCurrency: 'CUP',
    badge: 'Oferta Pro + 3m Extra',
    highlighted: true,
    isLimitedOffer: true,
    features: [
      'Incluye TODAS las funciones Pro + IA desde el primer día',
      'Al terminar la oferta: mantienes pago como Plan Estándar y sigues como Pro + IA por 3 meses adicionales',
      'Margen Protegido, Inventario, Cierre Diario y Tickets 58/80mm',
      'Lotes/consignación, red de afiliados, despacho GPS y Asistente IA',
      'Precio fundador exclusivo en CUP (Transfermóvil o EnZona)',
    ],
  },
  {
    id: 'estandar',
    name: 'Plan Estándar',
    tagline: 'Operación comercial diaria permanente',
    monthlyPriceCUP: DEFAULT_SAAS_PLAN_PRICING.estandar.monthlyPriceCUP,
    annualPriceCUP: DEFAULT_SAAS_PLAN_PRICING.estandar.annualPriceCUP,
    monthlyPriceUSD: 0,
    annualPriceUSD: 0,
    primaryCurrency: 'CUP',
    badge: 'Permanente Cuba',
    isPermanent: true,
    features: [
      'Catálogo ilimitado con precios por escala y empaques (cajas/sacos)',
      'Motor de Margen Protegido (piso y precio tope anti-pérdida)',
      'Control de inventario, alertas de stock bajo, finanzas y cierre diario',
      'Tickets térmicos Bluetooth/USB 58mm/80mm y facturas PDF',
      'Pago exclusivo en CUP vía Transfermóvil o EnZona',
    ],
  },
  {
    id: 'pro',
    name: 'Plan Pro + IA',
    tagline: 'Mayoristas, distribución y agentes IA',
    monthlyPriceCUP: DEFAULT_SAAS_PLAN_PRICING.pro.monthlyPriceCUP,
    annualPriceCUP: DEFAULT_SAAS_PLAN_PRICING.pro.annualPriceCUP,
    monthlyPriceUSD: 0,
    annualPriceUSD: 0,
    primaryCurrency: 'CUP',
    badge: 'Máximo Control',
    isPermanent: true,
    features: [
      'Todo lo incluido en el Plan Estándar',
      'Lotes de inventario, fletes prorrateados y consignación',
      'Red de afiliados/vendedores y despacho con GPS por km',
      'Asistente IA de precios mayoristas, combos y marketing',
      'Indexación automática para asistentes IA (UCP / MCP / JSON-LD)',
    ],
  },
  {
    id: 'diaspora',
    name: 'Plan Diáspora',
    tagline: 'Tarifa internacional desde el exterior (Pro + IA)',
    monthlyPriceCUP: 0,
    annualPriceCUP: 0,
    monthlyPriceUSD: DEFAULT_SAAS_PLAN_PRICING.diaspora.monthlyPriceUSD,
    annualPriceUSD: DEFAULT_SAAS_PLAN_PRICING.diaspora.annualPriceUSD,
    primaryCurrency: 'USD',
    badge: 'Tarifa Internacional · Zelle',
    isPermanent: true,
    features: [
      'Tarifa internacional exclusiva para activar o patrocinar desde el exterior vía Zelle',
      'Todas las capacidades Pro + IA para tu negocio en Cuba',
      'Supervisión remota de inventario, cierre de caja y márgenes',
      'Soporte prioritario directo para tu equipo administrador en Cuba',
    ],
  },
];

function sanitizePositivePrice(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
}

function sanitizeOfferTimestamp(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
}

function sanitizeBonusMonths(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n <= 24 ? Math.round(n) : fallback;
}

export function normalizeSaasPlanPricingOverrides(
  overrides?: SaasPlanPricingOverrides | null
): Required<{
  fundador: {
    monthlyPriceCUP: number;
    annualPriceCUP: number;
    offerEnabled: boolean;
    offerEndsAt: number;
    bonusMonths: number;
  };
  estandar: { monthlyPriceCUP: number; annualPriceCUP: number };
  pro: { monthlyPriceCUP: number; annualPriceCUP: number };
  diaspora: { enabled?: boolean; monthlyPriceUSD: number; annualPriceUSD: number };
  launchSchedule: Required<SaasLaunchSchedule>;
  launchCampaigns: SaasLaunchCampaign[];
}> {
  const bonusMonths = sanitizeBonusMonths(
    overrides?.fundador?.bonusMonths,
    DEFAULT_SAAS_PLAN_PRICING.fundador.bonusMonths
  );
  const rawOfferEndsAt = sanitizeOfferTimestamp(
    overrides?.fundador?.offerEndsAt,
    DEFAULT_SAAS_PLAN_PRICING.fundador.offerEndsAt
  );
  const launchSchedule = normalizeLaunchSchedule(overrides?.launchSchedule, bonusMonths, rawOfferEndsAt);

  // When programmable schedule is enabled, keep fundador.offerEndsAt and bonusMonths synchronized automatically
  const syncedOfferEndsAt = launchSchedule.enabled
    ? computeLaunchSchedule({
        fundador: { offerEndsAt: rawOfferEndsAt, bonusMonths: launchSchedule.founderBonusMonths },
        launchSchedule,
      }).founderOfferEndsAt
    : rawOfferEndsAt;
  const syncedBonusMonths = launchSchedule.enabled ? launchSchedule.founderBonusMonths : bonusMonths;

  return {
    fundador: {
      monthlyPriceCUP: sanitizePositivePrice(
        overrides?.fundador?.monthlyPriceCUP,
        DEFAULT_SAAS_PLAN_PRICING.fundador.monthlyPriceCUP
      ),
      annualPriceCUP: sanitizePositivePrice(
        overrides?.fundador?.annualPriceCUP,
        DEFAULT_SAAS_PLAN_PRICING.fundador.annualPriceCUP
      ),
      offerEnabled: overrides?.fundador?.offerEnabled !== false,
      offerEndsAt: syncedOfferEndsAt,
      bonusMonths: syncedBonusMonths,
    },
    estandar: {
      monthlyPriceCUP: sanitizePositivePrice(
        overrides?.estandar?.monthlyPriceCUP,
        DEFAULT_SAAS_PLAN_PRICING.estandar.monthlyPriceCUP
      ),
      annualPriceCUP: sanitizePositivePrice(
        overrides?.estandar?.annualPriceCUP,
        DEFAULT_SAAS_PLAN_PRICING.estandar.annualPriceCUP
      ),
    },
    pro: {
      monthlyPriceCUP: sanitizePositivePrice(
        overrides?.pro?.monthlyPriceCUP,
        DEFAULT_SAAS_PLAN_PRICING.pro.monthlyPriceCUP
      ),
      annualPriceCUP: sanitizePositivePrice(
        overrides?.pro?.annualPriceCUP,
        DEFAULT_SAAS_PLAN_PRICING.pro.annualPriceCUP
      ),
    },
    diaspora: {
      ...(typeof overrides?.diaspora?.enabled === 'boolean'
        ? { enabled: overrides.diaspora.enabled }
        : {}),
      monthlyPriceUSD: sanitizePositivePrice(
        overrides?.diaspora?.monthlyPriceUSD,
        DEFAULT_SAAS_PLAN_PRICING.diaspora.monthlyPriceUSD
      ),
      annualPriceUSD: sanitizePositivePrice(
        overrides?.diaspora?.annualPriceUSD,
        DEFAULT_SAAS_PLAN_PRICING.diaspora.annualPriceUSD
      ),
    },
    launchSchedule,
    launchCampaigns: normalizeLaunchCampaigns(overrides?.launchCampaigns),
  };
}

export function getFundadorOfferStatus(
  overrides?: SaasPlanPricingOverrides | null,
  nowMs: number = Date.now()
) {
  const norm = normalizeSaasPlanPricingOverrides(overrides);
  const offerEnabled = norm.fundador.offerEnabled !== false;
  const schedule = computeLaunchSchedule(norm, nowMs);
  const useSchedule = norm.launchSchedule.enabled;

  const endsAt = useSchedule ? schedule.founderOfferEndsAt : norm.fundador.offerEndsAt || DEFAULT_FUNDADOR_OFFER_ENDS_AT;
  const bonusMonths = useSchedule ? schedule.founderBonusMonths : norm.fundador.bonusMonths ?? DEFAULT_FUNDADOR_BONUS_MONTHS;
  const bonusEndsAt = useSchedule ? schedule.founderBonusEndsAt : addCalendarMonths(endsAt, bonusMonths);

  const isUpcoming = useSchedule && offerEnabled && schedule.isUpcoming;
  const isExpired = !offerEnabled || (!isUpcoming && endsAt <= nowMs);
  const isAvailable = offerEnabled && !isUpcoming && !isExpired;
  const daysRemaining = isAvailable
    ? Math.max(0, Math.ceil((endsAt - nowMs) / (1000 * 60 * 60 * 24)))
    : 0;

  return {
    offerEnabled,
    startsAt: useSchedule ? schedule.launchStartAt : null,
    trialEndsAt: useSchedule ? schedule.trialEndsAt : null,
    trialDays: useSchedule ? schedule.trialDays : DEFAULT_LAUNCH_TRIAL_DAYS,
    endsAt,
    bonusMonths,
    bonusEndsAt,
    phase: useSchedule ? schedule.phase : isExpired ? 'permanent' : 'founder_offer',
    isUpcoming,
    daysUntilStart: isUpcoming ? schedule.daysUntilStart : 0,
    isExpired,
    isAvailable,
    daysRemaining,
    campaignName: norm.launchSchedule.campaignName,
    scheduleEnabled: useSchedule,
    startsAtDateStr: formatLaunchDateEs(schedule.launchStartAt),
    trialEndsAtDateStr: formatLaunchDateEs(schedule.trialEndsAt),
    endsAtDateStr: formatLaunchDateEs(endsAt),
    bonusEndsAtDateStr: formatLaunchDateEs(bonusEndsAt),
    permanentStartsAtDateStr: formatLaunchDateEs(schedule.permanentStartsAt),
    schedule,
  };
}

export function isStoreFounderMember(store?: Partial<Store> | null): boolean {
  if (!store) return false;
  if (store.founderLegacy) return true;
  if (store.subscriptionPlan === 'fundador') return true;
  if (
    Array.isArray(store.subscriptionHistory) &&
    store.subscriptionHistory.some(
      (entry) => entry?.planId === 'fundador' && (entry.action === 'approved' || entry.action === 'assigned')
    )
  ) {
    return true;
  }
  return false;
}

export function isDiasporaPlanEnabled(
  overrides?: SaasPlanPricingOverrides | null,
  platformSettings?: Partial<PlatformSettings> | null
): boolean {
  if (typeof overrides?.diaspora?.enabled === 'boolean') {
    return overrides.diaspora.enabled;
  }
  if (typeof platformSettings?.saasPlanPricing?.diaspora?.enabled === 'boolean') {
    return platformSettings.saasPlanPricing.diaspora.enabled;
  }
  const profile = resolveActiveCountryProfile(platformSettings);
  return profile.code === 'CU';
}

export function getSaasPlans(
  overrides?: SaasPlanPricingOverrides | null,
  platformSettings?: Partial<PlatformSettings> | null
): SaasPlanDefinition[] {
  const norm = normalizeSaasPlanPricingOverrides(overrides);
  const bonusMonths = norm.fundador.bonusMonths;
  const profile = resolveActiveCountryProfile(platformSettings);
  const isCuba = profile.code === 'CU';
  const diasporaEnabled = isDiasporaPlanEnabled(overrides, platformSettings);
  const baseCur = resolvePlatformBaseCurrency(platformSettings, profile);
  const paymentNote = isCuba
    ? 'Transfermóvil o EnZona'
    : profile.paymentLabels.transferSubtitle || 'Transferencia Bancaria';

  const localizeFeature = (text: string) => {
    let out = localizeBaseCurrencyText(text, platformSettings, profile);
    if (!isCuba) {
      out = out
        .replace(/Transfermóvil o EnZona/g, paymentNote)
        .replace(/en Cuba/g, `en ${profile.name}`)
        .replace(/Permanente Cuba/g, `Permanente ${profile.name}`);
    }
    return out;
  };

  return SAAS_PLANS.filter((plan) => plan.id !== 'diaspora' || diasporaEnabled).map((plan) => {
    if (plan.id === 'fundador') {
      return {
        ...plan,
        tagline: `Oferta límite: Pro + IA hoy y +${bonusMonths} meses extra al cerrar`,
        badge: `Oferta Pro + ${bonusMonths}m`,
        monthlyPriceCUP: norm.fundador.monthlyPriceCUP,
        annualPriceCUP: norm.fundador.annualPriceCUP,
        features: [
          'Incluye TODAS las funciones Pro + IA desde el primer día',
          `Al terminar la oferta: mantienes pago como Plan Estándar y sigues como Pro + IA por ${bonusMonths} meses adicionales`,
          'Margen Protegido, Inventario, Cierre Diario y Tickets 58/80mm',
          'Lotes/consignación, red de afiliados, despacho GPS y Asistente IA',
          `Precio fundador preferencial en ${baseCur} (${paymentNote})`,
        ],
      };
    }
    if (plan.id === 'estandar') {
      return {
        ...plan,
        badge: isCuba ? plan.badge : `Permanente ${profile.name}`,
        monthlyPriceCUP: norm.estandar.monthlyPriceCUP,
        annualPriceCUP: norm.estandar.annualPriceCUP,
        features: plan.features.map(localizeFeature),
      };
    }
    if (plan.id === 'pro') {
      return {
        ...plan,
        monthlyPriceCUP: norm.pro.monthlyPriceCUP,
        annualPriceCUP: norm.pro.annualPriceCUP,
        features: plan.features.map(localizeFeature),
      };
    }
    if (plan.id === 'diaspora') {
      return {
        ...plan,
        monthlyPriceCUP: 0,
        annualPriceCUP: 0,
        monthlyPriceUSD: norm.diaspora.monthlyPriceUSD,
        annualPriceUSD: norm.diaspora.annualPriceUSD,
        features: plan.features.map(localizeFeature),
      };
    }
    if (plan.id === 'trial') {
      const trialDays = norm.launchSchedule.enabled ? norm.launchSchedule.trialDays : DEFAULT_LAUNCH_TRIAL_DAYS;
      return {
        ...plan,
        tagline: `${trialDays} días para validar tu catálogo`,
        features: plan.features.map(localizeFeature),
      };
    }
    return {
      ...plan,
      features: plan.features.map(localizeFeature),
    };
  });
}

export function getSaasPlanById(
  planId?: string | null,
  overrides?: SaasPlanPricingOverrides | null
): SaasPlanDefinition {
  const list = getSaasPlans(overrides);
  return list.find((p) => p.id === planId) || list[0];
}

export function computeSaasPlanAmount(
  planId: SaasPlanId,
  cycle: SaasBillingCycle,
  overrides?: SaasPlanPricingOverrides | null,
  discountPercent?: number | null
) {
  const plan = getSaasPlanById(planId, overrides);
  const rawDiscount = Number(discountPercent ?? 0);
  const safeDiscount = Number.isFinite(rawDiscount)
    ? Math.max(0, Math.min(100, Math.round(rawDiscount)))
    : 0;
  const factor = (100 - safeDiscount) / 100;

  const basePriceCUP =
    plan.primaryCurrency === 'CUP'
      ? cycle === 'annual'
        ? plan.annualPriceCUP
        : plan.monthlyPriceCUP
      : 0;
  const basePriceUSD =
    plan.primaryCurrency === 'USD'
      ? cycle === 'annual'
        ? plan.annualPriceUSD
        : plan.monthlyPriceUSD
      : 0;

  const priceCUP = Math.max(0, Math.round(basePriceCUP * factor));
  const priceUSD = Math.max(0, Math.round(basePriceUSD * factor * 100) / 100);

  return {
    plan,
    basePriceCUP,
    basePriceUSD,
    discountPercent: safeDiscount,
    priceCUP,
    priceUSD,
    durationDays: cycle === 'annual' ? 365 : 30,
  };
}

export function getEffectiveStorePlanSummary(
  store?: Partial<Store> | null,
  overrides?: SaasPlanPricingOverrides | null
) {
  const now = Date.now();
  const planId: SaasPlanId =
    (store?.subscriptionPlan as SaasPlanId) || (store?.isTrial ? 'trial' : 'trial');
  const plan = getSaasPlanById(planId, overrides);
  const fundadorOffer = getFundadorOfferStatus(overrides);
  const hasPendingPayment = Boolean(store?.subscriptionPaymentPending?.reference);
  const expiresAt =
    typeof store?.subscriptionExpiresAt === 'number'
      ? store.subscriptionExpiresAt
      : typeof store?.trialEndsAt === 'number'
      ? store.trialEndsAt
      : null;

  const daysRemaining = expiresAt
    ? Math.max(0, Math.ceil((expiresAt - now) / (1000 * 60 * 60 * 24)))
    : null;

  const planGraceUntil =
    typeof store?.planGraceUntil === 'number' && store.planGraceUntil > 0
      ? store.planGraceUntil
      : null;
  const hasActiveGrace = Boolean(planGraceUntil && planGraceUntil > now);
  const graceDaysRemaining =
    hasActiveGrace && planGraceUntil
      ? Math.max(0, Math.ceil((planGraceUntil - now) / (1000 * 60 * 60 * 24)))
      : 0;
  const planGraceReason = store?.planGraceReason ? String(store.planGraceReason).trim() : '';
  const rawDiscount = Number(store?.planDiscountPercent ?? 0);
  const planDiscountPercent = Number.isFinite(rawDiscount)
    ? Math.max(0, Math.min(100, Math.round(rawDiscount)))
    : 0;
  const planConcessionNote = store?.planConcessionNote ? String(store.planConcessionNote).trim() : '';

  const isPaidPlan = planId !== 'trial';
  let status = store?.subscriptionStatus || (isPaidPlan ? 'active' : 'trial');

  if (expiresAt && expiresAt < now && !hasPendingPayment && !hasActiveGrace && status !== 'active') {
    status = 'expired';
  }
  if (expiresAt && expiresAt < now && !hasActiveGrace && status === 'active' && isPaidPlan) {
    status = 'past_due';
  }

  const isExpired = !hasActiveGrace && (status === 'expired' || status === 'past_due');
  const founderMember = isStoreFounderMember(store);
  const storedBonusEndsAt =
    typeof store?.founderProBonusEndsAt === 'number' && store.founderProBonusEndsAt > 0
      ? store.founderProBonusEndsAt
      : null;
  const effectiveFounderProBonusEndsAt = founderMember
    ? storedBonusEndsAt
      ? Math.max(storedBonusEndsAt, fundadorOffer.bonusEndsAt)
      : fundadorOffer.bonusEndsAt
    : null;

  const isFounderProBonusActive = Boolean(
    founderMember &&
      !isExpired &&
      isPaidPlan &&
      (planId === 'fundador' || planId === 'estandar') &&
      effectiveFounderProBonusEndsAt &&
      now < effectiveFounderProBonusEndsAt
  );

  const founderBonusDaysRemaining =
    isFounderProBonusActive && effectiveFounderProBonusEndsAt
      ? Math.max(0, Math.ceil((effectiveFounderProBonusEndsAt - now) / (1000 * 60 * 60 * 24)))
      : 0;

  const isPayingAsEstandarPostFounder = Boolean(
    founderMember && fundadorOffer.isExpired && (planId === 'fundador' || planId === 'estandar')
  );

  const latestSubHistory =
    Array.isArray(store?.subscriptionHistory) && store.subscriptionHistory.length > 0
      ? store.subscriptionHistory[0]
      : null;
  const lastRejectedEntry =
    !hasPendingPayment && latestSubHistory?.action === 'rejected' ? latestSubHistory : null;

  let statusLabel = 'Prueba Activa';
  let badgeTone: 'emerald' | 'amber' | 'rose' | 'indigo' = 'indigo';

  if (hasPendingPayment) {
    statusLabel = 'Pago Por Verificar';
    badgeTone = 'amber';
  } else if (hasActiveGrace && expiresAt && expiresAt < now) {
    statusLabel = `Prórroga Activa (${graceDaysRemaining}d)`;
    badgeTone = 'amber';
  } else if (status === 'active' && isPaidPlan) {
    if (isFounderProBonusActive && (fundadorOffer.isExpired || planId === 'estandar')) {
      statusLabel = `Estándar · Pro+IA Fundador (${fundadorOffer.bonusMonths}m)`;
    } else {
      statusLabel = `${plan.name} Activo`;
    }
    badgeTone = 'emerald';
  } else if (status === 'past_due') {
    statusLabel = 'Renovación Pendiente';
    badgeTone = 'rose';
  } else if (status === 'expired') {
    statusLabel = 'Prueba Vencida';
    badgeTone = 'rose';
  } else if (isPaidPlan) {
    statusLabel = plan.name;
    badgeTone = 'emerald';
  } else {
    statusLabel = 'Prueba 14 Días';
    badgeTone = daysRemaining !== null && daysRemaining <= 3 ? 'amber' : 'indigo';
  }

  return {
    planId,
    plan,
    status,
    statusLabel,
    badgeTone,
    expiresAt,
    daysRemaining,
    hasPendingPayment,
    isPaidPlan,
    isExpiringSoon: (daysRemaining !== null && daysRemaining <= 5) || (hasActiveGrace && graceDaysRemaining <= 3),
    isExpired,
    hasActiveGrace,
    planGraceUntil,
    planGraceUntilDateStr: planGraceUntil ? new Date(planGraceUntil).toLocaleDateString('es-CU') : null,
    graceDaysRemaining,
    planGraceReason,
    planDiscountPercent,
    planConcessionNote,
    lastRejectedEntry,
    isFounderMember: founderMember,
    founderProBonusEndsAt: effectiveFounderProBonusEndsAt,
    founderProBonusEndsAtDateStr: effectiveFounderProBonusEndsAt
      ? new Date(effectiveFounderProBonusEndsAt).toLocaleDateString('es-CU')
      : null,
    isFounderProBonusActive,
    founderBonusDaysRemaining,
    isPayingAsEstandarPostFounder,
  };
}

export interface SaasFeatureAccessResult {
  allowed: boolean;
  requiredPlanId: SaasPlanId;
  requiredPlanLabel: string;
  reason: string;
}

const ESTANDAR_FEATURES = new Set<SaasFeatureKey>([
  'wholesale_packaging',
  'protected_pricing',
  'finance_reports',
  'daily_closing',
  'thermal_printing',
  'inventory_control',
]);

const PRO_FEATURES = new Set<SaasFeatureKey>([
  'lots_consignment',
  'affiliates_network',
  'gps_dispatch',
  'ai_assistant',
]);

export function getPlanFeatureAccess(
  store: Partial<Store> | null | undefined,
  featureKey: SaasFeatureKey = 'core_store',
  isPlatformAdminBypass: boolean = false,
  overrides?: SaasPlanPricingOverrides | null
): SaasFeatureAccessResult {
  if (isPlatformAdminBypass) {
    return { allowed: true, requiredPlanId: 'trial', requiredPlanLabel: 'Admin', reason: '' };
  }

  if (featureKey === 'core_store' || featureKey === 'promotions') {
    return { allowed: true, requiredPlanId: 'trial', requiredPlanLabel: 'Prueba Gratis', reason: '' };
  }

  const summary = getEffectiveStorePlanSummary(store, overrides);
  // Plan Fundador incluye Pro+IA durante el lanzamiento y mantiene Pro+IA por 3 meses adicionales tras terminar mientras pague como Estándar
  const hasProTierFeatures =
    summary.planId === 'fundador' ||
    summary.planId === 'pro' ||
    summary.planId === 'diaspora' ||
    summary.isFounderProBonusActive;
  const hasEstandarOrHigher = summary.planId === 'estandar' || hasProTierFeatures;

  // Si la suscripción o prueba venció (y no hay prórroga activa), las funciones pagas requieren renovación
  if (summary.isExpired) {
    const reqPlan: SaasPlanId = PRO_FEATURES.has(featureKey) ? 'pro' : 'estandar';
    return {
      allowed: false,
      requiredPlanId: reqPlan,
      requiredPlanLabel: reqPlan === 'pro' ? 'Pro + IA / Diáspora' : 'Plan Estándar',
      reason: `Tu ${summary.isPaidPlan ? 'plan' : 'prueba de 14 días'} ha vencido. Renueva tu suscripción para continuar usando esta herramienta.`,
    };
  }

  if (ESTANDAR_FEATURES.has(featureKey)) {
    if (hasEstandarOrHigher) {
      return { allowed: true, requiredPlanId: 'estandar', requiredPlanLabel: 'Plan Estándar', reason: '' };
    }
    return {
      allowed: false,
      requiredPlanId: 'estandar',
      requiredPlanLabel: 'Plan Estándar',
      reason: 'Esta herramienta profesional forma parte del Plan Estándar en adelante (Margen Protegido, Inventario, Cierre Diario, Finanzas y Tickets 58/80mm).',
    };
  }

  if (PRO_FEATURES.has(featureKey)) {
    if (hasProTierFeatures) {
      return { allowed: true, requiredPlanId: 'pro', requiredPlanLabel: 'Pro + IA', reason: '' };
    }
    return {
      allowed: false,
      requiredPlanId: 'pro',
      requiredPlanLabel: 'Plan Pro + IA',
      reason: 'Esta función avanzada (Lotes/Consignación, Afiliados, Despacho GPS y Asistente IA) está incluida en Plan Pro + IA, Plan Diáspora y en la oferta limitada del Plan Fundador (+3 meses extra al cerrar).',
    };
  }

  return { allowed: true, requiredPlanId: 'trial', requiredPlanLabel: 'Prueba Gratis', reason: '' };
}

/**
 * Caso 1 (Política PaTí):
 * Si el plan o prueba venció (y no existe prórroga activa ni bypass de plataforma),
 * se permite seguir vendiendo al público con el stock existente, pero queda bloqueado
 * dar de alta nuevos productos o ingresar más inventario.
 */
export function getStoreInventoryIntakeAccess(
  store: Partial<Store> | null | undefined,
  isPlatformAdminBypass: boolean = false,
  overrides?: SaasPlanPricingOverrides | null
) {
  const summary = getEffectiveStorePlanSummary(store, overrides);
  if (isPlatformAdminBypass || !summary.isExpired) {
    return {
      allowed: true,
      summary,
      reason: '',
    };
  }

  return {
    allowed: false,
    summary,
    reason: `Tu ${
      summary.isPaidPlan ? 'plan SaaS' : 'prueba de 14 días'
    } ha vencido. Puedes seguir vendiendo tu stock actual al público, pero dar de alta nuevos productos o ingresar inventario está bloqueado hasta renovar o recibir prórroga.`,
  };
}

export interface StoreCommissionCollectionStatus {
  effectiveMaxDays: number;
  isCustomMaxDays: boolean;
  effectiveThresholdCUP: number;
  isCustomThreshold: boolean;
  pendingCUP: number;
  daysSinceLastSettlement: number;
  daysRemaining: number;
  daysOverdue: number;
  referenceDateMs: number | null;
  inGracePeriod: boolean;
  graceUntilDateStr: string | null;
  isDaysExceeded: boolean;
  isThresholdReached: boolean;
  isCollectionDue: boolean;
  statusLabel: string;
  badgeTone: 'emerald' | 'amber' | 'rose' | 'indigo';
}

export function getStoreCommissionCollectionStatus(params: {
  store?: Partial<Store> | null;
  pendingCUP: number;
  oldestOrderAt?: number | null;
  platformSettings?: Partial<PlatformSettings> | null;
  overrideMaxDays?: number | null;
  overrideThresholdCUP?: number | null;
  nowMs?: number;
}): StoreCommissionCollectionStatus {
  const {
    store,
    pendingCUP: rawPending,
    oldestOrderAt,
    platformSettings,
    overrideMaxDays,
    overrideThresholdCUP,
    nowMs,
  } = params;

  const now = typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now();
  const pendingCUP = Math.max(0, Math.round(Number(rawPending) || 0));

  const storeCustomDays =
    typeof store?.commissionMaxDays === 'number' && Number.isFinite(store.commissionMaxDays) && store.commissionMaxDays > 0
      ? Math.round(store.commissionMaxDays)
      : null;
  const globalDays =
    typeof platformSettings?.defaultCommissionMaxDays === 'number' &&
    Number.isFinite(platformSettings.defaultCommissionMaxDays) &&
    platformSettings.defaultCommissionMaxDays > 0
      ? Math.round(platformSettings.defaultCommissionMaxDays)
      : DEFAULT_COMMISSION_MAX_DAYS;
  const effectiveMaxDays =
    typeof overrideMaxDays === 'number' && Number.isFinite(overrideMaxDays) && overrideMaxDays > 0
      ? Math.round(overrideMaxDays)
      : storeCustomDays ?? globalDays;

  const storeCustomThreshold =
    typeof store?.commissionAlertThresholdCUP === 'number' &&
    Number.isFinite(store.commissionAlertThresholdCUP) &&
    store.commissionAlertThresholdCUP >= 0
      ? Math.round(store.commissionAlertThresholdCUP)
      : null;
  const globalThreshold =
    typeof platformSettings?.defaultCommissionAlertThresholdCUP === 'number' &&
    Number.isFinite(platformSettings.defaultCommissionAlertThresholdCUP) &&
    platformSettings.defaultCommissionAlertThresholdCUP >= 0
      ? Math.round(platformSettings.defaultCommissionAlertThresholdCUP)
      : DEFAULT_COMMISSION_ALERT_THRESHOLD_CUP;
  const effectiveThresholdCUP =
    typeof overrideThresholdCUP === 'number' && Number.isFinite(overrideThresholdCUP) && overrideThresholdCUP >= 0
      ? Math.round(overrideThresholdCUP)
      : storeCustomThreshold ?? globalThreshold;

  const lastSettledAt =
    typeof store?.lastSettlementDate === 'number' && store.lastSettlementDate > 0
      ? store.lastSettlementDate
      : null;
  const validOldestOrderAt =
    typeof oldestOrderAt === 'number' && oldestOrderAt > 0 ? oldestOrderAt : null;
  const validCreatedAt =
    typeof store?.createdAt === 'number' && store.createdAt > 0 ? store.createdAt : null;

  const referenceDateMs =
    pendingCUP > 0
      ? lastSettledAt || validOldestOrderAt || validCreatedAt
      : lastSettledAt || null;

  const daysSinceLastSettlement =
    pendingCUP > 0 && referenceDateMs
      ? Math.max(0, Math.floor((now - referenceDateMs) / 86400000))
      : 0;

  const inGracePeriod = Boolean(
    typeof store?.commissionGraceUntil === 'number' && store.commissionGraceUntil > now
  );
  const graceUntilDateStr = inGracePeriod && store?.commissionGraceUntil
    ? new Date(store.commissionGraceUntil).toLocaleDateString('es-CU')
    : null;

  const isDaysExceeded = pendingCUP > 0 && !inGracePeriod && daysSinceLastSettlement >= effectiveMaxDays;
  const isThresholdReached =
    pendingCUP > 0 && effectiveThresholdCUP > 0 && pendingCUP >= effectiveThresholdCUP;
  const isCollectionDue = pendingCUP > 0 && !inGracePeriod && (isDaysExceeded || isThresholdReached);

  const daysRemaining = Math.max(0, effectiveMaxDays - daysSinceLastSettlement);
  const daysOverdue = Math.max(0, daysSinceLastSettlement - effectiveMaxDays);

  let statusLabel = 'Al día';
  let badgeTone: 'emerald' | 'amber' | 'rose' | 'indigo' = 'emerald';

  const baseCur = resolvePlatformBaseCurrency(platformSettings);

  if (pendingCUP <= 0) {
    statusLabel = 'Al día';
    badgeTone = 'emerald';
  } else if (inGracePeriod) {
    statusLabel = `Prórroga hasta ${graceUntilDateStr}`;
    badgeTone = 'indigo';
  } else if (isDaysExceeded && isThresholdReached) {
    statusLabel = `Plazo (${daysSinceLastSettlement}/${effectiveMaxDays}d) y umbral superados`;
    badgeTone = 'rose';
  } else if (isDaysExceeded) {
    statusLabel = `Plazo vencido (${daysSinceLastSettlement}/${effectiveMaxDays}d)`;
    badgeTone = 'rose';
  } else if (isThresholdReached) {
    statusLabel = `Umbral $${effectiveThresholdCUP.toLocaleString()} ${baseCur} alcanzado`;
    badgeTone = 'rose';
  } else if (daysRemaining <= 2) {
    statusLabel = `Por vencer (${daysSinceLastSettlement}/${effectiveMaxDays}d)`;
    badgeTone = 'amber';
  } else {
    statusLabel = `En plazo (${daysSinceLastSettlement}/${effectiveMaxDays}d)`;
    badgeTone = 'emerald';
  }

  return {
    effectiveMaxDays,
    isCustomMaxDays: storeCustomDays !== null,
    effectiveThresholdCUP,
    isCustomThreshold: storeCustomThreshold !== null,
    pendingCUP,
    daysSinceLastSettlement,
    daysRemaining,
    daysOverdue,
    referenceDateMs,
    inGracePeriod,
    graceUntilDateStr,
    isDaysExceeded,
    isThresholdReached,
    isCollectionDue,
    statusLabel,
    badgeTone,
  };
}

export function buildSubscriptionExpiryAlertPayloads(params: {
  store: Partial<Store>;
  platformSettings?: Partial<PlatformSettings> | null;
  originUrl?: string;
}) {
  const { store, platformSettings, originUrl = 'https://pati-plaza-digital.ai.studio' } = params;
  const pricing = platformSettings?.saasPlanPricing;
  const summary = getEffectiveStorePlanSummary(store, pricing);
  const fundadorOffer = getFundadorOfferStatus(pricing);
  const targetCycle: SaasBillingCycle = store.subscriptionCycle || 'monthly';
  const renewPlanId: SaasPlanId =
    summary.planId === 'trial'
      ? fundadorOffer.isAvailable
        ? 'fundador'
        : 'estandar'
      : summary.isFounderMember && !fundadorOffer.isAvailable && summary.planId === 'fundador'
      ? 'estandar'
      : summary.planId;
  const profile = resolveActiveCountryProfile(platformSettings);
  const baseCur = resolvePlatformBaseCurrency(platformSettings, profile);
  const dialPrefix = (profile.phoneCountryCode || '53').replace(/\D/g, '') || '53';
  const adminUsd = resolveAdminUsdCommissionAccount(platformSettings, profile);
  const shareholderAcc =
    platformSettings?.shareholderModeEnabled && platformSettings?.activeReceivingAccount?.accountNumber
      ? platformSettings.activeReceivingAccount
      : null;

  const amount = computeSaasPlanAmount(renewPlanId, targetCycle, pricing, summary.planDiscountPercent);
  const priceText =
    amount.plan.primaryCurrency === 'USD'
      ? `$${amount.priceUSD} USD`
      : `$${amount.priceCUP.toLocaleString()} ${baseCur}`;

  const rawPhone = String(store.ownerPhone || store.settings?.whatsappNumber || store.settings?.phone || '').replace(/\D/g, '');
  const cleanPhone = rawPhone ? (rawPhone.startsWith(dialPrefix) ? rawPhone : `${dialPrefix}${rawPhone}`) : '';

  const daysText = summary.hasActiveGrace
    ? `cuenta con PRÓRROGA DE GRACIA hasta el ${summary.planGraceUntilDateStr} (${summary.graceDaysRemaining} día(s))`
    : summary.isExpired
    ? 'HA VENCIDO'
    : summary.daysRemaining === 0
    ? 'VENCE HOY'
    : summary.daysRemaining === 1
    ? 'VENCE MAÑANA (1 día)'
    : `vence en ${summary.daysRemaining} días`;

  const expiryDateStr = summary.expiresAt
    ? new Date(summary.expiresAt).toLocaleDateString('es-CU')
    : 'próximamente';

  const renewUrl = `${originUrl}/Dashboard/settings?selectedStoreId=${encodeURIComponent(store.id || '')}#suscripcion`;

  const shareholderLine = shareholderAcc
    ? `Banco ${shareholderAcc.bankName}: ${shareholderAcc.accountNumber} (${shareholderAcc.accountHolder}, ${shareholderAcc.accountCurrency})`
    : '';
  const transferCard =
    profile.useCubaPaymentRails && platformSettings?.platformTransferCard
      ? `Tarjeta ${baseCur}: ${platformSettings.platformTransferCard}`
      : '';
  const transferPhone = platformSettings?.platformTransferPhone || (profile.code === 'CU' ? '+53 5466-1605' : '');
  const enzona =
    profile.useCubaPaymentRails && platformSettings?.platformEnzonaAccount
      ? `EnZona: ${platformSettings.platformEnzonaAccount}`
      : '';
  const zelle = platformSettings?.platformZelleAccount ? `Zelle: ${platformSettings.platformZelleAccount}` : '';
  const adminUsdLine =
    adminUsd.isVisibleInCurrentCountry && adminUsd.accountNumber
      ? `${adminUsd.label}: ${adminUsd.accountNumber}`
      : '';

  const paymentLines = [
    shareholderLine,
    transferCard,
    profile.useCubaPaymentRails && transferPhone ? `Tel. Transfermóvil: ${transferPhone}` : '',
    enzona,
    zelle,
    adminUsdLine,
  ].filter(Boolean);

  const concessionLine = summary.hasActiveGrace || summary.planDiscountPercent > 0 || summary.planConcessionNote
    ? [
        summary.hasActiveGrace
          ? `🤝 *Prórroga otorgada hasta ${summary.planGraceUntilDateStr}*${summary.planGraceReason ? ` (${summary.planGraceReason})` : ''}.`
          : '',
        summary.planDiscountPercent > 0
          ? `🎁 *Facilidad aplicada:* ${summary.planDiscountPercent}% de descuento preferencial sobre tarifa oficial (${priceText}).`
          : '',
        summary.planConcessionNote ? `📝 *Acuerdo:* ${summary.planConcessionNote}` : '',
      ].filter(Boolean).join('\n')
    : '';

  const founderBonusNote = summary.isFounderMember
    ? summary.founderProBonusEndsAt && Date.now() < summary.founderProBonusEndsAt
      ? `⭐ Beneficio Miembro Fundador: renuevas con tarifa *Plan Estándar (${priceText})* y sigues funcionando como *Plan Pro + IA* hasta el ${summary.founderProBonusEndsAtDateStr}.`
      : `⭐ Beneficio Miembro Fundador: mantienes tu actualización con tarifa de *Plan Estándar (${priceText})*.`
    : summary.planId === 'trial' && fundadorOffer.isAvailable
    ? `🔥 Oferta Fundador hasta el ${fundadorOffer.endsAtDateStr}: activa Pro + IA por *${priceText}* y al cerrar la oferta sigues pagando como Estándar con Pro + IA por *${fundadorOffer.bonusMonths} meses adicionales*.`
    : '';

  const whatsappMessage = [
    `⏰ *ALERTA DE SUSCRIPCIÓN — PaTí Plaza Digital*`,
    `━━━━━━━━━━━━━━━━━━━━━━━━`,
    `Hola *${store.ownerName || 'Administrador'}*,`,
    `Tu tienda *${store.name || 'en PaTí'}* (${summary.plan.name}) *${daysText}* (${expiryDateStr}).`,
    ``,
    `📌 Para mantener activos todos tus módulos avanzados (Margen Protegido, Inventario, Cierre de Caja, Tickets e IA), regulariza tu *${amount.plan.name}* (${targetCycle === 'annual' ? 'Anual' : 'Mensual'}) por *${priceText}*.`,
    concessionLine ? `\n${concessionLine}` : '',
    founderBonusNote ? `\n${founderBonusNote}` : '',
    ``,
    `💳 *Cuentas de pago PaTí:*`,
    ...paymentLines.map((l) => `• ${l}`),
    ``,
    `🔗 Reporta tu # de transacción aquí:`,
    renewUrl,
    `━━━━━━━━━━━━━━━━━━━━━━━━`,
    `Si ya realizaste el pago, por favor responde con la captura o referencia. ¡Gracias!`,
  ].filter(Boolean).join('\n');

  const smsPaymentText = profile.useCubaPaymentRails
    ? `via Transfermovil (${transferPhone})`
    : transferPhone
    ? `por transferencia (${transferPhone})`
    : 'por transferencia bancaria';
  const smsMessage = `PaTi Alerta: Tu tienda "${store.name || 'PaTi'}" (${summary.plan.name}) ${daysText}. Renueva ${amount.plan.name} por ${priceText} ${smsPaymentText} y reporta en tu panel: ${renewUrl}`;

  const whatsappUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(whatsappMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;

  const smsUrl = cleanPhone
    ? `sms:+${cleanPhone}?body=${encodeURIComponent(smsMessage)}`
    : `sms:?body=${encodeURIComponent(smsMessage)}`;

  return {
    summary,
    recipientPhone: cleanPhone ? `+${cleanPhone}` : '',
    renewPlan: amount.plan,
    priceText,
    whatsappMessage,
    smsMessage,
    whatsappUrl,
    smsUrl,
    renewUrl,
  };
}

export function buildCommissionAlertPayloads(params: {
  store: Partial<Store>;
  totalSalesCUP: number;
  ordersCount: number;
  commissionCUP: number;
  settledCUP: number;
  waivedCUP?: number;
  pendingCUP: number;
  platformSettings?: Partial<PlatformSettings> | null;
  originUrl?: string;
}) {
  const {
    store,
    totalSalesCUP,
    ordersCount,
    commissionCUP,
    settledCUP,
    waivedCUP = 0,
    pendingCUP,
    platformSettings,
    originUrl = 'https://pati-plaza-digital.ai.studio',
  } = params;

  const profile = resolveActiveCountryProfile(platformSettings);
  const baseCur = resolvePlatformBaseCurrency(platformSettings, profile);
  const dialPrefix = (profile.phoneCountryCode || '53').replace(/\D/g, '') || '53';
  const adminUsd = resolveAdminUsdCommissionAccount(platformSettings, profile);
  const shareholderAcc =
    platformSettings?.shareholderModeEnabled && platformSettings?.activeReceivingAccount?.accountNumber
      ? platformSettings.activeReceivingAccount
      : null;

  const rate = Number(store.commissionRate ?? platformSettings?.commissionRate ?? 5);
  const rawPhone = String(store.ownerPhone || store.settings?.whatsappNumber || store.settings?.phone || '').replace(/\D/g, '');
  const cleanPhone = rawPhone ? (rawPhone.startsWith(dialPrefix) ? rawPhone : `${dialPrefix}${rawPhone}`) : '';
  const paymentUrl = `${originUrl}/Dashboard/settings?selectedStoreId=${encodeURIComponent(store.id || '')}#comisiones`;

  const shareholderLine = shareholderAcc
    ? `Banco ${shareholderAcc.bankName}: ${shareholderAcc.accountNumber} (${shareholderAcc.accountHolder}, ${shareholderAcc.accountCurrency})`
    : '';
  const transferCard =
    profile.useCubaPaymentRails && platformSettings?.platformTransferCard
      ? `Tarjeta ${baseCur}: ${platformSettings.platformTransferCard}`
      : '';
  const transferPhone = platformSettings?.platformTransferPhone || (profile.code === 'CU' ? '+53 5466-1605' : '');
  const enzona =
    profile.useCubaPaymentRails && platformSettings?.platformEnzonaAccount
      ? `EnZona: ${platformSettings.platformEnzonaAccount}`
      : '';
  const zelle = platformSettings?.platformZelleAccount ? `Zelle: ${platformSettings.platformZelleAccount}` : '';
  const adminUsdLine =
    adminUsd.isVisibleInCurrentCountry && adminUsd.accountNumber
      ? `${adminUsd.label}: ${adminUsd.accountNumber}`
      : '';
  const paymentLines = [
    shareholderLine,
    transferCard,
    profile.useCubaPaymentRails && transferPhone ? `Tel. Transfermóvil: ${transferPhone}` : '',
    enzona,
    zelle,
    adminUsdLine,
  ].filter(Boolean);

  const graceLine =
    typeof store.commissionGraceUntil === 'number' && store.commissionGraceUntil > Date.now()
      ? `🤝 *Facilidad / Plazo acordado:* hasta el ${new Date(store.commissionGraceUntil).toLocaleDateString('es-CU')}.`
      : '';
  const collectionStatus = getStoreCommissionCollectionStatus({
    store,
    pendingCUP,
    platformSettings,
  });
  const policyLine = pendingCUP > 0
    ? `⏳ *Plazo configurado:* ${collectionStatus.daysSinceLastSettlement} / ${collectionStatus.effectiveMaxDays} días desde último pago${
        collectionStatus.effectiveThresholdCUP > 0
          ? ` · Umbral de alerta: $${collectionStatus.effectiveThresholdCUP.toLocaleString()} ${baseCur}`
          : ''
      }.`
    : '';
  const agreementLine = store.commissionAgreementNote
    ? `📝 *Acuerdo:* ${store.commissionAgreementNote}`
    : '';

  const whatsappMessage = [
    `🧾 *LIQUIDACIÓN DE COMISIONES — PaTí Plaza Digital*`,
    `━━━━━━━━━━━━━━━━━━━━━━━━`,
    `🏪 *Tienda:* ${store.name || 'Mi Tienda'}`,
    `👤 *Titular:* ${store.ownerName || 'Comerciante'}`,
    `────────────────────────`,
    `📦 Pedidos contabilizados: ${ordersCount}`,
    `💰 Ventas acumuladas: $${Math.round(totalSalesCUP).toLocaleString()} ${baseCur}`,
    `🏷️ Tasa pactada: ${rate}%`,
    `💵 Comisión generada: $${Math.round(commissionCUP).toLocaleString()} ${baseCur}`,
    waivedCUP > 0 ? `🎁 Condonado / Bonificado: -$${Math.round(waivedCUP).toLocaleString()} ${baseCur}` : '',
    `✅ Ya liquidado: $${Math.round(settledCUP).toLocaleString()} ${baseCur}`,
    `🔴 *SALDO PENDIENTE:* *$${Math.round(pendingCUP).toLocaleString()} ${baseCur}*`,
    policyLine,
    graceLine,
    agreementLine,
    `────────────────────────`,
    `💳 *Cuentas oficiales PaTí para abonar o liquidar:*`,
    ...paymentLines.map((l) => `• ${l}`),
    ``,
    `🔗 Reporta tu abono o liquidación total aquí:`,
    paymentUrl,
  ]
    .filter(Boolean)
    .join('\n');

  const smsMethodHint = shareholderAcc
    ? `Banco ${shareholderAcc.bankName} (${shareholderAcc.accountNumber})`
    : profile.useCubaPaymentRails
    ? `Transfermovil (${transferPhone})`
    : `transferencia bancaria`;
  const smsMessage = `PaTi Comisiones: Tienda "${store.name || 'PaTi'}" tiene saldo pendiente de $${Math.round(pendingCUP).toLocaleString()} ${baseCur} (${rate}%, ${collectionStatus.daysSinceLastSettlement}/${collectionStatus.effectiveMaxDays}d máx.). Paga vía ${smsMethodHint} y reporta en: ${paymentUrl}`;

  const whatsappUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(whatsappMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;

  const smsUrl = cleanPhone
    ? `sms:+${cleanPhone}?body=${encodeURIComponent(smsMessage)}`
    : `sms:?body=${encodeURIComponent(smsMessage)}`;

  return {
    recipientPhone: cleanPhone ? `+${cleanPhone}` : '',
    whatsappMessage,
    smsMessage,
    whatsappUrl,
    smsUrl,
    paymentUrl,
  };
}
