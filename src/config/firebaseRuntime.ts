import defaultFirebaseConfig from '../../firebase-applet-config.json';

export interface ActiveFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
  firestoreDatabaseId: string;
}

const env = (typeof import.meta !== 'undefined' && (import.meta as any).env) || {};

const envProjectId = String(env.VITE_FIREBASE_PROJECT_ID || '').trim();
const envApiKey = String(env.VITE_FIREBASE_API_KEY || '').trim();
const envAppId = String(env.VITE_FIREBASE_APP_ID || '').trim();

/**
 * Cuando un servicio de Render define las variables VITE_FIREBASE_*,
 * se usan esas credenciales (1 solo repo `main` para múltiples países).
 * Si no están definidas, se usa el archivo base de PaTí Cuba sin afectar nada.
 */
export const isUsingEnvFirebaseConfig: boolean = Boolean(
  envProjectId && envApiKey && envAppId
);

export const activeFirebaseConfig: ActiveFirebaseConfig = isUsingEnvFirebaseConfig
  ? {
      apiKey: envApiKey,
      authDomain: String(env.VITE_FIREBASE_AUTH_DOMAIN || `${envProjectId}.firebaseapp.com`).trim(),
      projectId: envProjectId,
      storageBucket: String(env.VITE_FIREBASE_STORAGE_BUCKET || `${envProjectId}.firebasestorage.app`).trim(),
      messagingSenderId: String(env.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim(),
      appId: envAppId,
      ...(env.VITE_FIREBASE_MEASUREMENT_ID
        ? { measurementId: String(env.VITE_FIREBASE_MEASUREMENT_ID).trim() }
        : {}),
      firestoreDatabaseId: String(env.VITE_FIREBASE_DATABASE_ID || '(default)').trim() || '(default)',
    }
  : {
      ...(defaultFirebaseConfig as ActiveFirebaseConfig),
      firestoreDatabaseId: (defaultFirebaseConfig as any)?.firestoreDatabaseId || '(default)',
    };
