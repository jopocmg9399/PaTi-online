import defaultFirebaseConfig from './firebase-applet-config.json';

export interface ServerFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  firestoreDatabaseId: string;
}

const pick = (...values: Array<string | undefined>): string => {
  for (const v of values) {
    const clean = (v || '').trim();
    if (clean) return clean;
  }
  return '';
};

const envProjectId = pick(process.env.VITE_FIREBASE_PROJECT_ID, process.env.FIREBASE_PROJECT_ID);
const envApiKey = pick(process.env.VITE_FIREBASE_API_KEY, process.env.FIREBASE_API_KEY);
const envAppId = pick(process.env.VITE_FIREBASE_APP_ID, process.env.FIREBASE_APP_ID);

/**
 * Prioriza las variables de entorno del servicio en Render para desplegar
 * múltiples países desde la misma rama `main`, con respaldo automático al
 * archivo base de PaTí Cuba cuando esas variables no están configuradas.
 */
export const isUsingEnvServerFirebaseConfig: boolean = Boolean(envProjectId && envApiKey);

export const serverFirebaseConfig: ServerFirebaseConfig = isUsingEnvServerFirebaseConfig
  ? {
      apiKey: envApiKey,
      authDomain: pick(
        process.env.VITE_FIREBASE_AUTH_DOMAIN,
        process.env.FIREBASE_AUTH_DOMAIN,
        `${envProjectId}.firebaseapp.com`
      ),
      projectId: envProjectId,
      storageBucket: pick(
        process.env.VITE_FIREBASE_STORAGE_BUCKET,
        process.env.FIREBASE_STORAGE_BUCKET,
        `${envProjectId}.firebasestorage.app`
      ),
      messagingSenderId: pick(
        process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
        process.env.FIREBASE_MESSAGING_SENDER_ID
      ),
      appId: envAppId || (defaultFirebaseConfig as any)?.appId || '',
      firestoreDatabaseId:
        pick(process.env.VITE_FIREBASE_DATABASE_ID, process.env.FIREBASE_DATABASE_ID) || '(default)',
    }
  : {
      ...(defaultFirebaseConfig as ServerFirebaseConfig),
      firestoreDatabaseId: (defaultFirebaseConfig as any)?.firestoreDatabaseId || '(default)',
    };
