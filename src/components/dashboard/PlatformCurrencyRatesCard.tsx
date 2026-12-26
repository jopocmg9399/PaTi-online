import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Coins, Loader2, RefreshCw, RotateCcw, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CountryCode, CountryConfigOverride, Currency, PlatformExchangeRates } from '../../types';
import {
  DEFAULT_EUR_RATE_BY_CURRENCY,
  DEFAULT_USD_RATE_BY_CURRENCY,
  formatPlatformAmount,
  resolvePlatformExchangeRates,
} from '../../utils/platformCurrency';
import { isCubaReferenceOnlyCurrency } from '../../utils/exchangeRateAuto';

interface PlatformCurrencyRatesCardProps {
  formData: {
    countryCode?: CountryCode;
    countryConfig?: CountryConfigOverride;
    platformExchangeRates?: PlatformExchangeRates;
  };
  onChange: (patch: { platformExchangeRates: PlatformExchangeRates }) => void;
  onSaveRates?: (rates: PlatformExchangeRates) => Promise<void> | void;
  savingRates?: boolean;
  readOnly?: boolean;
  compactHeader?: boolean;
}

export default function PlatformCurrencyRatesCard({
  formData,
  onChange,
  onSaveRates,
  savingRates = false,
  readOnly = false,
  compactHeader = false,
}: PlatformCurrencyRatesCardProps) {
  const rates = useMemo(
    () =>
      resolvePlatformExchangeRates({
        countryCode: formData.countryCode,
        countryConfig: formData.countryConfig,
        platformExchangeRates: formData.platformExchangeRates,
      }),
    [formData.countryCode, formData.countryConfig, formData.platformExchangeRates]
  );

  const base = rates.baseCurrency;
  const activeUsdRate =
    base === 'USD'
      ? 1
      : formData.platformExchangeRates?.baseCurrency === base
      ? formData.platformExchangeRates?.usdRate ?? rates.usdRate
      : rates.usdRate;
  const activeEurRate =
    base === 'EUR'
      ? 1
      : formData.platformExchangeRates?.baseCurrency === base
      ? formData.platformExchangeRates?.eurRate ?? rates.eurRate
      : rates.eurRate;

  const [usdDraft, setUsdDraft] = useState(String(activeUsdRate));
  const [eurDraft, setEurDraft] = useState(String(activeEurRate));
  const [editingField, setEditingField] = useState<'usd' | 'eur' | null>(null);
  const [fetchingAuto, setFetchingAuto] = useState(false);

  React.useEffect(() => {
    if (editingField !== 'usd') setUsdDraft(String(activeUsdRate));
  }, [activeUsdRate, editingField]);

  React.useEffect(() => {
    if (editingField !== 'eur') setEurDraft(String(activeEurRate));
  }, [activeEurRate, editingField]);

  const sampleAmount = base === 'CUP' || base === 'COP' || base === 'ARS' || base === 'GYD' ? 10000 : base === 'DOP' || base === 'UYU' ? 5000 : 100;
  const sampleUsd = base === 'USD' ? sampleAmount : sampleAmount / rates.usdRate;
  const sampleEur = base === 'EUR' ? sampleAmount : sampleAmount / rates.eurRate;
  const isCubaCup = isCubaReferenceOnlyCurrency(base);

  const buildMergedRates = (patch: Partial<PlatformExchangeRates>): PlatformExchangeRates => ({
    baseCurrency: base,
    usdRate: rates.usdRate,
    eurRate: rates.eurRate,
    notes: formData.platformExchangeRates?.notes || '',
    source: formData.platformExchangeRates?.source || 'manual',
    provider: formData.platformExchangeRates?.provider,
    updatedByEmail: formData.platformExchangeRates?.updatedByEmail,
    updatedByRole: formData.platformExchangeRates?.updatedByRole,
    autoSyncEnabled: formData.platformExchangeRates?.autoSyncEnabled,
    ...patch,
    updatedAt: Date.now(),
  });

  const updateRates = (patch: Partial<PlatformExchangeRates>) => {
    onChange({
      platformExchangeRates: buildMergedRates(patch),
    });
  };

  const resetDefaults = () => {
    const nextUsd = DEFAULT_USD_RATE_BY_CURRENCY[base as Currency] || 1;
    const nextEur = DEFAULT_EUR_RATE_BY_CURRENCY[base as Currency] || 1;
    setUsdDraft(String(nextUsd));
    setEurDraft(String(nextEur));
    updateRates({
      baseCurrency: base,
      usdRate: nextUsd,
      eurRate: nextEur,
      source: 'default',
      provider: undefined,
      notes: '',
    });
  };

  const handleFetchAutoRates = async () => {
    setFetchingAuto(true);
    try {
      const res = await fetch(`/api/exchange-rates/latest?currency=${encodeURIComponent(base)}`, {
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'No se pudo consultar la tasa automática en vivo.');
      }
      const nextUsd = Number(data.usdRate);
      const nextEur = Number(data.eurRate);
      if (!Number.isFinite(nextUsd) || nextUsd <= 0 || !Number.isFinite(nextEur) || nextEur <= 0) {
        throw new Error('La respuesta de divisas no trajo valores válidos.');
      }
      setUsdDraft(String(nextUsd));
      setEurDraft(String(nextEur));
      const updated = buildMergedRates({
        baseCurrency: base,
        usdRate: nextUsd,
        eurRate: nextEur,
        source: 'auto',
        provider: String(data.provider || 'open.er-api.com'),
        autoSyncEnabled: !isCubaCup,
        notes: isCubaCup
          ? 'Referencia bancaria internacional (ajusta manualmente si usas tasa informal en Cuba).'
          : `Tasa automática (${data.provider || 'referencia en vivo'})`,
      });
      onChange({ platformExchangeRates: updated });
      toast.success(
        isCubaCup
          ? `Referencia internacional cargada: 1 USD = ${nextUsd} ${base}. Recuerda revisar antes de guardar.`
          : `Tasas actualizadas en vivo: 1 USD = ${nextUsd} ${base} · 1 EUR = ${nextEur} ${base}`
      );
    } catch (err: any) {
      toast.error(err?.message || 'Error consultando la tasa automática.');
    } finally {
      setFetchingAuto(false);
    }
  };

  const sourceMeta = formData.platformExchangeRates?.source;
  const updatedAtLabel = formData.platformExchangeRates?.updatedAt
    ? new Date(formData.platformExchangeRates.updatedAt).toLocaleString('es', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;
  const editorRoleLabel =
    formData.platformExchangeRates?.updatedByRole === 'shareholder'
      ? 'Socio local'
      : formData.platformExchangeRates?.updatedByRole === 'admin'
      ? 'Administrador'
      : null;

  return (
    <div className={compactHeader ? 'space-y-4' : 'pt-5 border-t border-border space-y-4'}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-sky-700 dark:text-sky-300 flex items-center gap-1.5 flex-wrap">
            <ArrowRightLeft className="w-4 h-4 text-sky-500" />
            Moneda Base del País + Tipos de Cambio USD y EUR
            <Badge variant="outline" className="text-[9px] font-black">
              {sourceMeta === 'auto'
                ? 'Automática en vivo'
                : sourceMeta === 'default'
                ? 'Sugerida'
                : 'Manual'}
            </Badge>
          </h4>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Moneda base: <strong>{rates.baseLabel}</strong>. Usa la consulta automática en vivo o ajusta manualmente las tasas para que reportes, liquidaciones y comisiones reflejen el valor real.
          </p>
        </div>
        {!readOnly && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              size="sm"
              onClick={handleFetchAutoRates}
              disabled={fetchingAuto}
              className="h-8 rounded-xl text-[11px] font-black gap-1.5 bg-sky-600 hover:bg-sky-700 text-white"
            >
              {fetchingAuto ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
              Actualizar en vivo
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={resetDefaults}
              className="h-8 rounded-xl text-[11px] font-bold gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Sugeridas
            </Button>
          </div>
        )}
      </div>

      {isCubaCup && (
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-800 dark:text-amber-300">
          En <strong>Cuba (CUP)</strong> el proveedor automático devuelve la referencia bancaria internacional; puedes mantener tu tasa manual operativa cuando difiera del cambio de mercado.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-muted/40 border border-border space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-muted-foreground">Moneda Base</span>
            <Badge variant="outline" className="text-[10px] font-black">
              {base}
            </Badge>
          </div>
          <div className="text-lg font-black text-foreground flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-amber-500" />
            {rates.baseSymbol} ({base})
          </div>
          <p className="text-[10px] text-muted-foreground">
            {updatedAtLabel
              ? `Actualizada: ${updatedAtLabel}${editorRoleLabel ? ` · por ${editorRoleLabel}` : ''}`
              : 'Se asigna automáticamente según el país activo.'}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/30 space-y-1.5">
          <label className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center justify-between">
            <span>1 USD equivale a ({base})</span>
            <span className="font-mono text-[10px]">USD → {base}</span>
          </label>
          <Input
            type="number"
            step="0.01"
            min="0.0001"
            disabled={readOnly || base === 'USD'}
            value={base === 'USD' ? '1' : usdDraft}
            onFocus={() => setEditingField('usd')}
            onBlur={() => {
              setEditingField(null);
              const parsed = Number(usdDraft.replace(',', '.'));
              if (Number.isFinite(parsed) && parsed > 0) {
                setUsdDraft(String(parsed));
                updateRates({ usdRate: parsed, source: 'manual' });
              } else {
                setUsdDraft(String(activeUsdRate));
              }
            }}
            onChange={(e) => {
              const raw = e.target.value;
              setUsdDraft(raw);
              const val = Number(raw.replace(',', '.'));
              if (raw.trim() !== '' && Number.isFinite(val) && val > 0) {
                updateRates({ usdRate: val, source: 'manual' });
              }
            }}
            className="h-9 rounded-xl font-black text-sm tabular-nums bg-background"
          />
          <p className="text-[10px] text-muted-foreground">
            {base === 'USD' ? 'Ya estás operando en USD.' : `Ejemplo: ${formatPlatformAmount(sampleAmount, base)} ≈ ${formatPlatformAmount(sampleUsd, 'USD')}`}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-indigo-500/5 border border-indigo-500/30 space-y-1.5">
          <label className="text-[11px] font-bold text-indigo-800 dark:text-indigo-300 flex items-center justify-between">
            <span>1 EUR equivale a ({base})</span>
            <span className="font-mono text-[10px]">EUR → {base}</span>
          </label>
          <Input
            type="number"
            step="0.01"
            min="0.0001"
            disabled={readOnly || base === 'EUR'}
            value={base === 'EUR' ? '1' : eurDraft}
            onFocus={() => setEditingField('eur')}
            onBlur={() => {
              setEditingField(null);
              const parsed = Number(eurDraft.replace(',', '.'));
              if (Number.isFinite(parsed) && parsed > 0) {
                setEurDraft(String(parsed));
                updateRates({ eurRate: parsed, source: 'manual' });
              } else {
                setEurDraft(String(activeEurRate));
              }
            }}
            onChange={(e) => {
              const raw = e.target.value;
              setEurDraft(raw);
              const val = Number(raw.replace(',', '.'));
              if (raw.trim() !== '' && Number.isFinite(val) && val > 0) {
                updateRates({ eurRate: val, source: 'manual' });
              }
            }}
            className="h-9 rounded-xl font-black text-sm tabular-nums bg-background"
          />
          <p className="text-[10px] text-muted-foreground">
            {base === 'EUR' ? 'Ya estás operando en EUR.' : `Ejemplo: ${formatPlatformAmount(sampleAmount, base)} ≈ ${formatPlatformAmount(sampleEur, 'EUR')}`}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
        <div className="flex-1">
          <label className="text-[11px] font-bold text-muted-foreground">Nota o fuente de referencia de las tasas (opcional)</label>
          <Input
            disabled={readOnly}
            value={formData.platformExchangeRates?.notes || ''}
            onChange={(e) => updateRates({ notes: e.target.value })}
            placeholder="Ej. Tasa diaria / Banco Central / Casa de cambio local"
            className="mt-1 h-9 rounded-xl text-xs"
          />
        </div>
        {onSaveRates && !readOnly && (
          <Button
            type="button"
            onClick={() => onSaveRates(buildMergedRates({}))}
            disabled={savingRates}
            className="h-9 rounded-xl text-xs font-black gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
          >
            {savingRates ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Guardar tasa del país
          </Button>
        )}
      </div>
    </div>
  );
}
