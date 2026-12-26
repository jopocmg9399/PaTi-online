import { COUNTRY_PRESET_LIST, CountryProfile } from '../config/countryProfiles';
import {
  COUNTRY_LOCAL_EMPTY_FIELDS,
  GLOBAL_ADMIN_DEFAULTS,
} from '../config/globalAdminDefaults';
import { ShareholderProfile } from '../types';
import { SOCIAL_NETWORK_OPTIONS } from './socialProfiles';

export interface ShareholderOnboardingTemplateOptions {
  countryProfile: CountryProfile;
  platformBrandName?: string;
  adminContactEmail?: string;
  adminWhatsapp?: string;
  existingShareholder?: Partial<ShareholderProfile> | null;
  recipientName?: string;
  recipientEmail?: string;
  recipientPhone?: string;
  agreementReference?: string;
  subscriptionSharePercent?: number;
  commissionSharePercent?: number;
  adminCollectionMethod?: string;
  includeMarketingTempNote?: boolean;
  generatedDateLabel?: string;
}

export interface OnboardingFieldGroup {
  id: string;
  title: string;
  description: string;
  fields: Array<{
    label: string;
    hint: string;
    value: string;
    required?: boolean;
  }>;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPct(value: number | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'Por acordar';
  return `${value}%`;
}

export function resolveTemplateCountryProfile(code?: string): CountryProfile {
  const normalized = String(code || '').toUpperCase().trim();
  return (
    COUNTRY_PRESET_LIST.find((p) => p.code === normalized) ||
    COUNTRY_PRESET_LIST.find((p) => p.code === 'DO') ||
    COUNTRY_PRESET_LIST[0]
  );
}

export function buildShareholderOnboardingGroups(
  options: ShareholderOnboardingTemplateOptions
): OnboardingFieldGroup[] {
  const sh = options.existingShareholder || {};
  const country = options.countryProfile;
  const banksExample =
    country.paymentLabels?.transferSubtitle?.trim() ||
    country.paymentLabels?.transferLabel?.trim() ||
    'Banco local principal';
  const currency = sh.accountCurrency || country.defaultCurrency;

  return [
    {
      id: 'identity',
      title: '1. Datos Personales y Acceso al Portal',
      description:
        'Usaremos tu correo de Google verificado para darte acceso privado al Portal del Accionista y al Marketing Kit.',
      fields: [
        {
          label: 'Nombre y apellidos completos',
          hint: 'Como figurará en el acuerdo y en el portal',
          value: (options.recipientName ?? sh.name ?? '').trim(),
          required: true,
        },
        {
          label: 'Correo de Google (verificado)',
          hint: 'Debe ser Gmail o Workspace con el que iniciarás sesión',
          value: (options.recipientEmail ?? sh.email ?? '').trim(),
          required: true,
        },
        {
          label: 'Teléfono / WhatsApp local',
          hint: `Con código de país (ej. ${country.phoneDisplayPrefix || '+1'})`,
          value: (options.recipientPhone ?? sh.phone ?? '').trim(),
          required: true,
        },
        {
          label: 'País de operación',
          hint: 'Instancia de PaTí asignada',
          value: `${country.name} (${country.code})`,
          required: true,
        },
      ],
    },
    {
      id: 'bank',
      title: `2. Cuenta Bancaria Local Receptora (${currency})`,
      description:
        'Esta cuenta se mostrará a las tiendas de tu país únicamente cuando el Administrador Global la revise y active.',
      fields: [
        {
          label: 'Nombre del banco',
          hint: `Ej. ${banksExample}`,
          value: (sh.bankName || '').trim(),
          required: true,
        },
        {
          label: 'Titular exacto de la cuenta',
          hint: 'Nombre completo o razón social registrada en el banco',
          value: (sh.accountHolder || '').trim(),
          required: true,
        },
        {
          label: 'Número de cuenta / IBAN / CLABE',
          hint: 'Revísalo dos veces antes de enviarlo',
          value: (sh.accountNumber || '').trim(),
          required: true,
        },
        {
          label: 'Tipo de cuenta',
          hint: 'Ej. Corriente, Ahorros, Empresarial',
          value: (sh.accountType || '').trim(),
        },
        {
          label: 'Moneda de la cuenta',
          hint: `Recomendada: ${country.defaultCurrency} (o USD/EUR si aplica)`,
          value: currency,
          required: true,
        },
        {
          label: 'Routing / SWIFT / RNC / Documento (si aplica)',
          hint: 'Opcional según los requisitos del banco en tu país',
          value: (sh.routingOrSwift || '').trim(),
        },
        {
          label: 'Instrucciones de pago visibles para tiendas',
          hint: 'Ej. Enviar comprobante por WhatsApp indicando el nombre de la tienda',
          value: (sh.paymentInstructions || '').trim(),
        },
      ],
    },
    {
      id: 'local_ops',
      title: '3. Operación Local, Liquidación y Tasa de Cambio',
      description:
        'Campos específicos de tu país que no se heredan desde Cuba.',
      fields: [
        {
          label: 'Ciudad / provincia y dirección de referencia local',
          hint: 'Oficina, punto de atención o zona principal de operación',
          value: '',
          required: true,
        },
        {
          label: 'Datos fiscales o legales del país (opcional)',
          hint: 'RNC, RUT, RFC o número de registro si corresponde',
          value: '',
        },
        {
          label: 'Método preferido para enviar liquidaciones al Admin Global',
          hint: 'Ej. Zelle, transferencia internacional USD, remesa mensual',
          value: (options.adminCollectionMethod ?? sh.adminCollectionMethod ?? '').trim(),
        },
        {
          label: `Tasa de cambio local inicial (${country.defaultCurrency} por 1 USD / 1 EUR)`,
          hint: 'Indica si usas la tasa automática en vivo o un valor manual de referencia',
          value: '',
        },
      ],
    },
    {
      id: 'socials',
      title: '4. Redes Sociales Locales para Promoción',
      description:
        'Selecciona las redes donde publicarás las campañas de tu país para personalizar tus guiones y flyers.',
      fields: SOCIAL_NETWORK_OPTIONS.slice(0, 7).map((opt) => {
        const matched = Array.isArray(sh.socialProfiles)
          ? sh.socialProfiles.find((s) => s.network === opt.id)
          : undefined;
        return {
          label: opt.label,
          hint: opt.placeholder,
          value: matched?.handleOrUrl?.trim() || '',
        };
      }),
    },
  ];
}

export function buildShareholderOnboardingText(
  options: ShareholderOnboardingTemplateOptions
): string {
  const brand = options.platformBrandName?.trim() || 'PaTí Plaza Digital';
  const country = options.countryProfile;
  const adminEmail = options.adminContactEmail?.trim() || GLOBAL_ADMIN_DEFAULTS.supportEmail;
  const adminWa = options.adminWhatsapp?.trim() || GLOBAL_ADMIN_DEFAULTS.supportWhatsapp;
  const dateLabel =
    options.generatedDateLabel ||
    new Date().toLocaleDateString('es', { day: '2-digit', month: 'long', year: 'numeric' });
  const includeMarketing = options.includeMarketingTempNote !== false;
  const groups = buildShareholderOnboardingGroups(options);

  const lines: string[] = [
    `*FICHA DE INCORPORACIÓN — ACCIONISTA / SOCIO LOCAL (${country.name.toUpperCase()})*`,
    `Plataforma: ${brand}`,
    `Fecha: ${dateLabel}`,
    `Referencia de acuerdo: ${options.agreementReference?.trim() || 'Por asignar'}`,
    '',
    '¡Hola! Para activar tu acceso y dejar lista la configuración local de tu país, por favor completa los siguientes datos y envíalos de vuelta por este medio o por correo:',
    '',
  ];

  for (const group of groups) {
    lines.push(`*${group.title}*`);
    lines.push(group.description);
    for (const f of group.fields) {
      const req = f.required ? ' *' : '';
      const val = f.value ? f.value : '__________________________';
      lines.push(`☐ ${f.label}${req}: ${val}`);
    }
    lines.push('');
  }

  lines.push('*5. Condiciones de Reparto (Confirmación del Acuerdo)*');
  lines.push(`• Participación en Suscripciones: ${formatPct(options.subscriptionSharePercent ?? options.existingShareholder?.subscriptionSharePercent)} Accionista`);
  lines.push(`• Participación en Comisiones: ${formatPct(options.commissionSharePercent ?? options.existingShareholder?.commissionSharePercent)} Accionista`);
  lines.push('');

  lines.push('*¿Qué YA viene configurado desde la sede global (no necesitas llenarlo)?*');
  lines.push(`• Soporte técnico, infraestructura y panel global (Admin: ${adminEmail} · WA: ${adminWa})`);
  lines.push('• Planes, marca oficial, manuales y datos base heredados de Cuba.');
  lines.push(`• Campos que quedan vacíos hasta recibir esta ficha: ${COUNTRY_LOCAL_EMPTY_FIELDS.join('; ')}.`);
  lines.push('');

  lines.push('*¿A qué tendrás acceso dentro del Portal?*');
  lines.push('• Estadísticas de ventas, tiendas y comisiones de tu país (solo lectura).');
  lines.push('• Edición de tus redes sociales locales.');
  lines.push(`• Actualización de la tasa de cambio local (${country.defaultCurrency} / USD / EUR) automática en vivo o manual.`);
  if (includeMarketing) {
    lines.push('• *Marketing Kit (acceso temporal)*: Calendario y Guiones, Promotor Diario (1–2 productos/día) y Flyers e Imágenes con editor de texto sobre foto, mientras activamos el agente de automatización de publicaciones.');
  }
  lines.push('');
  lines.push(`📩 Responder a: ${adminEmail} · WhatsApp: ${adminWa}`);
  lines.push('Nota de seguridad: Nunca compartas contraseñas ni códigos SMS de verificación.');

  return lines.join('\n');
}

export function buildShareholderOnboardingHtml(
  options: ShareholderOnboardingTemplateOptions
): string {
  const brand = options.platformBrandName?.trim() || 'PaTí Plaza Digital';
  const country = options.countryProfile;
  const adminEmail = options.adminContactEmail?.trim() || GLOBAL_ADMIN_DEFAULTS.supportEmail;
  const adminWa = options.adminWhatsapp?.trim() || GLOBAL_ADMIN_DEFAULTS.supportWhatsapp;
  const dateLabel =
    options.generatedDateLabel ||
    new Date().toLocaleDateString('es', { day: '2-digit', month: 'long', year: 'numeric' });
  const includeMarketing = options.includeMarketingTempNote !== false;
  const groups = buildShareholderOnboardingGroups(options);

  const sectionsHtml = groups
    .map(
      (group) => `
      <section class="section">
        <h2>${escapeHtml(group.title)}</h2>
        <p class="desc">${escapeHtml(group.description)}</p>
        <table>
          <tbody>
            ${group.fields
              .map(
                (f) => `
              <tr>
                <td class="label">${escapeHtml(f.label)}${f.required ? ' <span class="req">*</span>' : ''}<div class="hint">${escapeHtml(f.hint)}</div></td>
                <td class="value">${f.value ? escapeHtml(f.value) : '&nbsp;'}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </section>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(`Ficha de Incorporación - ${brand} (${country.name})`)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #0f172a; background: #f8fafc; margin: 0; padding: 24px; line-height: 1.45; }
    .sheet { max-width: 820px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px 32px; }
    header { border-bottom: 2px solid #10b981; padding-bottom: 16px; margin-bottom: 20px; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    h1 { font-size: 20px; margin: 0 0 4px; letter-spacing: -0.02em; }
    .subtitle { font-size: 13px; color: #475569; margin: 0; }
    .meta { font-size: 12px; color: #334155; text-align: right; }
    .section { margin-bottom: 20px; page-break-inside: avoid; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; color: #065f46; margin: 0 0 4px; }
    .desc { font-size: 12px; color: #475569; margin: 0 0 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    td { border: 1px solid #cbd5e1; padding: 8px 10px; vertical-align: top; }
    td.label { width: 42%; background: #f8fafc; font-weight: 700; color: #0f172a; }
    td.value { width: 58%; min-height: 28px; color: #0f172a; }
    .hint { font-weight: 400; font-size: 11px; color: #64748b; margin-top: 2px; }
    .req { color: #dc2626; }
    .box { background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 12px; padding: 12px 14px; font-size: 12px; margin-bottom: 14px; }
    .box-amber { background: #fffbeb; border: 1px solid #fde68a; border-radius: 12px; padding: 12px 14px; font-size: 12px; margin-bottom: 14px; }
    ul { margin: 6px 0 0; padding-left: 18px; }
    li { margin-bottom: 4px; }
    footer { border-top: 1px solid #e2e8f0; padding-top: 12px; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    @media print { body { background: #fff; padding: 0; } .sheet { border: none; border-radius: 0; padding: 0; } }
  </style>
</head>
<body>
  <div class="sheet">
    <header>
      <div>
        <h1>Ficha de Incorporación — Accionista / Socio Local</h1>
        <p class="subtitle">${escapeHtml(brand)} · País asignado: <strong>${escapeHtml(country.name)} (${escapeHtml(country.code)})</strong></p>
      </div>
      <div class="meta">
        <div><strong>Fecha:</strong> ${escapeHtml(dateLabel)}</div>
        <div><strong>Acuerdo:</strong> ${escapeHtml(options.agreementReference?.trim() || 'Por asignar')}</div>
      </div>
    </header>

    <p style="font-size:12px; color:#334155; margin-top:0;">
      Completa los campos marcados con <span class="req">*</span> y devuelve esta ficha al Administrador Global.
      No es necesario volver a enviar datos globales de la plataforma porque ya están heredados desde la sede central.
    </p>

    ${sectionsHtml}

    <div class="box">
      <strong>Condiciones de reparto (referencia):</strong>
      Suscripciones: <strong>${escapeHtml(formatPct(options.subscriptionSharePercent ?? options.existingShareholder?.subscriptionSharePercent))}</strong> Accionista ·
      Comisiones: <strong>${escapeHtml(formatPct(options.commissionSharePercent ?? options.existingShareholder?.commissionSharePercent))}</strong> Accionista.
    </div>

    <div class="box-amber">
      <strong>Permisos del Accionista / Socio en el Portal:</strong>
      <ul>
        <li>Consulta en solo lectura de estadísticas, tiendas y comisiones de su país.</li>
        <li>Edición de sus propias redes sociales locales y actualización de la tasa de cambio (${escapeHtml(country.defaultCurrency)} / USD / EUR) automática o manual.</li>
        ${includeMarketing ? '<li><strong>Marketing Kit (acceso temporal):</strong> Calendario y Guiones, Promotor Diario (1–2 productos/día) y Flyers e Imágenes con editor de texto en foto, mientras se integra el agente de automatización de publicaciones.</li>' : ''}
      </ul>
    </div>

    <footer>
      <span><strong>Enviar ficha a:</strong> ${escapeHtml(adminEmail)} · WhatsApp: ${escapeHtml(adminWa)}</span>
      <span>Seguridad: Nunca compartas contraseñas ni códigos SMS.</span>
    </footer>
  </div>
</body>
</html>`;
}

export function buildShareholderOnboardingWhatsAppUrl(
  options: ShareholderOnboardingTemplateOptions
): string {
  const digits = (options.recipientPhone || options.existingShareholder?.phone || '').replace(/\D/g, '');
  const text = encodeURIComponent(buildShareholderOnboardingText(options));
  return digits.length >= 7
    ? `https://api.whatsapp.com/send?phone=${digits}&text=${text}`
    : `https://api.whatsapp.com/send?text=${text}`;
}

export function buildShareholderOnboardingMailtoUrl(
  options: ShareholderOnboardingTemplateOptions
): string {
  const to = (options.recipientEmail || options.existingShareholder?.email || '').trim();
  const brand = options.platformBrandName?.trim() || 'PaTí Plaza Digital';
  const subject = encodeURIComponent(
    `Ficha de incorporación Socio / Accionista — ${brand} (${options.countryProfile.name})`
  );
  const fullBody = buildShareholderOnboardingText(options);
  const safeBody = encodeURIComponent(fullBody.slice(0, 1800));
  return `mailto:${encodeURIComponent(to)}?subject=${subject}&body=${safeBody}`;
}
