import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Settings, X, ShieldCheck } from 'lucide-react';
import { CountryCode } from '../types';
import {
  COUNTRY_PRESETS,
  COUNTRY_PRESET_LIST,
  clearCountryPreviewOverride,
  setCountryPreviewOverride,
} from '../config/countryProfiles';
import { useActiveCountryProfile } from '../hooks/useActiveCountryProfile';
import CountryFlagBadge from './CountryFlagBadge';

/**
 * Barra discreta de Modo Prueba Local por País.
 * - Solo aparece cuando se activa la simulación local (ej. ?previewCountry=DO o desde Configuración).
 * - Nunca escribe en la base de datos de PaTí Cuba.
 */
export default function CountryPreviewBanner() {
  const location = useLocation();
  const { profile, isPreviewActive } = useActiveCountryProfile();

  // Permite activar o desactivar la simulación directamente por URL (?previewCountry=DO o ?previewCountry=off)
  useEffect(() => {
    try {
      const params = new URLSearchParams(location.search);
      const param = params.get('previewCountry');
      if (!param) return;
      const normalized = param.trim().toUpperCase();
      if (normalized === 'OFF' || normalized === 'CLEAR' || normalized === 'RESET' || normalized === 'NONE') {
        clearCountryPreviewOverride();
        return;
      }
      if (normalized in COUNTRY_PRESETS) {
        setCountryPreviewOverride(normalized as CountryCode);
      }
    } catch {
      // safe fallback
    }
  }, [location.search]);

  if (!isPreviewActive) return null;

  const isDashboard = location.pathname.toLowerCase().startsWith('/dashboard');

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-[90] w-[calc(100%-1.5rem)] max-w-5xl px-3 sm:px-4 py-2 rounded-2xl bg-slate-950/95 text-white border border-amber-400/50 shadow-2xl backdrop-blur-md flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 text-xs"
    >
      <div className="flex items-center gap-2 min-w-0">
        <CountryFlagBadge
          countryCode={profile.code}
          flagUrl={profile.flagUrl}
          title={profile.name}
          className="w-5 h-[14px] shrink-0"
        />
        <span className="font-black text-amber-300 whitespace-nowrap">
          Modo Prueba: {profile.name}
        </span>
        <span className="hidden sm:inline text-slate-300 whitespace-nowrap">
          {profile.defaultCurrency} · {profile.phoneDisplayPrefix}
        </span>
        <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 rounded-full px-2 py-0.5 whitespace-nowrap">
          <ShieldCheck className="w-3 h-3 shrink-0" />
          Sin afectar Cuba
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 ml-auto">
        <select
          aria-label="Cambiar país simulado"
          value={profile.code}
          onChange={(e) => {
            const next = e.target.value as CountryCode;
            if (next in COUNTRY_PRESETS) {
              setCountryPreviewOverride(next);
            }
          }}
          className="h-7 px-2 rounded-lg bg-slate-800 border border-slate-600 text-[11px] font-bold text-white focus:outline-none focus:ring-1 focus:ring-amber-400 cursor-pointer"
        >
          {COUNTRY_PRESET_LIST.map((preset) => (
            <option key={preset.code} value={preset.code} className="bg-slate-900 text-white">
              {preset.name} ({preset.defaultCurrency})
            </option>
          ))}
        </select>

        {!isDashboard && (
          <Link
            to="/Dashboard/settings"
            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] whitespace-nowrap transition-colors"
          >
            <Settings className="w-3 h-3 shrink-0" />
            <span className="hidden sm:inline">Configurar</span>
          </Link>
        )}

        <button
          type="button"
          onClick={() => clearCountryPreviewOverride()}
          className="inline-flex items-center gap-1 h-7 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] whitespace-nowrap border border-slate-600 transition-colors cursor-pointer"
          title="Salir del modo prueba y volver a Cuba real"
        >
          <X className="w-3 h-3 shrink-0" />
          <span>Salir</span>
        </button>
      </div>
    </div>
  );
}
