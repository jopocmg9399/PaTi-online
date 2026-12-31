/**
 * Registro central de versiones y metadatos de los manuales oficiales de PaTí Plaza Digital.
 *
 * POLÍTICA DE ACTUALIZACIÓN (en cada cambio significativo):
 * 1. Actualiza la versión, fecha y resumen aquí (única fuente de verdad).
 * 2. Edita el archivo fuente Markdown correspondiente:
 *    - Clientes / Compradores: MANUAL_CLIENTES.md
 *    - Vendedores / Tiendas / Repartidores: MANUAL_VENDEDORES.md
 *    - Accionista o Socio Local: MANUAL_ACCIONISTA_SOCIO.md
 *    - Administración Global (solo propietario): MANUAL_ADMINISTRACION_PLAZA.md
 *    - Despliegue Multi-País (solo propietario): MANUAL_DESPLIEGUE_MULTI_PAIS_GITHUB_RENDER.md
 *    - Respaldo combinado histórico: MANUAL_DE_OPERACIONES.md
 * 3. Actualiza la ayuda guiada si cambió el flujo o los módulos:
 *    - src/components/dashboard/WelcomeTutorial.tsx
 *    - src/utils/shepherdTour.ts
 *    - src/data/userManualData.ts
 * 4. Ejecuta `npm run docs:build` para regenerar todos los PDF y HTML imprimibles automáticamente.
 */

export interface PlatformDocMeta {
  id: 'clients' | 'sellers' | 'shareholders' | 'operations' | 'admin' | 'multicountry';
  title: string;
  shortTitle: string;
  version: string;
  updatedAt: string;
  audience: 'clients' | 'sellers' | 'shareholders' | 'sellers_and_clients' | 'platform_owner';
  summary: string;
  markdownSource: string;
  pdfPublicPath: string;
  pdfDownloadName: string;
  htmlPublicPath: string;
}

export const DOCS_LAST_UPDATED_LABEL = '31 de diciembre de 2026';

export const PLATFORM_DOCS_META: Record<PlatformDocMeta['id'], PlatformDocMeta> = {
  clients: {
    id: 'clients',
    title: 'Manual para Clientes y Compradores',
    shortTitle: 'Manual de Clientes',
    version: '1.0.0',
    updatedAt: DOCS_LAST_UPDATED_LABEL,
    audience: 'clients',
    summary:
      'Guía práctica gratuita para comprar en PaTí: entrar a la Plaza desde el encabezado o el botón final, filtrar por ubicación y tiendas de ejemplo locales, usar el carrito, pagar en moneda local y seguir tu pedido.',
    markdownSource: 'MANUAL_CLIENTES.md',
    pdfPublicPath: '/manual-clientes-pati.pdf',
    pdfDownloadName: 'Manual-Clientes-PaTi-v1.0.pdf',
    htmlPublicPath: '/manual-clientes-pati.html',
  },
  sellers: {
    id: 'sellers',
    title: 'Manual para Vendedores, Tiendas y Repartidores',
    shortTitle: 'Manual de Vendedores',
    version: '1.0.0',
    updatedAt: DOCS_LAST_UPDATED_LABEL,
    audience: 'sellers',
    summary:
      'Guía operativa completa para negocios: alta de tienda, catálogo y mayoreo, margen protegido, Marketing Kit, almacén QR/barras, tiques 58/80mm, despacho GPS, planes PaTí+ (con Plan Diáspora opcional) y comisiones.',
    markdownSource: 'MANUAL_VENDEDORES.md',
    pdfPublicPath: '/manual-vendedores-pati.pdf',
    pdfDownloadName: 'Manual-Vendedores-PaTi-v1.0.pdf',
    htmlPublicPath: '/manual-vendedores-pati.html',
  },
  shareholders: {
    id: 'shareholders',
    title: 'Manual del Accionista o Socio Local',
    shortTitle: 'Manual del Accionista',
    version: '1.0.0',
    updatedAt: DOCS_LAST_UPDATED_LABEL,
    audience: 'shareholders',
    summary:
      'Orientación específica para socios: activación de correo Google por el Administrador, cifras en triple moneda (local + USD + EUR), Cuenta USD del Admin, edición de tasa de cambio, redes sociales locales y Marketing Kit temporal.',
    markdownSource: 'MANUAL_ACCIONISTA_SOCIO.md',
    pdfPublicPath: '/manual-accionista-socio-pati.pdf',
    pdfDownloadName: 'Manual-Accionista-Socio-PaTi-v1.0.pdf',
    htmlPublicPath: '/manual-accionista-socio-pati.html',
  },
  operations: {
    id: 'operations',
    title: 'Manual de Operaciones — Vendedores y Clientes (Compilado)',
    shortTitle: 'Manual de Operaciones',
    version: '1.5.0',
    updatedAt: DOCS_LAST_UPDATED_LABEL,
    audience: 'sellers_and_clients',
    summary:
      'Versión combinada mantenida como respaldo para enlaces previos ya compartidos en producción. Para consulta nueva recomendamos los manuales separados de Clientes y Vendedores.',
    markdownSource: 'MANUAL_DE_OPERACIONES.md',
    pdfPublicPath: '/manual-procedimientos-pati.pdf',
    pdfDownloadName: 'Manual-Operaciones-Vendedores-Clientes-PaTi-v1.5.pdf',
    htmlPublicPath: '/manual-procedimientos-pati.html',
  },
  admin: {
    id: 'admin',
    title: 'Manual de Administración Global de la Plaza',
    shortTitle: 'Manual de Administración',
    version: '1.3.0',
    updatedAt: DOCS_LAST_UPDATED_LABEL,
    audience: 'platform_owner',
    summary:
      'Documento exclusivo del propietario: 5 manuales separados, Plan Diáspora opcional por país, tiendas de ejemplo localizadas, textos sugeridos de Responsabilidad Social y Comercial, activación de correo de socios, tasas USD/EUR y Panel Maestro.',
    markdownSource: 'MANUAL_ADMINISTRACION_PLAZA.md',
    pdfPublicPath: '/manual-administracion-pati.pdf',
    pdfDownloadName: 'Manual-Administracion-PaTi-v1.3.pdf',
    htmlPublicPath: '/manual-administracion-pati.html',
  },
  multicountry: {
    id: 'multicountry',
    title: 'Guía de Despliegue Multi-País (GitHub + Render + Firebase)',
    shortTitle: 'Guía Multi-País',
    version: '1.4.0',
    updatedAt: DOCS_LAST_UPDATED_LABEL,
    audience: 'platform_owner',
    summary:
      'Referencia del propietario para lanzar RD, Uruguay, Estados Unidos, Guyana y Otros países desde 1 repositorio maestro: generación automática de .env, VITE_COUNTRY_CODE, Authorized domains y lista de verificación post-despliegue.',
    markdownSource: 'MANUAL_DESPLIEGUE_MULTI_PAIS_GITHUB_RENDER.md',
    pdfPublicPath: '/manual-despliegue-multi-pais.pdf',
    pdfDownloadName: 'Manual-Despliegue-Multi-Pais-PaTi-v1.4.pdf',
    htmlPublicPath: '/manual-despliegue-multi-pais.html',
  },
};
