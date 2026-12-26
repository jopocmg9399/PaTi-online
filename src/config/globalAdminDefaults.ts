import { PlatformSettings, SocialProfileEntry } from '../types';
import { CountryProfile, isCubaProfile } from './countryProfiles';
import { DEFAULT_CUBA_ADMIN_SOCIAL_SUGGESTIONS, normalizeSocialProfiles } from '../utils/socialProfiles';

/**
 * Datos globales del Administrador (tomados de la operación base de Cuba)
 * que se reutilizan automáticamente en cada nuevo país desplegado.
 *
 * Nunca incluir números privados de tarjeta ni llaves secretas aquí:
 * esos datos sensibles se configuran únicamente en Firestore o variables de Render.
 */
export const GLOBAL_ADMIN_DEFAULTS = {
  ownerEmail: 'jopocmg9399@gmail.com',
  supportPhone: '+53 5466-1605',
  supportWhatsapp: '+53 5466-1605',
  platformBillingWhatsapp: '+53 5466-1605',
  platformTransferPhone: '+53 5466-1605',
  supportTelegram: '@PaTiSoporteOficial',
  supportEmail: 'ventasymercadeo.pati@gmail.com',
  cubaSupportAddress: 'Calle Línea y L, Vedado, Plaza de la Revolución, La Habana, Cuba',
  defaultCommissionRate: 5,
  defaultCommissionMaxDays: 10,
  defaultCommissionAlertThresholdCUP: 1000,
  socialProfiles: DEFAULT_CUBA_ADMIN_SOCIAL_SUGGESTIONS as SocialProfileEntry[],
};

/**
 * Campos que se dejan intencionalmente vacíos en cada nuevo país
 * porque dependen exclusivamente del país local o del accionista/socio.
 */
export const COUNTRY_LOCAL_EMPTY_FIELDS = [
  'Dirección y ciudad de referencia local',
  'Cuenta bancaria local receptora (banco, titular, número y tipo)',
  'Instrucciones locales de transferencia bancaria',
  'Datos fiscales o legales específicos del país',
  'Redes sociales locales del accionista / socio',
] as const;

export interface RoleMatrixRow {
  area: string;
  adminAccess: string;
  shareholderAccess: string;
  filledBy: 'Administrador Global' | 'Accionista / Socio' | 'Ambos (según país)';
}

/**
 * Matriz oficial de responsabilidades entre el Administrador Global y el Accionista / Socio local.
 */
export const ROLE_RESPONSIBILITY_MATRIX: RoleMatrixRow[] = [
  {
    area: 'Código, GitHub, Render y Firebase',
    adminAccess: 'Control total exclusivo',
    shareholderAccess: 'Sin acceso técnico',
    filledBy: 'Administrador Global',
  },
  {
    area: 'Contacto, correo y redes oficiales de PaTí',
    adminAccess: 'Heredados desde Cuba y editables',
    shareholderAccess: 'Solo consulta',
    filledBy: 'Administrador Global',
  },
  {
    area: 'Cuenta USD del Administrador (Zelle / Tarjeta)',
    adminAccess: 'Configura y administra',
    shareholderAccess: 'Solo lectura (para liquidaciones)',
    filledBy: 'Administrador Global',
  },
  {
    area: 'Planes PaTí+, tarifas y calendario de lanzamiento',
    adminAccess: 'Configura y programa',
    shareholderAccess: 'Solo consulta',
    filledBy: 'Administrador Global',
  },
  {
    area: 'Porcentajes de reparto y pagos externos',
    adminAccess: 'Define reparto y registra comprobantes',
    shareholderAccess: 'Solo lectura y verificación',
    filledBy: 'Administrador Global',
  },
  {
    area: 'Cuenta bancaria local del país',
    adminAccess: 'Revisa y publica como receptora',
    shareholderAccess: 'Aporta datos para su país (lectura en panel)',
    filledBy: 'Accionista / Socio',
  },
  {
    area: 'Redes sociales locales del socio',
    adminAccess: 'Puede editar o complementar',
    shareholderAccess: 'Edita y guarda sus propias redes',
    filledBy: 'Accionista / Socio',
  },
  {
    area: 'Tasa de cambio local (USD / EUR)',
    adminAccess: 'Actualiza (automática o manual)',
    shareholderAccess: 'Actualiza la tasa de su país (automática o manual)',
    filledBy: 'Ambos (según país)',
  },
  {
    area: 'Marketing Kit (Calendario, Promotor y Flyers)',
    adminAccess: 'Control completo + Generador IA',
    shareholderAccess: 'Acceso temporal hasta integrar el agente de automatización',
    filledBy: 'Ambos (según país)',
  },
  {
    area: 'Estadísticas de ventas, suscripciones y comisiones',
    adminAccess: 'Control global multi-país',
    shareholderAccess: 'Consulta en solo lectura su país',
    filledBy: 'Administrador Global',
  },
];

/**
 * Rellena únicamente los datos globales del administrador heredados de Cuba
 * y mantiene vacíos los campos que pertenecen al país local cuando no es Cuba.
 */
export function applyGlobalAdminDefaults<T extends Partial<PlatformSettings> & Record<string, any>>(
  incoming: T,
  countryProfile?: CountryProfile | null
): T & Partial<PlatformSettings> & { supportTelegram?: string } {
  const isCuba = countryProfile ? isCubaProfile(countryProfile) : true;
  const next: Record<string, any> = { ...incoming };

  const fillIfBlank = (key: string, value: unknown) => {
    const current = next[key];
    if (current === undefined || current === null || (typeof current === 'string' && !current.trim())) {
      next[key] = value;
    }
  };

  fillIfBlank('supportPhone', GLOBAL_ADMIN_DEFAULTS.supportPhone);
  fillIfBlank('supportWhatsapp', GLOBAL_ADMIN_DEFAULTS.supportWhatsapp);
  fillIfBlank('platformBillingWhatsapp', GLOBAL_ADMIN_DEFAULTS.platformBillingWhatsapp);
  fillIfBlank('supportTelegram', GLOBAL_ADMIN_DEFAULTS.supportTelegram);
  fillIfBlank('supportEmail', GLOBAL_ADMIN_DEFAULTS.supportEmail);

  if (typeof next.commissionRate !== 'number') {
    next.commissionRate = GLOBAL_ADMIN_DEFAULTS.defaultCommissionRate;
  }
  if (typeof next.defaultCommissionMaxDays !== 'number') {
    next.defaultCommissionMaxDays = GLOBAL_ADMIN_DEFAULTS.defaultCommissionMaxDays;
  }
  if (typeof next.defaultCommissionAlertThresholdCUP !== 'number') {
    next.defaultCommissionAlertThresholdCUP = GLOBAL_ADMIN_DEFAULTS.defaultCommissionAlertThresholdCUP;
  }

  const normalizedSocials = normalizeSocialProfiles(next.socialProfiles);
  if (normalizedSocials.length === 0) {
    next.socialProfiles = GLOBAL_ADMIN_DEFAULTS.socialProfiles.map((item) => ({ ...item }));
  } else {
    next.socialProfiles = normalizedSocials;
  }

  // Campos que pertenecen estrictamente al país local:
  // fuera de Cuba no heredamos la dirección habanera ni cuentas bancarias cubanas.
  if (isCuba) {
    fillIfBlank('supportAddress', GLOBAL_ADMIN_DEFAULTS.cubaSupportAddress);
    fillIfBlank('platformTransferPhone', GLOBAL_ADMIN_DEFAULTS.platformTransferPhone);
  } else {
    if (
      typeof next.supportAddress === 'string' &&
      /la habana|vedado|cuba/i.test(next.supportAddress)
    ) {
      next.supportAddress = '';
    }
    if (next.platformTransferPhone === GLOBAL_ADMIN_DEFAULTS.platformTransferPhone) {
      next.platformTransferPhone = '';
    }
  }

  return next as T & Partial<PlatformSettings> & { supportTelegram?: string };
}
