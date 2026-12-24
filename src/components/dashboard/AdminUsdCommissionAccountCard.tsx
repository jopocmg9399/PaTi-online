import React, { useMemo } from 'react';
import { CreditCard, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { AdminUsdCommissionAccount, CountryCode, CountryConfigOverride, Currency } from '../../types';
import { COUNTRY_PRESET_LIST, isCubaProfile, resolveActiveCountryProfile } from '../../config/countryProfiles';

interface AdminUsdCommissionAccountCardProps {
  formData: {
    countryCode?: CountryCode;
    countryConfig?: CountryConfigOverride;
    adminUsdCommissionAccount?: AdminUsdCommissionAccount;
  };
  onChange: (patch: { adminUsdCommissionAccount: AdminUsdCommissionAccount }) => void;
}

export default function AdminUsdCommissionAccountCard({
  formData,
  onChange,
}: AdminUsdCommissionAccountCardProps) {
  const activeProfile = useMemo(
    () =>
      resolveActiveCountryProfile({
        countryCode: formData.countryCode,
        countryConfig: formData.countryConfig,
      }),
    [formData.countryCode, formData.countryConfig]
  );
  const isCuba = isCubaProfile(activeProfile);

  const acc: AdminUsdCommissionAccount = {
    enabled: Boolean(formData.adminUsdCommissionAccount?.enabled),
    label: formData.adminUsdCommissionAccount?.label ?? (isCuba ? 'Tarjeta CLÁSICA (USD)' : 'Cuenta USD / Zelle (Administrador)'),
    accountNumber: formData.adminUsdCommissionAccount?.accountNumber ?? '',
    holderName: formData.adminUsdCommissionAccount?.holderName ?? '',
    bankOrProvider: formData.adminUsdCommissionAccount?.bankOrProvider ?? (isCuba ? 'Tarjeta CLÁSICA (USD) Cuba' : ''),
    instructions: formData.adminUsdCommissionAccount?.instructions ?? '',
    appliesToCurrencies:
      formData.adminUsdCommissionAccount?.appliesToCurrencies && formData.adminUsdCommissionAccount.appliesToCurrencies.length > 0
        ? formData.adminUsdCommissionAccount.appliesToCurrencies
        : ['USD', 'ZELLE'],
    allowedCountries: formData.adminUsdCommissionAccount?.allowedCountries ?? [],
  };

  const update = (patch: Partial<AdminUsdCommissionAccount>) => {
    onChange({
      adminUsdCommissionAccount: {
        ...acc,
        ...patch,
      },
    });
  };

  const toggleCurrency = (curr: Currency) => {
    const current = new Set<Currency>(acc.appliesToCurrencies || ['USD', 'ZELLE']);
    if (current.has(curr)) {
      if (current.size > 1) current.delete(curr);
    } else {
      current.add(curr);
    }
    update({ appliesToCurrencies: Array.from(current) });
  };

  const toggleCountry = (code: CountryCode) => {
    const current = new Set<CountryCode>(acc.allowedCountries || []);
    if (current.has(code)) {
      current.delete(code);
    } else {
      current.add(code);
    }
    update({ allowedCountries: Array.from(current) });
  };

  return (
    <div className="pt-4 border-t border-border/60 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-amber-500" />
            Cuenta USD del Administrador para Comisiones USD / ZELLE
          </h4>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {isCuba
              ? 'En Cuba se denomina Tarjeta CLÁSICA (USD). Se mostrará a las tiendas que venden en USD o ZELLE.'
              : 'Visible únicamente en los países que autorices para cobrar comisiones a tiendas que venden en USD o ZELLE.'}
          </p>
        </div>
        <label className="flex items-center gap-2 shrink-0 cursor-pointer">
          <span className="text-[11px] font-bold text-foreground">
            {acc.enabled ? 'Activa' : 'Inactiva'}
          </span>
          <Switch
            checked={acc.enabled}
            onCheckedChange={(checked) => update({ enabled: checked })}
            aria-label="Activar cuenta USD del administrador"
          />
        </label>
      </div>

      <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/30 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-foreground">Nombre comercial de la cuenta</label>
            <Input
              value={acc.label || ''}
              onChange={(e) => update({ label: e.target.value })}
              placeholder={isCuba ? 'Tarjeta CLÁSICA (USD)' : 'Cuenta USD / Zelle del Administrador'}
              className="mt-1 rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground">Banco / Emisor / Proveedor</label>
            <Input
              value={acc.bankOrProvider || ''}
              onChange={(e) => update({ bankOrProvider: e.target.value })}
              placeholder={isCuba ? 'FINCIMEX / Tarjeta CLÁSICA Cuba' : 'Zelle / Banco USD / Fintech'}
              className="mt-1 rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground">Número de Tarjeta / Cuenta / Correo Zelle</label>
            <Input
              value={acc.accountNumber || ''}
              onChange={(e) => update({ accountNumber: e.target.value })}
              placeholder={isCuba ? '9760 xxxx xxxx xxxx' : 'Cuenta USD o correo Zelle'}
              className="mt-1 rounded-xl font-mono text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground">Titular de la cuenta</label>
            <Input
              value={acc.holderName || ''}
              onChange={(e) => update({ holderName: e.target.value })}
              placeholder="Nombre completo del titular"
              className="mt-1 rounded-xl text-xs"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-foreground">Instrucciones de pago para el comerciante</label>
          <Textarea
            rows={2}
            value={acc.instructions || ''}
            onChange={(e) => update({ instructions: e.target.value })}
            placeholder="Indica cómo confirmar la transferencia USD o ZELLE y enviar el comprobante..."
            className="mt-1 rounded-xl text-xs"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-muted-foreground block">Aplica a tiendas que venden en:</span>
            <div className="flex flex-wrap gap-1.5">
              {(['USD', 'ZELLE', 'EUR'] as Currency[]).map((curr) => {
                const selected = (acc.appliesToCurrencies || []).includes(curr);
                return (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => toggleCurrency(curr)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-background text-muted-foreground border-border hover:border-amber-500/50'
                    }`}
                  >
                    {curr}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Países donde es accesible
              <Badge variant="outline" className="text-[9px] font-bold ml-1">
                {(acc.allowedCountries || []).length === 0 ? 'Todos' : `${acc.allowedCountries!.length} sel.`}
              </Badge>
            </span>
            <div className="flex flex-wrap gap-1">
              {COUNTRY_PRESET_LIST.filter((p) => p.code !== 'CUSTOM').map((preset) => {
                const selected = (acc.allowedCountries || []).includes(preset.code);
                return (
                  <button
                    key={preset.code}
                    type="button"
                    onClick={() => toggleCountry(preset.code)}
                    title={`Permitir en ${preset.name}`}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-black border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-background text-muted-foreground border-border hover:border-emerald-500/50'
                    }`}
                  >
                    {preset.code}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-muted-foreground">
              Sin países marcados = disponible en todos los países que la activen.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
