import React, { useMemo, useState } from 'react';
import {
  Globe2,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Circle,
  MapPin,
  CreditCard,
  Phone,
  Database,
  FileText,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { activeFirebaseConfig as firebaseConfig, isUsingEnvFirebaseConfig } from '../../config/firebaseRuntime';
import { CountryCode, CountryConfigOverride, Currency, PlatformSettings } from '../../types';
import {
  COUNTRY_PRESETS,
  COUNTRY_PRESET_LIST,
  CURRENCY_METADATA,
  clearCountryPreviewOverride,
  getCloneReadinessChecklist,
  getEnvDefaultCountryCode,
  isCubaProfile,
  isUsingOriginalCubaFirebase,
  resolveActiveCountryProfile,
  setCountryPreviewOverride,
} from '../../config/countryProfiles';
import { useActiveCountryProfile } from '../../hooks/useActiveCountryProfile';
import CountryFlagBadge from '../CountryFlagBadge';
import { PaTiCartMedallion, PaTiEmblem } from '../PlatformLogo';

interface MultiCountrySettingsCardProps {
  formData: {
    countryCode?: CountryCode;
    countryConfig?: CountryConfigOverride;
    platformBrandName?: string;
    platformTagline?: string;
    platformLegalText?: string;
    supportWhatsapp?: string;
    supportPhone?: string;
    supportEmail?: string;
    supportAddress?: string;
  };
  onChange: (patch: Record<string, any>) => void;
}

const SELECTABLE_CURRENCIES: Currency[] = ['CUP', 'DOP', 'UYU', 'MXN', 'COP', 'ARS', 'USD', 'EUR'];

export default function MultiCountrySettingsCard({ formData, onChange }: MultiCountrySettingsCardProps) {
  const [showChecklist, setShowChecklist] = useState(true);
  const [showAdvancedPayments, setShowAdvancedPayments] = useState(false);
  const { profile: browserPreviewProfile, isPreviewActive } = useActiveCountryProfile();
  const [selectedPreviewCountry, setSelectedPreviewCountry] = useState<CountryCode>(
    isPreviewActive && browserPreviewProfile.code !== 'CU' ? browserPreviewProfile.code : 'DO'
  );

  const settingsView: Partial<PlatformSettings> = useMemo(
    () => ({
      countryCode: formData.countryCode || getEnvDefaultCountryCode(),
      countryConfig: formData.countryConfig,
      platformBrandName: formData.platformBrandName,
      platformTagline: formData.platformTagline,
      platformLegalText: formData.platformLegalText,
      supportWhatsapp: formData.supportWhatsapp,
      supportPhone: formData.supportPhone,
      supportEmail: formData.supportEmail,
      supportAddress: formData.supportAddress,
    }),
    [formData]
  );

  const activeProfile = useMemo(() => resolveActiveCountryProfile(settingsView), [settingsView]);
  const projectId = (firebaseConfig as any)?.projectId || '';
  const databaseId = (firebaseConfig as any)?.firestoreDatabaseId || '(default)';
  const usingCubaDb = useMemo(
    () => isUsingOriginalCubaFirebase(projectId, databaseId),
    [projectId, databaseId]
  );
  const checklist = useMemo(
    () => getCloneReadinessChecklist({ projectId, databaseId, platformSettings: settingsView }),
    [projectId, databaseId, settingsView]
  );
  const doneCount = checklist.filter((c) => c.done).length;

  const updateCountryConfig = (patch: Partial<CountryConfigOverride>) => {
    const prev = formData.countryConfig || {};
    onChange({
      countryCode: activeProfile.code,
      countryConfig: {
        ...prev,
        ...patch,
      },
    });
  };

  const updatePaymentLabel = (key: keyof typeof activeProfile.paymentLabels, value: string) => {
    const prev = formData.countryConfig || {};
    onChange({
      countryCode: activeProfile.code,
      countryConfig: {
        ...prev,
        paymentLabels: {
          ...(prev.paymentLabels || {}),
          [key]: value,
        },
      },
    });
  };

  const handleSelectCountryPreset = (code: CountryCode) => {
    const preset = COUNTRY_PRESETS[code];
    if (!preset) return;
    onChange({
      countryCode: code,
      countryConfig: {
        code,
        name: preset.name,
        flag: preset.flag,
        defaultCurrency: preset.defaultCurrency,
        secondaryCurrencies: preset.secondaryCurrencies,
        currencySymbol: preset.currencySymbol,
        phoneCountryCode: preset.phoneCountryCode,
        phoneLocalLength: preset.phoneLocalLength,
        phonePlaceholder: preset.phonePlaceholder,
        regionLabel: preset.regionLabel,
        cityLabel: preset.cityLabel,
        localityPlaceholder: preset.localityPlaceholder,
        defaultRegion: preset.defaultRegion,
        defaultCity: preset.defaultCity,
        mapCenterLat: preset.mapCenter[0],
        mapCenterLng: preset.mapCenter[1],
        mapZoom: preset.mapZoom,
        useCubaPaymentRails: preset.useCubaPaymentRails,
        hideMlcCurrency: preset.hideMlcCurrency,
        locale: preset.locale,
        paymentLabels: { ...preset.paymentLabels },
        showFlagOnLogo: formData.countryConfig?.showFlagOnLogo ?? true,
        flagUrl: undefined,
      },
    });
  };

  const handleResetToCuba = () => {
    handleSelectCountryPreset('CU');
    onChange({
      countryCode: 'CU',
      countryConfig: undefined,
    });
  };

  const isCuba = isCubaProfile(activeProfile);

  return (
    <div className="pt-5 border-t border-border space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-foreground flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-sky-500" />
            Configuración Multi-País y Despliegue Seguro
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Mantén <strong>Cuba (CU)</strong> intacto aquí. Para otro país no necesitas clonar ni duplicar repositorios: crea un servicio nuevo en Render apuntando a la misma rama <strong>main</strong> con su propio proyecto Firebase en variables de entorno.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs font-bold gap-1.5">
            <CountryFlagBadge
              countryCode={activeProfile.code}
              flagUrl={activeProfile.flagUrl}
              title={activeProfile.name}
              className="w-4 h-[11px] shrink-0"
            />
            <span>{activeProfile.name}</span>
            <span className="text-muted-foreground">· {activeProfile.defaultCurrency}</span>
          </Badge>
          {!isCuba && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleResetToCuba}
              className="h-8 rounded-xl text-[11px] font-bold gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Volver a Cuba
            </Button>
          )}
        </div>
      </div>

      {/* Browser-Only Live Simulation Mode (Zero Risk to Cuba DB) */}
      <div className="rounded-2xl border border-sky-500/40 bg-sky-500/5 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center flex-wrap gap-2">
            <CountryFlagBadge
              countryCode={isPreviewActive ? browserPreviewProfile.code : selectedPreviewCountry}
              title={
                isPreviewActive
                  ? browserPreviewProfile.name
                  : COUNTRY_PRESETS[selectedPreviewCountry]?.name || 'País seleccionado'
              }
              className="w-5 h-[14px] shrink-0"
            />
            <span className="text-xs font-black text-foreground">
              {isPreviewActive
                ? `Modo prueba activo en este navegador: ${browserPreviewProfile.name} (${browserPreviewProfile.defaultCurrency})`
                : '¿Quieres revisar toda la app como si estuvieras en otro país?'}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            {isPreviewActive
              ? 'Estás navegando, viendo logos, monedas, regiones y checkout como ese país. La base de datos real de PaTí Cuba sigue intacta.'
              : 'Elige un país y activa la simulación local en tu navegador (sin modificar la base de datos de PaTí Cuba) para revisar portada, plaza, mapa, carrito, checkout y logos.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label="Elegir país para simular"
            value={selectedPreviewCountry}
            onChange={(e) => {
              const code = e.target.value as CountryCode;
              setSelectedPreviewCountry(code);
              if (isPreviewActive) {
                setCountryPreviewOverride(code);
              }
            }}
            className="h-9 rounded-xl border border-sky-500/40 bg-background px-3 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          >
            {COUNTRY_PRESET_LIST.filter((p) => p.code !== 'CU').map((preset) => (
              <option key={preset.code} value={preset.code}>
                {preset.name} ({preset.defaultCurrency})
              </option>
            ))}
          </select>

          {!isPreviewActive || browserPreviewProfile.code !== selectedPreviewCountry ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setCountryPreviewOverride(selectedPreviewCountry);
              }}
              className="h-9 rounded-xl text-xs font-black bg-sky-600 hover:bg-sky-700 text-white gap-1.5"
            >
              <CountryFlagBadge countryCode={selectedPreviewCountry} className="w-4 h-[11px] shrink-0" />
              Probar como {COUNTRY_PRESETS[selectedPreviewCountry]?.name || selectedPreviewCountry}
            </Button>
          ) : null}

          {isPreviewActive && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                clearCountryPreviewOverride();
              }}
              className="h-9 rounded-xl text-xs font-bold gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Salir a Cuba real
            </Button>
          )}
        </div>
      </div>

      {/* Firebase Separation Safety Banner */}
      <div
        className={`rounded-2xl border p-4 space-y-3 ${
          usingCubaDb
            ? 'bg-amber-500/5 border-amber-500/40'
            : 'bg-emerald-500/5 border-emerald-500/40'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            {usingCubaDb ? (
              <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            )}
            <div className="min-w-0 space-y-1">
              <div className="flex items-center flex-wrap gap-2">
                <span className="text-xs font-black text-foreground">
                  {usingCubaDb
                    ? 'Conectado a la base de datos original de PaTí Cuba'
                    : 'Base de datos independiente de PaTí Cuba'}
                </span>
                <Badge
                  variant="outline"
                  className="text-[10px] font-mono gap-1"
                >
                  <Database className="w-3 h-3" />
                  {projectId || 'sin-proyecto'}
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {usingCubaDb
                  ? 'Esta instancia usa el proyecto Firebase original de Cuba. No cambies el país aquí para producción: para lanzar otro país, crea un servicio nuevo en Render desde la misma rama main y define allí sus variables VITE_FIREBASE_*.'
                  : isUsingEnvFirebaseConfig
                  ? 'Excelente: este servicio lee un proyecto Firebase independiente desde las variables de entorno de Render, por lo que no se mezclan tiendas ni pedidos con PaTí Cuba.'
                  : 'Excelente: este proyecto apunta a una instancia distinta de Firebase, por lo que no se mezclarán tiendas ni pedidos con PaTí Cuba.'}
              </p>
              <p className="text-[10px] font-mono text-muted-foreground break-all">
                DB ID actual: {databaseId} · Origen: {isUsingEnvFirebaseConfig ? 'Variables de entorno (Render)' : 'Archivo base (firebase-applet-config.json)'}
              </p>
              {usingCubaDb && showChecklist && (
                <div className="pt-1.5 text-[10px] font-mono text-amber-800 dark:text-amber-300 bg-amber-500/10 rounded-lg px-2.5 py-2 border border-amber-500/25">
                  Variables en Render para cada país nuevo: VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_APP_ID, VITE_FIREBASE_STORAGE_BUCKET, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_DATABASE_ID, GEMINI_API_KEY, MASTER_HUB_TOKEN.
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowChecklist((v) => !v)}
            className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-foreground/80 hover:text-foreground px-2 py-1 rounded-lg hover:bg-background/60 transition-colors"
          >
            <span>{doneCount}/{checklist.length}</span>
            {showChecklist ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {showChecklist && (
          <div className="pt-2.5 border-t border-border/50 grid grid-cols-1 md:grid-cols-2 gap-2">
            {checklist.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-2 rounded-xl bg-background/70 border border-border/60 p-2.5"
              >
                {item.done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <Circle
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      item.severity === 'critical' ? 'text-amber-500' : 'text-muted-foreground'
                    }`}
                  />
                )}
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-foreground leading-snug">
                    {item.label}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5 leading-snug">
                    {item.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 1-Click Country Preset Selector */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-foreground block">
          1. Selecciona el país base de esta instancia
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {COUNTRY_PRESET_LIST.map((preset) => {
            const selected = activeProfile.code === preset.code;
            return (
              <button
                key={preset.code}
                type="button"
                onClick={() => handleSelectCountryPreset(preset.code)}
                className={`text-left p-2.5 rounded-xl border transition-all flex flex-col gap-0.5 ${
                  selected
                    ? 'bg-sky-500/10 border-sky-500 ring-1 ring-sky-500/30 text-foreground'
                    : 'bg-background border-border hover:border-sky-500/40 text-foreground'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <CountryFlagBadge
                    countryCode={preset.code}
                    title={preset.name}
                    className="w-5 h-[14px] shrink-0"
                  />
                  <span className="text-[10px] font-mono font-bold text-muted-foreground">
                    {preset.defaultCurrency}
                  </span>
                </div>
                <span className="text-xs font-bold truncate mt-1">{preset.name}</span>
                <span className="text-[10px] text-muted-foreground">
                  WhatsApp {preset.phoneDisplayPrefix}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-muted-foreground">
          Al cambiar de país aquí solo actualizas la vista previa del formulario; nada se aplica hasta que presiones <strong>Guardar Cambios</strong>.
        </p>
      </div>

      {/* Live Preview: Platform Logo with Country Flag vs Centered Store Cart Logo */}
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-black text-foreground block">
              Vista previa de Logos (Plataforma y Carrito de Tiendas)
            </span>
            <span className="text-[11px] text-muted-foreground">
              El logo desplazado hacia abajo muestra la bandera de <strong>{activeProfile.name}</strong> en la parte superior; el logo centrado se usa para el carrito de cada tienda.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-4 p-3 rounded-xl bg-background border border-border">
            <PaTiEmblem
              size={80}
              countryCode={activeProfile.code}
              showFlag={activeProfile.showFlagOnLogo !== false}
              flagUrl={activeProfile.flagUrl}
            />
            <div className="min-w-0">
              <span className="text-xs font-black text-foreground block">
                Logo de la Plataforma
              </span>
              <span className="text-[11px] text-muted-foreground block mt-0.5 leading-snug">
                Cabecera, portada, pie y panel principal con bandera de {activeProfile.name}.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 p-3 rounded-xl bg-background border border-border">
            <PaTiCartMedallion size={80} showBadge count={3} />
            <div className="min-w-0">
              <span className="text-xs font-black text-foreground block">
                Carrito de Tiendas
              </span>
              <span className="text-[11px] text-muted-foreground block mt-0.5 leading-snug">
                Logo centrado verticalmente para el botón del carrito en cada tienda (sin bandera).
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border/60">
          <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-background border border-border cursor-pointer">
            <input
              type="checkbox"
              checked={activeProfile.showFlagOnLogo !== false}
              onChange={(e) => updateCountryConfig({ showFlagOnLogo: e.target.checked })}
              className="mt-0.5 accent-amber-600"
            />
            <div>
              <span className="text-xs font-bold text-foreground block">
                Mostrar bandera sobre el logo de la plataforma
              </span>
              <span className="text-[10px] text-muted-foreground">
                Superpone automáticamente la bandera del país seleccionado en el espacio superior.
              </span>
            </div>
          </label>

          <div>
            <label className="text-xs font-bold text-foreground block">
              URL de bandera personalizada (opcional)
            </label>
            <Input
              value={formData.countryConfig?.flagUrl || ''}
              onChange={(e) => updateCountryConfig({ flagUrl: e.target.value })}
              placeholder="Ej. https://.../mi-bandera.svg o .png"
              className="mt-1 h-9 rounded-xl text-xs"
            />
            <span className="text-[10px] text-muted-foreground">
              Si lo dejas vacío, se usa la bandera integrada de {activeProfile.name}.
            </span>
          </div>
        </div>
      </div>

      {/* Core Regional Settings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 rounded-2xl bg-muted/30 border border-border">
        <div>
          <label className="text-xs font-bold text-foreground">Moneda Principal</label>
          <select
            value={activeProfile.defaultCurrency}
            onChange={(e) => {
              const nextCurr = e.target.value as Currency;
              updateCountryConfig({
                defaultCurrency: nextCurr,
                currencySymbol: CURRENCY_METADATA[nextCurr]?.symbol || '$',
              });
            }}
            className="mt-1 w-full h-10 px-3 rounded-xl border border-input bg-background text-xs font-bold focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {SELECTABLE_CURRENCIES.map((curr) => (
              <option key={curr} value={curr}>
                {CURRENCY_METADATA[curr]?.label || curr}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-foreground flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-emerald-500" />
            Prefijo WhatsApp
          </label>
          <Input
            value={formData.countryConfig?.phoneCountryCode ?? activeProfile.phoneCountryCode}
            onChange={(e) =>
              updateCountryConfig({
                phoneCountryCode: e.target.value.replace(/\D/g, ''),
              })
            }
            placeholder={activeProfile.phoneCountryCode}
            className="mt-1 h-10 rounded-xl font-mono text-xs"
          />
          <span className="text-[10px] text-muted-foreground">
            Ej: 53 Cuba · 1 RD · 598 Uruguay · 52 MX
          </span>
        </div>

        <div>
          <label className="text-xs font-bold text-foreground">Etiqueta Región</label>
          <Input
            value={formData.countryConfig?.regionLabel ?? activeProfile.regionLabel}
            onChange={(e) => updateCountryConfig({ regionLabel: e.target.value })}
            placeholder="Provincia / Departamento / Estado"
            className="mt-1 h-10 rounded-xl text-xs"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-foreground">Etiqueta Ciudad</label>
          <Input
            value={formData.countryConfig?.cityLabel ?? activeProfile.cityLabel}
            onChange={(e) => updateCountryConfig({ cityLabel: e.target.value })}
            placeholder="Municipio / Ciudad / Distrito"
            className="mt-1 h-10 rounded-xl text-xs"
          />
        </div>

        {/* Map Center */}
        <div className="sm:col-span-2 lg:col-span-4 pt-2 border-t border-border/60 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-bold text-foreground flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-sky-500" />
              Centro Mapa (Latitud)
            </label>
            <Input
              type="number"
              step="0.0001"
              value={formData.countryConfig?.mapCenterLat ?? activeProfile.mapCenter[0]}
              onChange={(e) => updateCountryConfig({ mapCenterLat: Number(e.target.value) })}
              className="mt-1 h-9 rounded-xl font-mono text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground">Centro Mapa (Longitud)</label>
            <Input
              type="number"
              step="0.0001"
              value={formData.countryConfig?.mapCenterLng ?? activeProfile.mapCenter[1]}
              onChange={(e) => updateCountryConfig({ mapCenterLng: Number(e.target.value) })}
              className="mt-1 h-9 rounded-xl font-mono text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground">Zoom Inicial del Mapa</label>
            <Input
              type="number"
              min={3}
              max={15}
              value={formData.countryConfig?.mapZoom ?? activeProfile.mapZoom}
              onChange={(e) => updateCountryConfig({ mapZoom: Number(e.target.value) })}
              className="mt-1 h-9 rounded-xl font-mono text-xs"
            />
          </div>
        </div>

        {/* Cuba Payment Rails Toggles */}
        <div className="sm:col-span-2 lg:col-span-4 pt-2 border-t border-border/60 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-background border border-border cursor-pointer">
            <input
              type="checkbox"
              checked={!activeProfile.useCubaPaymentRails}
              onChange={(e) =>
                updateCountryConfig({
                  useCubaPaymentRails: !e.target.checked,
                  hideMlcCurrency: e.target.checked ? true : activeProfile.hideMlcCurrency,
                })
              }
              className="mt-0.5 accent-sky-600"
            />
            <div>
              <span className="text-xs font-bold text-foreground block">
                Ocultar rieles exclusivos de Cuba
              </span>
              <span className="text-[10px] text-muted-foreground">
                Desactiva menciones a Transfermóvil y EnZona en Checkout, Carrito y WhatsApp.
              </span>
            </div>
          </label>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-background border border-border cursor-pointer">
            <input
              type="checkbox"
              checked={activeProfile.hideMlcCurrency}
              onChange={(e) => updateCountryConfig({ hideMlcCurrency: e.target.checked })}
              className="mt-0.5 accent-sky-600"
            />
            <div>
              <span className="text-xs font-bold text-foreground block">
                Ocultar moneda MLC
              </span>
              <span className="text-[10px] text-muted-foreground">
                Muestra solo {activeProfile.defaultCurrency} y divisas locales/internacionales del país elegido.
              </span>
            </div>
          </label>
        </div>
      </div>

      {/* Local Payment Methods Labels */}
      <div className="rounded-2xl border border-border p-4 space-y-3">
        <button
          type="button"
          onClick={() => setShowAdvancedPayments((v) => !v)}
          className="w-full flex items-center justify-between gap-2 text-left"
        >
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-500" />
            <div>
              <span className="text-xs font-black text-foreground block">
                Métodos de Pago Locales Visibles en Checkout / WhatsApp
              </span>
              <span className="text-[10px] text-muted-foreground">
                {activeProfile.paymentLabels.transferLabel} ({activeProfile.paymentLabels.transferSubtitle}) ·{' '}
                {activeProfile.paymentLabels.digitalLabel} · {activeProfile.paymentLabels.cashLabel}
              </span>
            </div>
          </div>
          {showAdvancedPayments ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
          )}
        </button>

        {showAdvancedPayments && (
          <div className="pt-3 border-t border-border/60 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-2 p-3 rounded-xl bg-muted/25 border border-border/60">
              <span className="text-[11px] font-black text-foreground">Método 1: Transferencia</span>
              <Input
                value={activeProfile.paymentLabels.transferLabel}
                onChange={(e) => updatePaymentLabel('transferLabel', e.target.value)}
                placeholder="Transferencia Bancaria"
                className="h-9 rounded-lg text-xs"
              />
              <Input
                value={activeProfile.paymentLabels.transferSubtitle}
                onChange={(e) => updatePaymentLabel('transferSubtitle', e.target.value)}
                placeholder="Ej. Popular / BHD / BROU"
                className="h-9 rounded-lg text-xs"
              />
              <Textarea
                rows={2}
                value={activeProfile.paymentLabels.transferInstructions}
                onChange={(e) => updatePaymentLabel('transferInstructions', e.target.value)}
                className="rounded-lg text-[11px]"
              />
            </div>

            <div className="space-y-2 p-3 rounded-xl bg-muted/25 border border-border/60">
              <span className="text-[11px] font-black text-foreground">Método 2: Pago Digital</span>
              <Input
                value={activeProfile.paymentLabels.digitalLabel}
                onChange={(e) => updatePaymentLabel('digitalLabel', e.target.value)}
                placeholder="Ej. Mercado Pago / Zelle"
                className="h-9 rounded-lg text-xs"
              />
              <Input
                value={activeProfile.paymentLabels.digitalSubtitle}
                onChange={(e) => updatePaymentLabel('digitalSubtitle', e.target.value)}
                placeholder="Subtítulo breve"
                className="h-9 rounded-lg text-xs"
              />
              <Textarea
                rows={2}
                value={activeProfile.paymentLabels.digitalInstructions}
                onChange={(e) => updatePaymentLabel('digitalInstructions', e.target.value)}
                className="rounded-lg text-[11px]"
              />
            </div>

            <div className="space-y-2 p-3 rounded-xl bg-muted/25 border border-border/60">
              <span className="text-[11px] font-black text-foreground">Método 3: Efectivo</span>
              <Input
                value={activeProfile.paymentLabels.cashLabel}
                onChange={(e) => updatePaymentLabel('cashLabel', e.target.value)}
                placeholder="Efectivo"
                className="h-9 rounded-lg text-xs"
              />
              <Input
                value={activeProfile.paymentLabels.cashSubtitle}
                onChange={(e) => updatePaymentLabel('cashSubtitle', e.target.value)}
                placeholder="Contra entrega"
                className="h-9 rounded-lg text-xs"
              />
              <Textarea
                rows={2}
                value={activeProfile.paymentLabels.cashInstructions}
                onChange={(e) => updatePaymentLabel('cashInstructions', e.target.value)}
                className="rounded-lg text-[11px]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Brand Name & Legal Text for Cloned Markets */}
      <div className="rounded-2xl border border-border p-4 space-y-3">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-amber-500" />
          <div>
            <span className="text-xs font-black text-foreground block">
              Marca Pública y Aviso Legal de la Plaza (Opcional)
            </span>
            <span className="text-[10px] text-muted-foreground">
              Si se dejan vacíos, se mantienen intactos los textos originales de PaTí Cuba.
            </span>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-foreground">Nombre de Marca / Plaza</label>
            <Input
              value={formData.platformBrandName || ''}
              onChange={(e) => onChange({ platformBrandName: e.target.value })}
              placeholder={`Ej. PaTí ${activeProfile.defaultBrandSuffix}`}
              className="mt-1 h-9 rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground">Subtítulo / Eslogan</label>
            <Input
              value={formData.platformTagline || ''}
              onChange={(e) => onChange({ platformTagline: e.target.value })}
              placeholder={activeProfile.defaultTagline}
              className="mt-1 h-9 rounded-xl text-xs"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-bold text-foreground">Texto Legal / Jurisdicción</label>
          <Textarea
            rows={2}
            value={formData.platformLegalText || ''}
            onChange={(e) => onChange({ platformLegalText: e.target.value })}
            placeholder={activeProfile.defaultLegalNotice}
            className="mt-1 rounded-xl text-xs"
          />
        </div>
      </div>
    </div>
  );
}
