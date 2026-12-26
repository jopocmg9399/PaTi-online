import { ComponentType, lazy } from 'react';

const RELOAD_STORAGE_KEY = 'pati_chunk_reload_at';
const RELOAD_COOLDOWN_MS = 15_000;

export function isDynamicImportError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : String(error || '');
  return (
    /Failed to fetch dynamically imported module/i.test(message) ||
    /Importing a module script failed/i.test(message) ||
    /Loading chunk [\d]+ failed/i.test(message) ||
    /ChunkLoadError/i.test(message) ||
    /error loading dynamically imported module/i.test(message)
  );
}

/**
 * Triggers at most one automatic clean reload inside a cooldown window
 * to recover from stale Vite/build module URLs after a restart or deploy.
 */
export function attemptSingleChunkReload(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const now = Date.now();
    const last = Number(window.sessionStorage.getItem(RELOAD_STORAGE_KEY) || '0');
    if (last && now - last < RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(RELOAD_STORAGE_KEY, String(now));
    if (typeof (window as any).__patiCleanReload === 'function') {
      (window as any).__patiCleanReload();
    } else {
      window.location.reload();
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Wraps React.lazy with transient retry + a single guarded reload on
 * dynamic module fetch errors (e.g. after a server restart or deploy).
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
  retries = 2
) {
  return lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const mod = await importer();
        try {
          window.sessionStorage.removeItem(RELOAD_STORAGE_KEY);
        } catch {
          // ignore storage errors
        }
        return mod;
      } catch (err) {
        lastError = err;
        if (attempt < retries && isDynamicImportError(err)) {
          await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
          continue;
        }
        break;
      }
    }

    if (isDynamicImportError(lastError)) {
      attemptSingleChunkReload();
      // Give the browser a moment to execute the reload instead of flashing ErrorBoundary
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }

    throw lastError;
  });
}
