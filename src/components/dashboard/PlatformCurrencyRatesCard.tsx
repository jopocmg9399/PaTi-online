import React, { useMemo } from 'react';
import { ArrowRightLeft, Coins, RotateCcw } from 'lucide-react';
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

interface PlatformCurrencyRatesCardProps {
  formData: {
    countryCode?: CountryCode;
    countryConfig?: CountryConfigOverride;
    platformExchangeRates?: PlatformExchangeRates;
  };
  onChange: (patch: { platformExchangeRates: PlatformExchangeRates }) => void;
}

export default function PlatformCurrencyRatesCard({ formData, onChange }: PlatformCurrencyRatesCardProps) {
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

  const [usdDraft, setUsdDraft] = React.useState(String(activeUsdRate));
  const [eurDraft, setEurDraft] = React.useState(String(activeEurRate));
  const [editingField, setEditingField] = React.useState<'usd' | 'eur' | null>(null);

  React.useEffect(() => {
    if (editingField !== 'usd') setUsdDraft(String(activeUsdRate));
  }, [activeUsdRate, editingField]);

  React.useEffect(() => {
    if (editingField !== 'eur') setEurDraft(String(activeEurRate));
  }, [activeEurRate, editingField]);

  const sampleAmount = base === 'CUP' || base === 'COP' || base === 'ARS' ? 10000 : base === 'DOP' || base === 'UYU' ? 5000 : 100;
  const sampleUsd = base === 'USD' ? sampleAmount : sampleAmount / rates.usdRate;
  const sampleEur = base === 'EUR' ? sampleAmount : (sampleAmount / rates.eurRate);

  const updateRates = (patch: Partial<PlatformExchangeRates>) => {
    onChange({
      platformExchangeRates: {
        baseCurrency: base,
        usdRate: rates.usdRate,
        eurRate: rates.eurRate,
        notes: formData.platformExchangeRates?.notes || '',
        ...patch,
        updatedAt: Date.now(),
      },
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
      notes: '',
    });
  };

  return (
    <div className="pt-5 border-t border-border space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
            <ArrowRightLeft className="w-4 h-4 text-sky-500" />
            Moneda Base del País + Tipos de Cambio USD y EUR
          </h4>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            La moneda base proviene del país activo (<strong>{rates.baseLabel}</strong>). Define aquí el cambio oficial o de referencia a <strong>USD</strong> y <strong>EUR</strong> para mostrar equivalencias en reportes, liquidaciones y accionistas.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={resetDefaults}
          className="h-8 rounded-xl text-[11px] font-bold gap-1 shrink-0"
        >
          <RotateCcw className="w-3 h-3" />
          Tasas sugeridas
        </Button>
      </div>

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
            Se cambia automáticamente desde el selector de país arriba.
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
            disabled={base === 'USD'}
            value={base === 'USD' ? '1' : usdDraft}
            onFocus={() => setEditingField('usd')}
            onBlur={() => {
              setEditingField(null);
              const parsed = Number(usdDraft.replace(',', '.'));
              if (Number.isFinite(parsed) && parsed > 0) {
                setUsdDraft(String(parsed));
                updateRates({ usdRate: parsed });
              } else {
                setUsdDraft(String(activeUsdRate));
              }
            }}
            onChange={(e) => {
              const raw = e.target.value;
              setUsdDraft(raw);
              const val = Number(raw.replace(',', '.'));
              if (raw.trim() !== '' && Number.isFinite(val) && val > 0) {
                updateRates({ usdRate: val });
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
            disabled={base === 'EUR'}
            value={base === 'EUR' ? '1' : eurDraft}
            onFocus={() => setEditingField('eur')}
            onBlur={() => {
              setEditingField(null);
              const parsed = Number(eurDraft.replace(',', '.'));
              if (Number.isFinite(parsed) && parsed > 0) {
                setEurDraft(String(parsed));
                updateRates({ eurRate: parsed });
              } else {
                setEurDraft(String(activeEurRate));
              }
            }}
            onChange={(e) => {
              const raw = e.target.value;
              setEurDraft(raw);
              const val = Number(raw.replace(',', '.'));
              if (raw.trim() !== '' && Number.isFinite(val) && val > 0) {
                updateRates({ eurRate: val });
              }
            }}
            className="h-9 rounded-xl font-black text-sm tabular-nums bg-background"
          />
          <p className="text-[10px] text-muted-foreground">
            {base === 'EUR' ? 'Ya estás operando en EUR.' : `Ejemplo: ${formatPlatformAmount(sampleAmount, base)} ≈ ${formatPlatformAmount(sampleEur, 'EUR')}`}
          </p>
        </div>
      </div>

      <div>
        <label className="text-[11px] font-bold text-muted-foreground">Nota o fuente de referencia de las tasas (opcional)</label>
        <Input
          value={formData.platformExchangeRates?.notes || ''}
          onChange={(e) => updateRates({ notes: e.target.value })}
          placeholder="Ej. Tasa semanal de referencia / Banco Central / Casa de cambio"
          className="mt-1 h-9 rounded-xl text-xs"
        />
      </div>
    </div>
  );
}
