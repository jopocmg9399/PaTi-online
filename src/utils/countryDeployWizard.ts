import { CountryCode } from '../types';
import { isUsingOriginalCubaFirebase } from '../config/countryProfiles';

export interface ParsedFirebaseWebConfig {
  projectId: string;
  apiKey: string;
  authDomain: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  firestoreDatabaseId: string;
}

export interface FirebaseParseResult {
  ok: boolean;
  config?: ParsedFirebaseWebConfig;
  error?: string;
  isOriginalCubaDb?: boolean;
}

const EXTRACT_KEYS: Array<keyof ParsedFirebaseWebConfig> = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
  'firestoreDatabaseId',
];

/**
 * Extrae automáticamente la configuración web de Firebase desde cualquier formato
 * que el usuario copie en Firebase Console (bloque JavaScript, JSON o líneas KEY=VALUE).
 * Se ejecuta únicamente en la memoria del navegador; no envía nada a terceros.
 */
export function parseFirebaseConfigSnippet(raw: string): FirebaseParseResult {
  const text = (raw || '').trim();
  if (!text) {
    return {
      ok: false,
      error: 'Pega aquí el recuadro de configuración que te da Firebase.',
    };
  }

  const found: Partial<ParsedFirebaseWebConfig> = {};

  // 1. Intento JSON directo
  try {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end > start) {
      const candidate = text.slice(start, end + 1);
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === 'object') {
        for (const key of EXTRACT_KEYS) {
          const val = (parsed as Record<string, unknown>)[key];
          if (typeof val === 'string' && val.trim()) {
            found[key] = val.trim();
          }
        }
      }
    }
  } catch {
    // Continuar con extracción flexible para objetos JavaScript sin comillas en las claves
  }

  // 2. Extracción flexible de JS object literal (ej: apiKey: "AIza...",)
  for (const key of EXTRACT_KEYS) {
    if (found[key]) continue;
    const jsPattern = new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"'\\n\\r]+)["']`, 'i');
    const match = text.match(jsPattern);
    if (match?.[1]) {
      found[key] = match[1].trim();
    }
  }

  // 3. Extracción flexible estilo .env (VITE_FIREBASE_* o FIREBASE_*)
  const envMap: Array<[keyof ParsedFirebaseWebConfig, string[]]> = [
    ['projectId', ['VITE_FIREBASE_PROJECT_ID', 'FIREBASE_PROJECT_ID', 'PROJECT_ID']],
    ['apiKey', ['VITE_FIREBASE_API_KEY', 'FIREBASE_API_KEY', 'API_KEY']],
    ['authDomain', ['VITE_FIREBASE_AUTH_DOMAIN', 'FIREBASE_AUTH_DOMAIN', 'AUTH_DOMAIN']],
    ['storageBucket', ['VITE_FIREBASE_STORAGE_BUCKET', 'FIREBASE_STORAGE_BUCKET', 'STORAGE_BUCKET']],
    ['messagingSenderId', ['VITE_FIREBASE_MESSAGING_SENDER_ID', 'FIREBASE_MESSAGING_SENDER_ID', 'MESSAGING_SENDER_ID']],
    ['appId', ['VITE_FIREBASE_APP_ID', 'FIREBASE_APP_ID', 'APP_ID']],
    ['firestoreDatabaseId', ['VITE_FIREBASE_DATABASE_ID', 'FIREBASE_DATABASE_ID', 'DATABASE_ID']],
  ];
  for (const [field, names] of envMap) {
    if (found[field]) continue;
    for (const name of names) {
      const envPattern = new RegExp(`^\\s*${name}\\s*=\\s*["']?([^"'\\r\\n]+)["']?\\s*$`, 'im');
      const m = text.match(envPattern);
      if (m?.[1]) {
        found[field] = m[1].trim();
        break;
      }
    }
  }

  const projectId = (found.projectId || '').trim();
  const apiKey = (found.apiKey || '').trim();
  const appId = (found.appId || '').trim();

  if (!projectId || !apiKey || !appId) {
    const missing: string[] = [];
    if (!projectId) missing.push('projectId');
    if (!apiKey) missing.push('apiKey');
    if (!appId) missing.push('appId');
    return {
      ok: false,
      error: `Faltan datos en el texto pegado (${missing.join(', ')}). Copia el bloque completo desde Firebase → Configuración del proyecto → Tus apps → Web.`,
    };
  }

  const firestoreDatabaseId = (found.firestoreDatabaseId || '(default)').trim() || '(default)';
  const isOriginalCubaDb = isUsingOriginalCubaFirebase(projectId, firestoreDatabaseId);

  return {
    ok: true,
    isOriginalCubaDb,
    config: {
      projectId,
      apiKey,
      authDomain: (found.authDomain || `${projectId}.firebaseapp.com`).trim(),
      storageBucket: (found.storageBucket || `${projectId}.firebasestorage.app`).trim(),
      messagingSenderId: (found.messagingSenderId || '').trim(),
      appId,
      firestoreDatabaseId,
    },
    ...(isOriginalCubaDb
      ? {
          error:
            '¡Cuidado! Ese bloque pertenece a la base de datos de PaTí Cuba. Crea un proyecto nuevo en Firebase para este país y pega ese bloque aquí.',
        }
      : {}),
  };
}

/**
 * Genera una llave aleatoria segura para sincronizar el Panel Maestro con el país nuevo.
 * Usa Web Crypto API (nunca Math.random).
 */
export function generateSecureMasterToken(byteLength = 24): string {
  const bytes = new Uint8Array(Math.max(16, byteLength));
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    throw new Error('Generador criptográfico no disponible en este navegador.');
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

const OFFICIAL_COUNTRY_ACRONYMS: Partial<Record<CountryCode, string>> = {
  CU: 'CU',
  DO: 'RD',
  UY: 'UY',
  US: 'US',
  GY: 'GY',
  MX: 'MX',
  CO: 'CO',
  ES: 'ES',
  PA: 'PA',
};

/**
 * Devuelve las siglas oficiales habituales en español para nombrar la web/servicio
 * (ej. República Dominicana → `RD`, Uruguay → `UY`, Cuba → `CU`).
 */
export function getOfficialCountryAcronym(countryCode: CountryCode): string {
  const mapped = OFFICIAL_COUNTRY_ACRONYMS[countryCode];
  if (mapped) return mapped;
  if (countryCode === 'CUSTOM') return 'PAIS';
  return String(countryCode || 'PAIS').toUpperCase().replace(/[^A-Z0-9]/g, '') || 'PAIS';
}

export function getSuggestedRenderServiceName(countryCode: CountryCode): string {
  const slug = getOfficialCountryAcronym(countryCode).toLowerCase();
  return `pati-plaza-${slug || 'nuevo'}`;
}

/**
 * Extrae únicamente el dominio limpio (sin https://, sin rutas y sin barra final)
 * para pegarlo directamente en Firebase → Authentication → Settings → Authorized domains.
 */
export function extractBareHostname(rawUrl: string): string {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProtocol);
    return parsed.hostname.toLowerCase();
  } catch {
    return trimmed
      .replace(/^https?:\/\//i, '')
      .split('/')[0]
      .split('?')[0]
      .split('#')[0]
      .trim()
      .toLowerCase();
  }
}

export interface RenderEnvBundleInput {
  countryCode: CountryCode;
  firebase: ParsedFirebaseWebConfig;
  masterToken: string;
  geminiApiKey?: string;
}

/**
 * Genera el contenido .env listo para pegar de una sola vez en Render → Environment → Add from .env.
 * Incluye `VITE_COUNTRY_CODE` para que el servicio arranque directamente en el país seleccionado.
 */
export function buildRenderEnvBundle(input: RenderEnvBundleInput): string {
  const cleanLine = (val: string) => String(val || '').replace(/[\r\n]/g, '').trim();
  const normalizedCountry = cleanLine(input.countryCode || 'DO').toUpperCase() || 'DO';
  const lines = [
    `NODE_ENV=production`,
    `VITE_COUNTRY_CODE=${normalizedCountry}`,
    `VITE_FIREBASE_PROJECT_ID=${cleanLine(input.firebase.projectId)}`,
    `VITE_FIREBASE_API_KEY=${cleanLine(input.firebase.apiKey)}`,
    `VITE_FIREBASE_AUTH_DOMAIN=${cleanLine(input.firebase.authDomain)}`,
    `VITE_FIREBASE_STORAGE_BUCKET=${cleanLine(input.firebase.storageBucket)}`,
    `VITE_FIREBASE_MESSAGING_SENDER_ID=${cleanLine(input.firebase.messagingSenderId)}`,
    `VITE_FIREBASE_APP_ID=${cleanLine(input.firebase.appId)}`,
    `VITE_FIREBASE_DATABASE_ID=${cleanLine(input.firebase.firestoreDatabaseId || '(default)')}`,
    `MASTER_HUB_TOKEN=${cleanLine(input.masterToken)}`,
  ];

  const cleanGemini = cleanLine(input.geminiApiKey || '');
  if (cleanGemini) {
    lines.push(`GEMINI_API_KEY=${cleanGemini}`);
  }

  return lines.join('\n');
}
