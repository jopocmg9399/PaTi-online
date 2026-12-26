import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  setDoc,
} from 'firebase/firestore';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Copy,
  CreditCard,
  DollarSign,
  ExternalLink,
  Eye,
  FileDown,
  Globe2,
  Landmark,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Store as StoreIcon,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { activeFirebaseConfig as firebaseConfig } from '../../config/firebaseRuntime';
import { db, getAuthHeaders } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { PLATFORM_DOCS_META } from '../../data/platformDocsMeta';
import {
  CountryCode,
  MasterInstance,
  MasterInstanceStatus,
  MasterInstanceSummary,
  MasterProbeResult,
  Order,
  PlatformSettings,
  ShareholderPayout,
  ShareholderProfile,
  Store,
} from '../../types';
import {
  COUNTRY_PRESETS,
  COUNTRY_PRESET_LIST,
  isUsingOriginalCubaFirebase,
  resolveActiveCountryProfile,
  setCountryPreviewOverride,
} from '../../config/countryProfiles';
import {
  convertPlatformCurrency,
  formatPlatformAmount,
  resolvePlatformBaseCurrency,
  resolvePlatformExchangeRates,
} from '../../utils/platformCurrency';
import { calculateShareholderRevenueSummary } from '../../utils/shareholderFinance';
import {
  RECOMMENDED_COUNTRY_BLUEPRINTS,
  aggregateMasterSummaries,
  sanitizeMasterInstanceId,
  validateSafeInstanceUrl,
} from '../../utils/masterHub';
import CountryFlagBadge from '../CountryFlagBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import NewCountryWizardModal from './NewCountryWizardModal';

const STATUS_META: Record<
  MasterInstanceStatus,
  { label: string; badgeClass: string }
> = {
  live: {
    label: 'En vivo',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  },
  preview: {
    label: 'En preparación',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
  },
  planned: {
    label: 'Planificado',
    badgeClass: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/35',
  },
};

export default function MasterControlPanel() {
  const { isPlatformOwner } = useAuth();
  const [instances, setInstances] = useState<MasterInstance[]>([]);
  const [localSummary, setLocalSummary] = useState<MasterInstanceSummary | null>(null);
  const [probeMap, setProbeMap] = useState<Record<string, MasterProbeResult>>({});
  const [probingId, setProbingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshingAll, setRefreshingAll] = useState(false);
  const [loadWarning, setLoadWarning] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formName, setFormName] = useState('');
  const [formCountryCode, setFormCountryCode] = useState<CountryCode>('DO');
  const [formBaseUrl, setFormBaseUrl] = useState('');
  const [formFirebaseProjectId, setFormFirebaseProjectId] = useState('');
  const [formStatus, setFormStatus] = useState<MasterInstanceStatus>('preview');
  const [formShareholderName, setFormShareholderName] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardCountry, setWizardCountry] = useState<CountryCode>('DO');

  const localProjectId = (firebaseConfig as any)?.projectId || '';
  const localDatabaseId = (firebaseConfig as any)?.firestoreDatabaseId || '(default)';
  const localUsingCubaDb = isUsingOriginalCubaFirebase(localProjectId, localDatabaseId);

  const loadLocalAndRegistry = useCallback(async () => {
    setLoading(true);
    setLoadWarning(null);
    const readErrors: string[] = [];
    const safeGetDocs = async (label: string, q: any) => {
      try {
        return await getDocs(q);
      } catch (err: any) {
        const msg = err?.code || err?.message || 'sin respuesta';
        readErrors.push(`${label}: ${msg}`);
        return null;
      }
    };
    try {
      const headers = await getAuthHeaders();
      const [apiSummaryRes, psRes, storesSnap, ordersSnap, commSnap, shSnap, payoutSnap, instSnap] =
        await Promise.all([
          fetch('/api/master/summary', { headers, cache: 'no-store' }).catch(() => null),
          fetch('/api/platform-settings', { cache: 'no-store' }).catch(() => null),
          safeGetDocs('stores', query(collection(db, 'stores'), limit(250))),
          safeGetDocs('orders', query(collection(db, 'orders'), limit(500))),
          safeGetDocs('commission_payments', query(collection(db, 'commission_payments'), limit(300))),
          safeGetDocs('shareholders', query(collection(db, 'shareholders'), limit(50))),
          safeGetDocs('shareholder_payouts', query(collection(db, 'shareholder_payouts'), limit(200))),
          safeGetDocs('master_instances', query(collection(db, 'master_instances'), limit(100))),
        ]);
      if (readErrors.length > 0) {
        setLoadWarning(
          `No se pudieron leer algunas colecciones de Firebase (${readErrors.slice(0, 2).join(' · ')}). Pulsa «Actualizar Todo» o revisa conexión/reglas de Firestore.`
        );
      }

      const apiSummary: MasterInstanceSummary | null =
        apiSummaryRes && apiSummaryRes.ok ? await apiSummaryRes.json().catch(() => null) : null;
      const ps: Partial<PlatformSettings> =
        psRes && psRes.ok ? (await psRes.json().catch(() => ({}))) || {} : {};

      const profile = resolveActiveCountryProfile(ps);
      const baseCurrency = resolvePlatformBaseCurrency(ps, profile);
      const rates = resolvePlatformExchangeRates(ps, profile);

      const stores: Store[] = [];
      storesSnap?.forEach((d) => stores.push({ id: d.id, ...(d.data() as any) }));
      const activeStoresCount = stores.filter(
        (s) => s && s.active !== false && s.status !== 'disabled' && s.status !== 'suspended'
      ).length;

      let ordersCount = 0;
      let totalSalesBase = 0;
      ordersSnap?.forEach((d) => {
        const o = d.data() as Order;
        if (o?.status === 'cancelled') return;
        ordersCount += 1;
        totalSalesBase += Number((o as any)?.totalCUP || 0);
      });

      let settledCommFromPayments = 0;
      commSnap?.forEach((d) => {
        const c = d.data() as any;
        settledCommFromPayments += Number(c?.amountCUP || c?.amount || 0);
      });

      let settledCommFromStores = 0;
      let waivedCommBase = 0;
      let estimatedMrrBase = 0;
      let estimatedMrrUSDExtra = 0;
      stores.forEach((s: any) => {
        settledCommFromStores += Number(s?.settledCommissionCUP || 0);
        waivedCommBase += Number(s?.commissionWaivedCUP || 0);
        if (s?.active !== false && !s?.isTrial && s?.subscriptionStatus === 'active') {
          if (Number(s?.subscriptionPriceUSD) > 0 && !Number(s?.subscriptionPriceCUP)) {
            estimatedMrrUSDExtra += Number(s.subscriptionPriceUSD);
          } else if (Number(s?.subscriptionPriceCUP) > 0) {
            estimatedMrrBase +=
              s.subscriptionCycle === 'annual'
                ? Number(s.subscriptionPriceCUP) / 12
                : Number(s.subscriptionPriceCUP);
          }
        }
      });

      const settledCommissionsBase = Math.max(settledCommFromPayments, settledCommFromStores);

      // Shareholder balance calculation (if configured)
      const shareholders: ShareholderProfile[] = [];
      shSnap?.forEach((d) => shareholders.push({ id: d.id, ...(d.data() as any) }));
      const activeShareholder = shareholders.find((sh) => sh.active) || shareholders[0] || null;
      const payouts: ShareholderPayout[] = [];
      payoutSnap?.forEach((d) => payouts.push({ id: d.id, ...(d.data() as any) }));

      let pendingDueAdminUSD = 0;
      let pendingDueAdminEUR = 0;
      if (activeShareholder) {
        const shSummary = calculateShareholderRevenueSummary({
          totalSubscriptionsBase: estimatedMrrBase,
          totalCommissionsBase: settledCommissionsBase,
          shareholder: activeShareholder,
          payouts: payouts.filter((p) => p.shareholderId === activeShareholder.id),
          rates,
        });
        pendingDueAdminUSD = Math.max(0, shSummary.netBalanceDueToAdminUSD);
        pendingDueAdminEUR = Math.max(0, shSummary.netBalanceDueToAdminEUR);
      }

      const storesCount = Math.max(stores.length, apiSummary?.storesCount || 0);
      const totalSalesUSD = convertPlatformCurrency(totalSalesBase, baseCurrency, 'USD', rates);
      const totalSalesEUR = convertPlatformCurrency(totalSalesBase, baseCurrency, 'EUR', rates);
      const estimatedMrrUSD =
        convertPlatformCurrency(estimatedMrrBase, baseCurrency, 'USD', rates) + estimatedMrrUSDExtra;
      const estimatedMrrEUR =
        convertPlatformCurrency(estimatedMrrBase, baseCurrency, 'EUR', rates) +
        convertPlatformCurrency(estimatedMrrUSDExtra, 'USD', 'EUR', rates);

      setLocalSummary({
        brandName: apiSummary?.brandName || ps.platformBrandName || `PaTí ${profile.name}`,
        countryCode: apiSummary?.countryCode || profile.code,
        countryName: apiSummary?.countryName || profile.name,
        baseCurrency: apiSummary?.baseCurrency || baseCurrency,
        usdRate: apiSummary?.usdRate || rates.usdRate,
        eurRate: apiSummary?.eurRate || rates.eurRate,
        usingOriginalCubaDb: localUsingCubaDb,
        firebaseProjectId: localProjectId,
        shareholderModeEnabled: Boolean(ps.shareholderModeEnabled || apiSummary?.shareholderModeEnabled),
        masterSyncConfigured: Boolean(apiSummary?.masterSyncConfigured),
        storesCount,
        activeStoresCount: Math.max(activeStoresCount, apiSummary?.activeStoresCount || 0),
        ordersCount,
        totalSalesBase: Math.round(totalSalesBase * 100) / 100,
        totalSalesUSD: Math.round(totalSalesUSD * 100) / 100,
        totalSalesEUR: Math.round(totalSalesEUR * 100) / 100,
        settledCommissionsBase: Math.round(settledCommissionsBase * 100) / 100,
        waivedCommissionsBase: Math.round(waivedCommBase * 100) / 100,
        pendingCommissionsBase: 0,
        estimatedMrrBase: Math.round(estimatedMrrBase * 100) / 100,
        estimatedMrrUSD: Math.round(estimatedMrrUSD * 100) / 100,
        estimatedMrrEUR: Math.round(estimatedMrrEUR * 100) / 100,
        pendingDueAdminUSD: Math.round(pendingDueAdminUSD * 100) / 100,
        pendingDueAdminEUR: Math.round(pendingDueAdminEUR * 100) / 100,
        timestamp: Date.now(),
      });

      const list: MasterInstance[] = [];
      instSnap?.forEach((d) => list.push({ id: d.id, ...(d.data() as any) }));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setInstances(list);
    } catch (err) {
      console.warn('Error cargando Panel Maestro:', err);
      toast.error('No se pudieron cargar algunos datos del Panel Maestro.');
    } finally {
      setLoading(false);
    }
  }, [localProjectId, localUsingCubaDb]);

  useEffect(() => {
    if (isPlatformOwner) {
      loadLocalAndRegistry();
    } else {
      setLoading(false);
    }
  }, [isPlatformOwner, loadLocalAndRegistry]);

  const handleProbeInstance = async (instance: MasterInstance) => {
    const check = validateSafeInstanceUrl(instance.baseUrl);
    if (!check.valid || !check.url) {
      toast.error(check.reason || 'Agrega primero la URL de despliegue (ej. https://pati-rd.onrender.com).');
      return;
    }
    setProbingId(instance.id);
    try {
      const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
      const res = await fetch('/api/master/probe', {
        method: 'POST',
        headers,
        body: JSON.stringify({ baseUrl: check.url }),
      });
      const result: MasterProbeResult = await res.json();
      setProbeMap((prev) => ({ ...prev, [instance.id]: result }));
      if (result.ok && result.summaryOk) {
        toast.success(`${instance.name}: conectado y sincronizado (${result.latencyMs} ms).`);
      } else if (result.ok) {
        toast.info(`${instance.name}: en línea (${result.latencyMs} ms). ${result.summaryHint || ''}`);
      } else {
        toast.error(`${instance.name}: ${result.error || 'Sin respuesta'}`);
      }
    } catch {
      toast.error(`Error probando conexión con ${instance.name}.`);
    } finally {
      setProbingId(null);
    }
  };

  const handleRefreshAll = async () => {
    setRefreshingAll(true);
    await loadLocalAndRegistry();
    const withUrls = instances.filter((i) => i.baseUrl && validateSafeInstanceUrl(i.baseUrl).url);
    for (const inst of withUrls) {
      await handleProbeInstance(inst);
    }
    setRefreshingAll(false);
  };

  const openCreateModal = (preset?: {
    id?: string;
    name?: string;
    countryCode?: CountryCode;
    firebaseProjectId?: string;
    status?: MasterInstanceStatus;
    notes?: string;
  }) => {
    setEditingId(null);
    setFormName(preset?.name || '');
    setFormCountryCode(preset?.countryCode || 'DO');
    setFormBaseUrl('');
    setFormFirebaseProjectId(preset?.firebaseProjectId || '');
    setFormStatus(preset?.status || 'preview');
    setFormShareholderName('');
    setFormNotes(preset?.notes || '');
    setModalOpen(true);
  };

  const openEditModal = (inst: MasterInstance) => {
    setEditingId(inst.id);
    setFormName(inst.name || '');
    setFormCountryCode(inst.countryCode || 'DO');
    setFormBaseUrl(inst.baseUrl || '');
    setFormFirebaseProjectId(inst.firebaseProjectId || '');
    setFormStatus(inst.status || 'planned');
    setFormShareholderName(inst.shareholderName || '');
    setFormNotes(inst.notes || '');
    setModalOpen(true);
  };

  const handleSaveInstance = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = formName.trim();
    if (!cleanName) {
      toast.error('Escribe el nombre del país o instancia.');
      return;
    }
    const urlCheck = validateSafeInstanceUrl(formBaseUrl);
    if (!urlCheck.valid) {
      toast.error(urlCheck.reason || 'URL inválida.');
      return;
    }

    setSaving(true);
    try {
      const id = editingId || sanitizeMasterInstanceId(`${formCountryCode}-${cleanName}`);
      const existing = instances.find((i) => i.id === id);
      const payload: MasterInstance = {
        id,
        name: cleanName.slice(0, 140),
        countryCode: formCountryCode,
        baseUrl: urlCheck.url || '',
        firebaseProjectId: formFirebaseProjectId.trim().slice(0, 128),
        status: formStatus,
        shareholderName: formShareholderName.trim().slice(0, 140),
        notes: formNotes.trim().slice(0, 1200),
        createdAt: existing?.createdAt || Date.now(),
        updatedAt: Date.now(),
      };
      await setDoc(doc(db, 'master_instances', id), payload);
      setInstances((prev) => {
        const filtered = prev.filter((item) => item.id !== id);
        return [payload, ...filtered].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      });
      toast.success(editingId ? 'Instancia actualizada.' : `${cleanName} registrada en el Panel Maestro.`);
      setModalOpen(false);
    } catch (err: any) {
      console.error('Error guardando instancia maestra:', err);
      toast.error(err?.message || 'No se pudo guardar en Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickAddBlueprint = async (bp: (typeof RECOMMENDED_COUNTRY_BLUEPRINTS)[number]) => {
    try {
      const id = sanitizeMasterInstanceId(bp.id);
      const payload: MasterInstance = {
        id,
        name: bp.name,
        countryCode: bp.countryCode,
        baseUrl: '',
        firebaseProjectId: bp.firebaseProjectId,
        status: bp.status,
        shareholderName: '',
        notes: bp.notes,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      await setDoc(doc(db, 'master_instances', id), payload);
      setInstances((prev) => {
        const filtered = prev.filter((item) => item.id !== id);
        return [payload, ...filtered];
      });
      toast.success(`${bp.name} agregada al Panel Maestro.`);
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo registrar la plantilla.');
    }
  };

  const handleDeleteInstance = async (inst: MasterInstance) => {
    try {
      await deleteDoc(doc(db, 'master_instances', inst.id));
      setInstances((prev) => prev.filter((i) => i.id !== inst.id));
      setProbeMap((prev) => {
        const next = { ...prev };
        delete next[inst.id];
        return next;
      });
      toast.success(`${inst.name} eliminada del Panel Maestro.`);
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo eliminar la instancia.');
    }
  };

  const consolidatedTotals = useMemo(() => {
    const localPseudoInstance: MasterInstance = {
      id: 'local-current',
      name: localSummary?.brandName || 'Instancia Actual',
      countryCode: localSummary?.countryCode || 'CU',
      status: 'live',
      createdAt: 0,
    };
    const remoteSummaries = instances.map((i) => probeMap[i.id]?.summary || null);
    const remoteOnline = instances.map((i) => Boolean(probeMap[i.id]?.healthOk));
    return aggregateMasterSummaries({
      instances: [localPseudoInstance, ...instances],
      summaries: [localSummary, ...remoteSummaries],
      onlineFlags: [true, ...remoteOnline],
    });
  }, [instances, localSummary, probeMap]);

  const missingBlueprints = useMemo(
    () =>
      RECOMMENDED_COUNTRY_BLUEPRINTS.filter(
        (bp) => !instances.some((i) => i.countryCode === bp.countryCode)
      ),
    [instances]
  );

  if (!isPlatformOwner) {
    return (
      <Card className="p-8 text-center border-rose-500/30 bg-rose-500/5">
        <ShieldCheck className="w-8 h-8 text-rose-600 mx-auto mb-2" />
        <h2 className="text-base font-black text-foreground">Acceso Exclusivo del Propietario</h2>
        <p className="text-xs text-muted-foreground mt-1">
          El Panel Maestro solo está disponible para el propietario principal de la plataforma.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xs">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
              <Globe2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
                Panel Maestro Multi-País
              </h1>
              <p className="text-xs text-muted-foreground">
                Torre de control de solo lectura para supervisar Cuba, República Dominicana, Uruguay y futuros países sin mezclar sus bases de datos.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefreshAll}
            disabled={loading || refreshingAll}
            className="h-9 rounded-xl text-xs font-bold gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshingAll || loading ? 'animate-spin' : ''}`} />
            Actualizar Todo
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setWizardCountry('DO');
              setWizardOpen(true);
            }}
            className="h-9 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Asistente Nuevo País
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => openCreateModal()}
            className="h-9 rounded-xl text-xs font-bold gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Registro Manual
          </Button>
        </div>
      </div>

      {/* Consolidated Multi-Country KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card className="p-4 border-border space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-muted-foreground">
            <span>Países en Red</span>
            <Globe2 className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-black text-foreground tabular-nums">
            {consolidatedTotals.instancesTotal}
          </div>
          <p className="text-[11px] text-muted-foreground">
            {consolidatedTotals.instancesLive} en vivo · {consolidatedTotals.instancesOnline} en línea
          </p>
        </Card>

        <Card className="p-4 border-border space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-muted-foreground">
            <span>Tiendas Consolidadas</span>
            <StoreIcon className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-foreground tabular-nums">
            {consolidatedTotals.activeStores}
            <span className="text-xs font-bold text-muted-foreground ml-1">
              / {consolidatedTotals.totalStores}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground">
            {consolidatedTotals.totalOrders.toLocaleString()} pedidos registrados
          </p>
        </Card>

        <Card className="p-4 border-border space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-muted-foreground">
            <span>Ventas & MRR (USD)</span>
            <DollarSign className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-foreground tabular-nums">
            {formatPlatformAmount(consolidatedTotals.totalSalesUSD, 'USD')}
          </div>
          <p className="text-[11px] text-muted-foreground">
            MRR planes: {formatPlatformAmount(consolidatedTotals.estimatedMrrUSD, 'USD')} · ≈{' '}
            {formatPlatformAmount(consolidatedTotals.estimatedMrrEUR, 'EUR')}
          </p>
        </Card>

        <Card className="p-4 border-border space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-muted-foreground">
            <span>Pendiente por Cobrar</span>
            <Landmark className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-black text-foreground tabular-nums">
            {formatPlatformAmount(consolidatedTotals.pendingDueAdminUSD, 'USD')}
          </div>
          <p className="text-[11px] text-muted-foreground">
            ≈ {formatPlatformAmount(consolidatedTotals.pendingDueAdminEUR, 'EUR')} por liquidar desde accionistas
          </p>
        </Card>
      </div>

      {/* Current Live Instance Card */}
      {localSummary && (
        <Card className="p-5 border-2 border-emerald-500/35 bg-emerald-500/5 rounded-3xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <CountryFlagBadge
                countryCode={localSummary.countryCode}
                className="w-8 h-6 rounded shrink-0 shadow-xs"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-black text-foreground truncate">
                    {localSummary.brandName}
                  </h2>
                  <Badge className="bg-emerald-600 text-white text-[10px] font-black">
                    Esta Instancia · En Vivo
                  </Badge>
                  <Badge variant="outline" className="text-[10px] font-bold">
                    {localSummary.baseCurrency} · 1 USD = {localSummary.usdRate} · 1 EUR = {localSummary.eurRate}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  Firebase: <span className="font-mono font-bold text-foreground">{localSummary.firebaseProjectId}</span>
                  {' · '}
                  {localSummary.usingOriginalCubaDb ? (
                    <span className="text-amber-700 dark:text-amber-300 font-semibold">
                      Base original de PaTí Cuba (protegida)
                    </span>
                  ) : (
                    <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                      Base independiente
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Badge
                variant="outline"
                className={`text-[10px] font-bold gap-1 ${
                  localSummary.masterSyncConfigured
                    ? 'border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'border-amber-500/40 text-amber-700 dark:text-amber-300'
                }`}
              >
                <ShieldCheck className="w-3 h-3" />
                {localSummary.masterSyncConfigured
                  ? 'Sincronización remota activa'
                  : 'Token remoto opcional pendiente'}
              </Badge>
            </div>
          </div>

          {loadWarning && (
            <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 text-xs flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>{loadWarning}</span>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={loadLocalAndRegistry}
                className="h-7 rounded-lg text-[11px] font-bold shrink-0"
              >
                Reintentar
              </Button>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-background/80 border border-border">
              <span className="text-[10px] font-bold uppercase text-muted-foreground block">Tiendas</span>
              <span className="text-lg font-black text-foreground">
                {localSummary.activeStoresCount} / {localSummary.storesCount}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-background/80 border border-border">
              <span className="text-[10px] font-bold uppercase text-muted-foreground block">Pedidos</span>
              <span className="text-lg font-black text-foreground">
                {localSummary.ordersCount.toLocaleString()}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-background/80 border border-border">
              <span className="text-[10px] font-bold uppercase text-muted-foreground block">Ventas</span>
              <span className="text-sm font-black text-foreground block">
                {formatPlatformAmount(localSummary.totalSalesBase, localSummary.baseCurrency)}
              </span>
              <span className="text-[10px] text-muted-foreground">
                ≈ {formatPlatformAmount(localSummary.totalSalesUSD, 'USD')}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-background/80 border border-border">
              <span className="text-[10px] font-bold uppercase text-muted-foreground block">Comisiones Liq.</span>
              <span className="text-sm font-black text-emerald-700 dark:text-emerald-400 block">
                {formatPlatformAmount(localSummary.settledCommissionsBase, localSummary.baseCurrency)}
              </span>
              <span className="text-[10px] text-muted-foreground">
                Accionista: {localSummary.shareholderModeEnabled ? 'Activo' : 'Inactivo'}
              </span>
            </div>
          </div>
        </Card>
      )}

      {/* Quick Expansion Blueprints (RD & Uruguay) */}
      {missingBlueprints.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
                Preparación Rápida para Próximos Países
              </h2>
              <p className="text-xs text-muted-foreground">
                Agrega tus próximos lanzamientos al registro o simúlalos en tu navegador sin alterar PaTí Cuba.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={PLATFORM_DOCS_META.multicountry.pdfPublicPath}
                download={PLATFORM_DOCS_META.multicountry.pdfDownloadName}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline" size="sm" className="h-8 rounded-xl text-[11px] font-bold gap-1">
                  <FileDown className="w-3.5 h-3.5 text-amber-600" />
                  Manual PDF
                </Button>
              </a>
              <a href={PLATFORM_DOCS_META.multicountry.htmlPublicPath} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="h-8 rounded-xl text-[11px] font-bold gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-sky-600" />
                  Ver Manual
                </Button>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {missingBlueprints.map((bp) => (
              <Card key={bp.id} className="p-4 border-dashed border-2 border-sky-500/35 bg-sky-500/5 rounded-2xl space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CountryFlagBadge countryCode={bp.countryCode} className="w-6 h-4 rounded shrink-0" />
                    <div className="min-w-0">
                      <h3 className="text-sm font-black text-foreground truncate">{bp.name}</h3>
                      <p className="text-[11px] text-muted-foreground font-mono">
                        Firebase: {bp.firebaseProjectId} · Rama: main (mismo repo) · Render: {bp.suggestedRenderService}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className={STATUS_META[bp.status].badgeClass}>
                    {STATUS_META[bp.status].label}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{bp.notes}</p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setWizardCountry(bp.countryCode);
                      setWizardOpen(true);
                    }}
                    className="h-8 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Preparar para Render
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleQuickAddBlueprint(bp)}
                    className="h-8 rounded-xl text-xs font-bold gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Solo anotar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setCountryPreviewOverride(bp.countryCode);
                      toast.success(`Vista previa local activada para ${COUNTRY_PRESETS[bp.countryCode].name}.`);
                    }}
                    className="h-8 rounded-xl text-xs font-bold gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Simular {COUNTRY_PRESETS[bp.countryCode].name}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Registered Remote Country Instances */}
      <div className="space-y-3">
        <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
          Países Registrados ({instances.length})
        </h2>

        {instances.length === 0 ? (
          <Card className="p-8 text-center border-dashed rounded-2xl">
            <Globe2 className="w-8 h-8 text-muted-foreground/50 mx-auto mb-2" />
            <p className="text-sm font-bold text-foreground">Aún no has registrado otros países</p>
            <p className="text-xs text-muted-foreground mt-1">
              Usa los botones de arriba para añadir República Dominicana y Uruguay, o pulsa «Registrar País».
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {instances.map((inst) => {
              const probe = probeMap[inst.id];
              const isProbing = probingId === inst.id;
              const sharesCubaProject =
                inst.countryCode !== 'CU' &&
                inst.firebaseProjectId?.trim().toLowerCase() === 'woven-stacker-3cf5x';
              const safeUrlCheck = validateSafeInstanceUrl(inst.baseUrl);
              const meta = STATUS_META[inst.status] || STATUS_META.planned;

              return (
                <Card key={inst.id} className="p-5 border-border rounded-2xl space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <CountryFlagBadge
                        countryCode={inst.countryCode}
                        className="w-7 h-5 rounded shrink-0 shadow-xs"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-black text-foreground truncate">{inst.name}</h3>
                          <Badge variant="outline" className={`text-[10px] font-bold ${meta.badgeClass}`}>
                            {meta.label}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                          {safeUrlCheck.url ? safeUrlCheck.url : 'Sin URL de Render asignada aún'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-lg"
                        onClick={() => openEditModal(inst)}
                        title="Editar instancia"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-lg text-rose-600 hover:bg-rose-500/10"
                        onClick={() => handleDeleteInstance(inst)}
                        title="Eliminar del registro"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  {sharesCubaProject && (
                    <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/35 text-[11px] text-rose-700 dark:text-rose-300 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        Alerta: este país apunta a <strong>woven-stacker-3cf5x</strong> (Cuba). Crea un proyecto Firebase propio antes de lanzar.
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-muted-foreground">
                    <div className="p-2.5 rounded-xl bg-muted/40 border border-border/60">
                      <span className="font-bold uppercase text-[9px] block">Proyecto Firebase</span>
                      <span className="font-mono font-bold text-foreground break-all">
                        {inst.firebaseProjectId || 'Pendiente'}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-muted/40 border border-border/60">
                      <span className="font-bold uppercase text-[9px] block">Accionista / Socio</span>
                      <span className="font-bold text-foreground break-words">
                        {inst.shareholderName || 'Por asignar'}
                      </span>
                    </div>
                  </div>

                  {inst.notes && (
                    <p className="text-xs text-muted-foreground leading-relaxed">{inst.notes}</p>
                  )}

                  {probe && (
                    <div
                      className={`p-3 rounded-xl border text-[11px] space-y-1 ${
                        probe.ok
                          ? 'bg-emerald-500/5 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                          : 'bg-rose-500/5 border-rose-500/30 text-rose-800 dark:text-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-bold">
                        <span className="flex items-center gap-1.5">
                          {probe.ok ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5" />
                          )}
                          {probe.ok ? 'En línea' : 'Sin conexión'}
                        </span>
                        <span className="font-mono">{probe.latencyMs} ms</span>
                      </div>
                      {probe.summary ? (
                        <div className="grid grid-cols-3 gap-2 pt-1 text-foreground">
                          <div>
                            <span className="text-[9px] uppercase text-muted-foreground block">Tiendas</span>
                            <strong>{probe.summary.activeStoresCount}/{probe.summary.storesCount}</strong>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase text-muted-foreground block">Moneda</span>
                            <strong>{probe.summary.baseCurrency}</strong>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase text-muted-foreground block">MRR USD</span>
                            <strong>{formatPlatformAmount(probe.summary.estimatedMrrUSD, 'USD')}</strong>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[11px] opacity-90">{probe.summaryHint || probe.error}</p>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      type="button"
                      size="sm"
                      disabled={isProbing || !safeUrlCheck.url}
                      onClick={() => handleProbeInstance(inst)}
                      className="h-8 rounded-xl text-xs font-bold gap-1"
                    >
                      <Activity className={`w-3.5 h-3.5 ${isProbing ? 'animate-pulse' : ''}`} />
                      {isProbing ? 'Verificando...' : 'Probar / Sincronizar'}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setCountryPreviewOverride(inst.countryCode);
                        toast.success(`Vista previa local activada para ${COUNTRY_PRESETS[inst.countryCode]?.name || inst.countryCode}.`);
                      }}
                      className="h-8 rounded-xl text-xs font-bold gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Simular
                    </Button>
                    {!safeUrlCheck.url && (
                      <>
                        <a
                          href="https://dashboard.render.com/web/new"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button
                            type="button"
                            size="sm"
                            className="h-8 rounded-xl text-xs font-black gap-1 bg-sky-600 hover:bg-sky-700 text-white"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Abrir Render
                          </Button>
                        </a>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            navigator.clipboard
                              .writeText('https://dashboard.render.com/web/new')
                              .then(() => toast.success('Enlace de Render copiado. Pégalo en Chrome.'))
                              .catch(() => toast.error('Copia manualmente: https://dashboard.render.com/web/new'));
                          }}
                          className="h-8 rounded-xl text-xs font-bold gap-1"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          Copiar enlace Render
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setWizardCountry(inst.countryCode);
                            setWizardOpen(true);
                          }}
                          className="h-8 rounded-xl text-xs font-bold gap-1"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                          Abrir Asistente
                        </Button>
                      </>
                    )}
                    {safeUrlCheck.url && (
                      <a
                        href={`${safeUrlCheck.url}/Dashboard`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button type="button" size="sm" variant="outline" className="h-8 rounded-xl text-xs font-bold gap-1">
                          Abrir Panel
                          <ExternalLink className="w-3 h-3" />
                        </Button>
                      </a>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Security & Sync Guide Banner */}
      <Card className="p-4 border-sky-500/30 bg-sky-500/5 rounded-2xl flex items-start gap-3">
        <CreditCard className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
        <div className="text-xs text-muted-foreground leading-relaxed space-y-1">
          <p className="font-bold text-foreground">
            Cómo conectar las métricas en vivo entre países de forma segura
          </p>
          <p>
            Cuando despliegues República Dominicana o Uruguay en Render, define la misma variable privada{' '}
            <code className="px-1.5 py-0.5 rounded bg-background border border-border font-mono text-[11px] text-foreground">
              MASTER_HUB_TOKEN
            </code>{' '}
            (mínimo 16 caracteres) en los ajustes de entorno de cada servicio en Render. El servidor consultará únicamente estadísticas agregadas de solo lectura y nunca expondrá claves ni datos personales de clientes.
          </p>
        </div>
      </Card>

      {/* Modal: Create / Edit Country Instance */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <Card className="w-full max-w-lg max-h-[90dvh] overflow-y-auto p-5 sm:p-6 border border-border rounded-2xl shadow-2xl">
            <form onSubmit={handleSaveInstance} className="space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h3 className="text-base font-black text-foreground">
                  {editingId ? 'Editar Instancia de País' : 'Registrar Nueva Instancia de País'}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-foreground">Nombre visible</label>
                  <Input
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Ej: PaTí República Dominicana"
                    required
                    maxLength={140}
                    className="mt-1 h-9 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-foreground">País</label>
                  <select
                    value={formCountryCode}
                    onChange={(e) => setFormCountryCode(e.target.value as CountryCode)}
                    className="w-full mt-1 h-9 rounded-xl bg-background border border-border px-2.5 text-xs font-bold text-foreground"
                  >
                    {COUNTRY_PRESET_LIST.map((preset) => (
                      <option key={preset.code} value={preset.code}>
                        {preset.name} ({preset.defaultCurrency})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-foreground">Estado</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as MasterInstanceStatus)}
                    className="w-full mt-1 h-9 rounded-xl bg-background border border-border px-2.5 text-xs font-bold text-foreground"
                  >
                    <option value="planned">Planificado</option>
                    <option value="preview">En preparación</option>
                    <option value="live">En vivo</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-foreground">Proyecto Firebase</label>
                  <Input
                    value={formFirebaseProjectId}
                    onChange={(e) => setFormFirebaseProjectId(e.target.value)}
                    placeholder="Ej: pati-rd-prod"
                    maxLength={128}
                    className="mt-1 h-9 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-foreground">URL en Render o Dominio Propio (opcional)</label>
                <Input
                  value={formBaseUrl}
                  onChange={(e) => setFormBaseUrl(e.target.value)}
                  placeholder="https://pati-plaza-rd.onrender.com"
                  maxLength={500}
                  className="mt-1 h-9 rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-foreground">Nombre del Accionista / Socio local (opcional)</label>
                <Input
                  value={formShareholderName}
                  onChange={(e) => setFormShareholderName(e.target.value)}
                  placeholder="Ej: Carlos Pérez (Banco Popular)"
                  maxLength={140}
                  className="mt-1 h-9 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-foreground">Notas operativas</label>
                <Textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Ej: Pendiente separar Firebase, crear repo GitHub y habilitar dominio en Auth."
                  maxLength={1200}
                  rows={3}
                  className="mt-1 rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl text-xs font-bold"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl text-xs font-black bg-sky-600 hover:bg-sky-700 text-white"
                >
                  {saving ? 'Guardando...' : editingId ? 'Guardar Cambios' : 'Registrar País'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      <NewCountryWizardModal
        open={wizardOpen}
        initialCountryCode={wizardCountry}
        onClose={() => setWizardOpen(false)}
        onRegistered={(created) => {
          setInstances((prev) => {
            const filtered = prev.filter((item) => item.id !== created.id);
            return [created, ...filtered].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          });
        }}
      />
    </div>
  );
}
