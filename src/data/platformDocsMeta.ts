/**
 * Registro central de versiones y metadatos de los manuales oficiales de PaTí Plaza Digital.
 *
 * POLÍTICA DE ACTUALIZACIÓN (en cada cambio significativo):
 * 1. Actualiza la versión, fecha y resumen aquí (única fuente de verdad).
 * 2. Edita el archivo fuente Markdown correspondiente:
 *    - Vendedores y Clientes: MANUAL_DE_OPERACIONES.md
 *    - Administración Global (solo propietario): MANUAL_ADMINISTRACION_PLAZA.md
 *    - Despliegue Multi-País (solo propietario): MANUAL_DESPLIEGUE_MULTI_PAIS_GITHUB_RENDER.md
 * 3. Actualiza la ayuda guiada si cambió el flujo o los módulos:
 *    - src/components/dashboard/WelcomeTutorial.tsx (tour de vendedor y propietario)
 *    - src/utils/shepherdTour.ts (tours de comprador: plaza, catálogo, carrito, checkout)
 *    - src/data/userManualData.ts (conocimiento interno y asistente)
 * 4. Ejecuta `npm run docs:build` para regenerar todos los PDF y HTML imprimibles automáticamente.
 */

export interface PlatformDocMeta {
  id: 'operations' | 'admin' | 'multicountry';
  title: string;
  shortTitle: string;
  version: string;
  updatedAt: string;
  audience: 'sellers_and_clients' | 'platform_owner';
  summary: string;
  markdownSource: string;
  pdfPublicPath: string;
  pdfDownloadName: string;
  htmlPublicPath: string;
}

export const DOCS_LAST_UPDATED_LABEL = '24 de diciembre de 2026';

export const PLATFORM_DOCS_META: Record<PlatformDocMeta['id'], PlatformDocMeta> = {
  operations: {
    id: 'operations',
    title: 'Manual de Operaciones — Vendedores y Clientes',
    shortTitle: 'Manual de Operaciones',
    version: '1.4.0',
    updatedAt: DOCS_LAST_UPDATED_LABEL,
    audience: 'sellers_and_clients',
    summary:
      'Guía práctica independiente para compradores, dueños de tiendas, almacén y repartidores: moneda local del país + USD/EUR, catálogo y mayoreo, QR/barras, tiques 58/80mm, envíos GPS, planes PaTí+ y seguridad en equipos compartidos.',
    markdownSource: 'MANUAL_DE_OPERACIONES.md',
    pdfPublicPath: '/manual-procedimientos-pati.pdf',
    pdfDownloadName: 'Manual-Operaciones-Vendedores-Clientes-PaTi-v1.4.pdf',
    htmlPublicPath: '/manual-procedimientos-pati.html',
  },
  admin: {
    id: 'admin',
    title: 'Manual de Administración Global de la Plaza',
    shortTitle: 'Manual de Administración',
    version: '1.0.0',
    updatedAt: DOCS_LAST_UPDATED_LABEL,
    audience: 'platform_owner',
    summary:
      'Documento exclusivo del propietario: Control Global, Configuración de la Plaza, moneda local + USD + EUR, Cuenta USD del Administrador (Tarjeta CLÁSICA / Zelle), Accionistas (solo lectura y liquidación externa), Panel Maestro y Asistente Fácil para Nuevo País.',
    markdownSource: 'MANUAL_ADMINISTRACION_PLAZA.md',
    pdfPublicPath: '/manual-administracion-pati.pdf',
    pdfDownloadName: 'Manual-Administracion-PaTi-v1.0.pdf',
    htmlPublicPath: '/manual-administracion-pati.html',
  },
  multicountry: {
    id: 'multicountry',
    title: 'Guía de Despliegue Multi-País (GitHub + Render + Firebase)',
    shortTitle: 'Guía Multi-País',
    version: '1.2.0',
    updatedAt: DOCS_LAST_UPDATED_LABEL,
    audience: 'platform_owner',
    summary:
      'Referencia operativa del propietario para expandir a República Dominicana, Uruguay y otros países usando 1 solo repositorio maestro (rama main), 1 servicio Render y 1 proyecto Firebase por país con el Asistente Nuevo País.',
    markdownSource: 'MANUAL_DESPLIEGUE_MULTI_PAIS_GITHUB_RENDER.md',
    pdfPublicPath: '/manual-despliegue-multi-pais.pdf',
    pdfDownloadName: 'Manual-Despliegue-Multi-Pais-PaTi-v1.2.pdf',
    htmlPublicPath: '/manual-despliegue-multi-pais.html',
  },
};
