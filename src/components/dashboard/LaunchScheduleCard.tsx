import React, { useMemo, useState } from 'react';
import { Calendar, CalendarClock, CheckCircle2, Clock, Play, Plus, RotateCcw, Sparkles, Trash2, Archive } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SaasLaunchCampaign, SaasPlanPricingOverrides } from '../../types';
import {
  DEFAULT_LAUNCH_FOUNDER_FIRST_PERIOD_MONTHS,
  DEFAULT_LAUNCH_FOUNDER_WINDOW_DAYS,
  DEFAULT_LAUNCH_TRIAL_DAYS,
  DEFAULT_FUNDADOR_BONUS_MONTHS,
  applyLaunchScheduleToPricing,
  computeLaunchSchedule,
  createLaunchCampaignSnapshot,
  formatDateInputValue,
  formatLaunchDateEs,
  normalizeSaasPlanPricingOverrides,
} from '../../utils/saasPlans';
import { toast } from 'sonner';

interface LaunchScheduleCardProps {
  pricing: SaasPlanPricingOverrides | undefined;
  baseCurrencyCode: string;
  onChange: (nextPricing: SaasPlanPricingOverrides) => void;
}

const PHASE_LABELS: Record<string, { label: string; className: string }> = {
  scheduled: {
    label: 'Programado (Próximo)',
    className: 'bg-sky-600 text-white',
  },
  trial_window: {
    label: 'En Prueba Gratis',
    className: 'bg-emerald-600 text-white',
  },
  founder_offer: {
    label: 'Oferta Fundador Activa',
    className: 'bg-amber-500 text-slate-950',
  },
  founder_bonus: {
    label: 'Bono Pro+IA Activo',
    className: 'bg-indigo-600 text-white',
  },
  permanent: {
    label: 'Etapa Permanente',
    className: 'bg-slate-600 text-white',
  },
};

export function LaunchScheduleCard({ pricing, baseCurrencyCode, onChange }: LaunchScheduleCardProps) {
  const normalized = useMemo(() => normalizeSaasPlanPricingOverrides(pricing), [pricing]);
  const schedule = useMemo(() => computeLaunchSchedule(normalized), [normalized]);
  const [newCampaignName, setNewCampaignName] = useState('');
  const [newCampaignDate, setNewCampaignDate] = useState(() => formatDateInputValue(Date.now()));

  const currentPhaseMeta = PHASE_LABELS[schedule.phase] || PHASE_LABELS.scheduled;

  const handlePatchSchedule = (patch: Partial<typeof normalized.launchSchedule>) => {
    const next = applyLaunchScheduleToPricing(normalized, patch);
    onChange(next);
  };

  const handleResetDefaultDurations = () => {
    handlePatchSchedule({
      trialDays: DEFAULT_LAUNCH_TRIAL_DAYS,
      founderWindowDays: DEFAULT_LAUNCH_FOUNDER_WINDOW_DAYS,
      founderFirstPeriodMonths: DEFAULT_LAUNCH_FOUNDER_FIRST_PERIOD_MONTHS,
      founderBonusMonths: DEFAULT_FUNDADOR_BONUS_MONTHS,
    });
    toast.success('Duraciones restauradas (14 días prueba · 30 días Fundador · 3 meses bono Pro+IA).');
  };

  const handleSaveAndScheduleNew = () => {
    const trimmedName = newCampaignName.trim();
    if (!trimmedName) {
      toast.error('Escribe un nombre para el nuevo lanzamiento (ej. "Campaña Abril 2027").');
      return;
    }
    if (!newCampaignDate) {
      toast.error('Selecciona la fecha de inicio de la prueba para el nuevo lanzamiento.');
      return;
    }

    // Archive current campaign snapshot so history is preserved
    const archivedCurrent = createLaunchCampaignSnapshot(
      normalized,
      normalized.launchSchedule.campaignName || 'Lanzamiento anterior',
      'archived'
    );

    const updatedPricing = applyLaunchScheduleToPricing(normalized, {
      enabled: true,
      campaignName: trimmedName,
      startDate: newCampaignDate,
    });

    const newActiveSnapshot = createLaunchCampaignSnapshot(updatedPricing, trimmedName, 'active');

    const prevCampaigns = (normalized.launchCampaigns || []).map((c) => ({
      ...c,
      status: c.status === 'active' ? ('archived' as const) : c.status,
    }));

    const alreadyArchivedSameStart = prevCampaigns.some(
      (c) => c.name === archivedCurrent.name && c.startDate === archivedCurrent.startDate
    );

    onChange({
      ...updatedPricing,
      launchCampaigns: [
        newActiveSnapshot,
        ...(alreadyArchivedSameStart ? [] : [archivedCurrent]),
        ...prevCampaigns,
      ].slice(0, 20),
    });

    setNewCampaignName('');
    toast.success(
      `"${trimmedName}" programado desde ${formatLaunchDateEs(
        computeLaunchSchedule(updatedPricing).launchStartAt
      )}. Recuerda pulsar "Guardar cambios".`
    );
  };

  const handleActivateCampaign = (campaign: SaasLaunchCampaign) => {
    const updatedPricing = applyLaunchScheduleToPricing(
      {
        ...normalized,
        fundador: {
          ...normalized.fundador,
          ...(campaign.fundadorMonthlyPriceCUP !== undefined
            ? { monthlyPriceCUP: campaign.fundadorMonthlyPriceCUP }
            : {}),
          ...(campaign.fundadorAnnualPriceCUP !== undefined
            ? { annualPriceCUP: campaign.fundadorAnnualPriceCUP }
            : {}),
          offerEnabled: true,
        },
        estandar: {
          ...normalized.estandar,
          ...(campaign.estandarMonthlyPriceCUP !== undefined
            ? { monthlyPriceCUP: campaign.estandarMonthlyPriceCUP }
            : {}),
        },
        pro: {
          ...normalized.pro,
          ...(campaign.proMonthlyPriceCUP !== undefined
            ? { monthlyPriceCUP: campaign.proMonthlyPriceCUP }
            : {}),
        },
        diaspora: {
          ...normalized.diaspora,
          ...(campaign.diasporaMonthlyPriceUSD !== undefined
            ? { monthlyPriceUSD: campaign.diasporaMonthlyPriceUSD }
            : {}),
        },
      },
      {
        enabled: true,
        campaignName: campaign.name,
        startDate: campaign.startDate,
        trialDays: campaign.trialDays,
        founderWindowDays: campaign.founderWindowDays,
        founderFirstPeriodMonths: campaign.founderFirstPeriodMonths,
        founderBonusMonths: campaign.founderBonusMonths,
      }
    );

    const nextCampaigns = (normalized.launchCampaigns || []).map((c) => ({
      ...c,
      status: c.id === campaign.id ? ('active' as const) : c.status === 'active' ? ('archived' as const) : c.status,
      updatedAt: Date.now(),
    }));

    onChange({
      ...updatedPricing,
      launchCampaigns: nextCampaigns,
    });
    toast.success(`Campaña "${campaign.name}" cargada. Pulsa "Guardar cambios" para publicarla.`);
  };

  const handleDeleteCampaign = (campaignId: string) => {
    const nextCampaigns = (normalized.launchCampaigns || []).filter((c) => c.id !== campaignId);
    onChange({
      ...normalized,
      launchCampaigns: nextCampaigns,
    });
    toast.success('Campaña eliminada del historial.');
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-500/5 via-card to-sky-500/5 border border-amber-500/30 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <CalendarClock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-foreground">
              Calendario de Lanzamiento y Periodos de Oferta
            </h4>
            <Badge className={`text-[9px] font-black ${schedule.enabled ? currentPhaseMeta.className : 'bg-muted text-muted-foreground'}`}>
              {schedule.enabled ? currentPhaseMeta.label : 'Modo fecha fija manual'}
            </Badge>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            Indica <strong>la fecha en que comienza la prueba gratis</strong> y todas las fechas sucesivas (oferta Plan Fundador, bono Pro+IA a precio Estándar y planes permanentes) se calculan automáticamente.
          </p>
        </div>

        <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-background/80 cursor-pointer shrink-0 self-start">
          <input
            type="checkbox"
            checked={schedule.enabled}
            onChange={(e) => handlePatchSchedule({ enabled: e.target.checked })}
            className="h-4 w-4 accent-amber-500 rounded"
          />
          <span className="text-[11px] font-bold text-foreground whitespace-nowrap">
            Ajustar fechas automáticamente
          </span>
        </label>
      </div>

      {/* Main controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="lg:col-span-2">
          <label className="text-[11px] font-bold text-muted-foreground block">
            Nombre de la campaña / lanzamiento
          </label>
          <Input
            value={normalized.launchSchedule.campaignName}
            onChange={(e) => handlePatchSchedule({ campaignName: e.target.value })}
            placeholder="Ej: Lanzamiento Oficial 2027"
            className="mt-1 h-9 rounded-xl text-xs font-bold"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            Inicio de la prueba *
          </label>
          <Input
            type="date"
            value={normalized.launchSchedule.startDate}
            onChange={(e) => {
              if (!e.target.value) return;
              handlePatchSchedule({ startDate: e.target.value, enabled: true });
            }}
            className="mt-1 h-9 rounded-xl text-xs font-black border-amber-500/40"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-muted-foreground block">
            Prueba gratis (días)
          </label>
          <Input
            type="number"
            min={1}
            max={180}
            value={normalized.launchSchedule.trialDays}
            onChange={(e) =>
              handlePatchSchedule({ trialDays: Math.min(180, Math.max(1, Number(e.target.value) || 14)) })
            }
            className="mt-1 h-9 rounded-xl text-xs font-black tabular-nums"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-muted-foreground block">
            Ventana Fundador (días)
          </label>
          <Input
            type="number"
            min={1}
            max={365}
            value={normalized.launchSchedule.founderWindowDays}
            onChange={(e) =>
              handlePatchSchedule({ founderWindowDays: Math.min(365, Math.max(1, Number(e.target.value) || 30)) })
            }
            className="mt-1 h-9 rounded-xl text-xs font-black tabular-nums"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
        <div>
          <label className="text-[11px] font-bold text-muted-foreground block">
            1er periodo Fundador (meses)
          </label>
          <Input
            type="number"
            min={1}
            max={12}
            value={normalized.launchSchedule.founderFirstPeriodMonths}
            onChange={(e) =>
              handlePatchSchedule({
                founderFirstPeriodMonths: Math.min(12, Math.max(1, Number(e.target.value) || 1)),
              })
            }
            className="mt-1 h-9 rounded-xl text-xs font-black tabular-nums"
          />
        </div>
        <div>
          <label className="text-[11px] font-bold text-muted-foreground block">
            Bono Pro+IA tarifa Estándar (meses)
          </label>
          <Input
            type="number"
            min={0}
            max={24}
            value={normalized.launchSchedule.founderBonusMonths}
            onChange={(e) =>
              handlePatchSchedule({
                founderBonusMonths: Math.min(24, Math.max(0, Number(e.target.value) || 0)),
              })
            }
            className="mt-1 h-9 rounded-xl text-xs font-black tabular-nums"
          />
        </div>
        <div className="sm:col-span-2 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetDefaultDurations}
            className="h-9 rounded-xl text-[11px] font-bold gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar duraciones base
          </Button>
        </div>
      </div>

      {/* Live 4-stage timeline preview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 pt-2">
        {schedule.stages.map((stage, idx) => {
          const isStageActive = schedule.enabled && stage.status === 'active';
          const isStageDone = schedule.enabled && stage.status === 'completed';
          return (
            <div
              key={stage.id}
              className={`p-3 rounded-xl border transition-colors ${
                isStageActive
                  ? 'bg-amber-500/10 border-amber-500/50'
                  : isStageDone
                  ? 'bg-muted/30 border-border/70 opacity-80'
                  : 'bg-background/70 border-border'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                  Etapa {idx + 1}
                </span>
                {schedule.enabled ? (
                  <Badge
                    variant="outline"
                    className={`text-[9px] font-black px-1.5 py-0 h-4 ${
                      isStageActive
                        ? 'border-amber-500 text-amber-700 dark:text-amber-300'
                        : isStageDone
                        ? 'border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
                        : 'border-sky-500/40 text-sky-700 dark:text-sky-300'
                    }`}
                  >
                    {isStageActive ? 'En curso' : isStageDone ? 'Cerrada' : 'Próxima'}
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[9px] font-bold px-1.5 py-0 h-4">
                    {stage.durationLabel}
                  </Badge>
                )}
              </div>
              <div className="text-xs font-black text-foreground leading-snug">
                {stage.label}
              </div>
              <div className="text-[11px] font-bold text-primary mt-1 flex items-center gap-1 tabular-nums">
                {isStageDone ? (
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                ) : (
                  <Clock className="w-3 h-3 shrink-0" />
                )}
                <span>
                  {stage.endDateStr ? `${stage.startDateStr} → ${stage.endDateStr}` : `Desde ${stage.startDateStr}`}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1 leading-snug">
                {stage.summary}
              </p>
            </div>
          );
        })}
      </div>

      {/* Programar nuevo lanzamiento en otro periodo */}
      <div className="pt-3 border-t border-border/70 space-y-3">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
          <span className="text-xs font-black text-foreground">
            Programar nuevo lanzamiento en otro periodo
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
          <div className="sm:col-span-5">
            <label className="text-[10px] font-bold text-muted-foreground block">
              Nombre del nuevo lanzamiento
            </label>
            <Input
              value={newCampaignName}
              onChange={(e) => setNewCampaignName(e.target.value)}
              placeholder="Ej: Segunda Ola / Campaña Verano"
              className="mt-1 h-9 rounded-xl text-xs"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="text-[10px] font-bold text-muted-foreground block">
              Fecha inicial de prueba
            </label>
            <Input
              type="date"
              value={newCampaignDate}
              onChange={(e) => setNewCampaignDate(e.target.value)}
              className="mt-1 h-9 rounded-xl text-xs font-bold"
            />
          </div>
          <div className="sm:col-span-3">
            <Button
              type="button"
              size="sm"
              onClick={handleSaveAndScheduleNew}
              className="w-full h-9 rounded-xl text-[11px] font-black gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Activar nuevo
            </Button>
          </div>
        </div>

        {normalized.launchCampaigns.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Archive className="w-3 h-3" />
              Historial y campañas guardadas ({normalized.launchCampaigns.length})
            </span>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {normalized.launchCampaigns.map((camp) => {
                const campSchedule = computeLaunchSchedule({
                  fundador: {
                    offerEndsAt: normalized.fundador.offerEndsAt,
                    bonusMonths: camp.founderBonusMonths,
                  },
                  launchSchedule: {
                    enabled: true,
                    campaignName: camp.name,
                    startDate: camp.startDate,
                    trialDays: camp.trialDays,
                    founderWindowDays: camp.founderWindowDays,
                    founderFirstPeriodMonths: camp.founderFirstPeriodMonths,
                    founderBonusMonths: camp.founderBonusMonths,
                  },
                });
                return (
                  <div
                    key={camp.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl border border-border bg-background/80"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-black text-foreground truncate">{camp.name}</span>
                        <Badge
                          variant="outline"
                          className={`text-[9px] font-bold px-1.5 py-0 h-4 ${
                            camp.status === 'active'
                              ? 'border-emerald-500 text-emerald-700 dark:text-emerald-300'
                              : camp.status === 'scheduled'
                              ? 'border-sky-500 text-sky-700 dark:text-sky-300'
                              : 'text-muted-foreground'
                          }`}
                        >
                          {camp.status === 'active' ? 'Vigente' : camp.status === 'scheduled' ? 'Programada' : 'Guardada'}
                        </Badge>
                      </div>
                      <p className="text-[10px] text-muted-foreground tabular-nums mt-0.5">
                        Prueba: {formatLaunchDateEs(campSchedule.trialStartsAt)} → {formatLaunchDateEs(campSchedule.trialEndsAt)} · Fundador hasta {formatLaunchDateEs(campSchedule.founderOfferEndsAt)} · Bono +{camp.founderBonusMonths}m hasta {formatLaunchDateEs(campSchedule.founderBonusEndsAt)}
                        {camp.fundadorMonthlyPriceCUP !== undefined ? ` · ${camp.fundadorMonthlyPriceCUP.toLocaleString()} ${baseCurrencyCode}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {camp.status !== 'active' && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleActivateCampaign(camp)}
                          className="h-7 rounded-lg text-[10px] font-bold gap-1 px-2"
                        >
                          <Play className="w-3 h-3" />
                          Reactivar
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCampaign(camp.id)}
                        className="h-7 w-7 p-0 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-500/10"
                        title="Eliminar campaña"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
