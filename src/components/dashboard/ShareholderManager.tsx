import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Building2,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  FileText,
  Landmark,
  Loader2,
  Plus,
  Receipt,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { db, getAuthHeaders } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import {
  ActiveReceivingAccount,
  CountryCode,
  Currency,
  Order,
  PlatformExchangeRates,
  PlatformSettings,
  ShareholderPayout,
  ShareholderProfile,
  SocialProfileEntry,
  Store,
} from '../../types';
import { COUNTRY_PRESET_LIST, resolveActiveCountryProfile } from '../../config/countryProfiles';
import { COUNTRY_LOCAL_EMPTY_FIELDS, ROLE_RESPONSIBILITY_MATRIX } from '../../config/globalAdminDefaults';
import { SocialProfilesEditor } from './SocialProfilesEditor';
import PlatformCurrencyRatesCard from './PlatformCurrencyRatesCard';
import { ShareholderOnboardingTemplateModal } from './ShareholderOnboardingTemplateModal';
import { PLATFORM_DOCS_META } from '../../data/platformDocsMeta';
import { getSocialNetworkOption, normalizeSocialProfiles, resolveSocialProfileHref } from '../../utils/socialProfiles';
import {
  convertPlatformCurrency,
  formatPlatformAmount,
  resolveAdminUsdCommissionAccount,
  resolvePlatformExchangeRates,
} from '../../utils/platformCurrency';
import {
  calculateShareholderRevenueSummary,
  normalizeShareholderEmail,
  normalizeShareholderSplit,
  validateSafeDocumentUrl,
} from '../../utils/shareholderFinance';
import { useActiveCountryProfile } from '../../hooks/useActiveCountryProfile';

function makeSafeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

export default function ShareholderManager() {
  const { user, isAdmin, isShareholder, shareholderAccess } = useAuth();
  const { profile: activeCountryProfile } = useActiveCountryProfile();
  const canManage = isAdmin;

  const [loading, setLoading] = useState(true);
  const [platformSettings, setPlatformSettings] = useState<Partial<PlatformSettings> | null>(null);
  const [shareholders, setShareholders] = useState<ShareholderProfile[]>([]);
  const [payouts, setPayouts] = useState<ShareholderPayout[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [storesCount, setStoresCount] = useState(0);
  const [activeStoresCount, setActiveStoresCount] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [totalSalesBase, setTotalSalesBase] = useState(0);
  const [totalCommissionsBase, setTotalCommissionsBase] = useState(0);
  const [totalSubscriptionsBase, setTotalSubscriptionsBase] = useState(0);

  // Forms (Admin only)
  const [showShareholderForm, setShowShareholderForm] = useState(false);
  const [editingShareholderId, setEditingShareholderId] = useState<string | null>(null);
  const [savingShareholder, setSavingShareholder] = useState(false);
  const [savingRates, setSavingRates] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [shForm, setShForm] = useState({
    name: '',
    email: '',
    phone: '',
    countryCode: activeCountryProfile.code as CountryCode,
    active: true,
    bankName: '',
    accountHolder: '',
    accountNumber: '',
    accountType: 'Corriente',
    routingOrSwift: '',
    accountCurrency: activeCountryProfile.defaultCurrency as Currency,
    paymentInstructions: '',
    subscriptionSharePercent: 20,
    commissionSharePercent: 20,
    adminCollectionMethod: 'Transferencia internacional / Zelle',
    agreementReference: '',
    notes: '',
    socialProfiles: [] as SocialProfileEntry[],
  });

  // Self-service social profiles editor (for shareholder or quick edit)
  const [showSocialModal, setShowSocialModal] = useState(false);
  const [socialDraft, setSocialDraft] = useState<SocialProfileEntry[]>([]);
  const [savingSocial, setSavingSocial] = useState(false);

  const [showPayoutForm, setShowPayoutForm] = useState(false);
  const [savingPayout, setSavingPayout] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [payoutForm, setPayoutForm] = useState({
    periodLabel: new Date().toLocaleDateString('es', { month: 'long', year: 'numeric' }),
    direction: 'shareholder_to_admin' as 'shareholder_to_admin' | 'admin_to_shareholder',
    amountBase: '',
    paymentCurrency: 'USD' as Currency,
    paymentMethod: 'Zelle / Transferencia externa',
    reference: '',
    documentUrl: '',
    documentName: '',
    notes: '',
    paidAt: new Date().toISOString().slice(0, 10),
  });

  const rates = useMemo(
    () => resolvePlatformExchangeRates(platformSettings, activeCountryProfile),
    [platformSettings, activeCountryProfile]
  );

  const selectedShareholder = useMemo(
    () => shareholders.find((s) => s.id === selectedId) || shareholders[0] || null,
    [shareholders, selectedId]
  );

  const filteredPayouts = useMemo(() => {
    const list = selectedShareholder
      ? payouts.filter((p) => p.shareholderId === selectedShareholder.id)
      : payouts;
    return [...list].sort((a, b) => (b.paidAt || 0) - (a.paidAt || 0));
  }, [payouts, selectedShareholder]);

  const revenueSummary = useMemo(
    () =>
      calculateShareholderRevenueSummary({
        totalSubscriptionsBase,
        totalCommissionsBase,
        shareholder: selectedShareholder,
        payouts: filteredPayouts,
        rates,
      }),
    [totalSubscriptionsBase, totalCommissionsBase, selectedShareholder, filteredPayouts, rates]
  );

  const adminUsdAccount = useMemo(
    () => resolveAdminUsdCommissionAccount(platformSettings, activeCountryProfile),
    [platformSettings, activeCountryProfile]
  );

  const renderBaseUsdEur = (amountBase: number) => {
    const usd = convertPlatformCurrency(amountBase, rates.baseCurrency, 'USD', rates);
    const eur = convertPlatformCurrency(amountBase, rates.baseCurrency, 'EUR', rates);
    return `≈ ${formatPlatformAmount(usd, 'USD')} · ${formatPlatformAmount(eur, 'EUR')}`;
  };

  const handleCopyAccountText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copiado al portapapeles.`);
    } catch {
      toast.error('No se pudo copiar automáticamente.');
    }
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      // 1. Platform settings
      try {
        const res = await fetch('/api/platform-settings');
        if (res.ok) {
          const data = await res.json();
          setPlatformSettings(data);
        }
      } catch {}
      try {
        const snap = await getDoc(doc(db, 'platform_settings', 'global'));
        if (snap.exists()) {
          setPlatformSettings((prev) => ({ ...(prev || {}), ...(snap.data() as Partial<PlatformSettings>) }));
        }
      } catch {}

      // 2. Shareholders list (Admin: all, Shareholder: own verified email)
      let loadedSh: ShareholderProfile[] = [];
      try {
        const userEmail = normalizeShareholderEmail(user?.email);
        const shQuery = canManage
          ? collection(db, 'shareholders')
          : query(collection(db, 'shareholders'), where('email', '==', userEmail));
        const shSnap = await getDocs(shQuery);
        loadedSh = shSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShareholderProfile, 'id'>) }));
      } catch (err) {
        console.warn('Error cargando accionistas:', err);
      }
      setShareholders(loadedSh);
      if (loadedSh.length > 0 && !selectedId) {
        setSelectedId(loadedSh[0].id);
      } else if (shareholderAccess?.shareholderId && loadedSh.some((s) => s.id === shareholderAccess.shareholderId)) {
        setSelectedId(shareholderAccess.shareholderId);
      }

      // 3. Payouts (Admin: all, Shareholder: own)
      try {
        const userEmail = normalizeShareholderEmail(user?.email);
        const payQuery = canManage
          ? collection(db, 'shareholder_payouts')
          : query(collection(db, 'shareholder_payouts'), where('shareholderEmail', '==', userEmail));
        const paySnap = await getDocs(payQuery);
        const loadedPayouts = paySnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShareholderPayout, 'id'>) }));
        setPayouts(loadedPayouts);
      } catch (err) {
        console.warn('Error cargando pagos de accionista:', err);
      }

      // 4. Platform aggregate statistics (strictly non-PII aggregated totals)
      try {
        const storesSnap = await getDocs(collection(db, 'stores'));
        let activeCount = 0;
        let subGross = 0;
        let commSettled = 0;
        const rateByStore = new Map<string, number>();

        storesSnap.forEach((docSnap) => {
          const st = docSnap.data() as Store;
          if (st.active !== false && st.status !== 'suspended' && st.status !== 'disabled') {
            activeCount += 1;
          }
          const storeRate = Number(st.commissionRate ?? 5);
          rateByStore.set(docSnap.id, storeRate);
          commSettled += Number(st.settledCommissionCUP || 0);

          if (Array.isArray(st.subscriptionHistory)) {
            st.subscriptionHistory.forEach((h) => {
              if (h?.action === 'approved') {
                subGross += Number(h.amountCUP || 0);
                if (!h.amountCUP && h.amountUSD) {
                  subGross += Number(h.amountUSD) * rates.usdRate;
                }
              }
            });
          }
        });
        setStoresCount(storesSnap.size);
        setActiveStoresCount(activeCount);
        setTotalSubscriptionsBase(subGross);

        const ordersSnap = await getDocs(collection(db, 'orders'));
        let ordCount = 0;
        let salesBase = 0;
        let commGenerated = 0;
        ordersSnap.forEach((docSnap) => {
          const ord = docSnap.data() as Order;
          if (ord.status !== 'cancelled' && ord.status !== 'cancelado') {
            const ordTotal = Number(ord.totalCUP || (ord as any).total || 0);
            ordCount += 1;
            salesBase += ordTotal;
            const rate = rateByStore.get(ord.storeId) ?? 5;
            commGenerated += (ordTotal * rate) / 100;
          }
        });
        setOrdersCount(ordCount);
        setTotalSalesBase(salesBase);
        // Use settled commissions when present, otherwise show generated commissions so stats are immediately informative
        setTotalCommissionsBase(commSettled > 0 ? commSettled : commGenerated);
      } catch (err) {
        console.warn('Error calculando métricas agregadas de plataforma:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, [user?.email, canManage, isShareholder]);

  const openCreateShareholder = () => {
    setEditingShareholderId(null);
    const prof = resolveActiveCountryProfile(platformSettings);
    setShForm({
      name: '',
      email: '',
      phone: '',
      countryCode: prof.code,
      active: true,
      bankName: '',
      accountHolder: '',
      accountNumber: '',
      accountType: 'Corriente',
      routingOrSwift: '',
      accountCurrency: prof.defaultCurrency,
      paymentInstructions: '',
      subscriptionSharePercent: 20,
      commissionSharePercent: 20,
      adminCollectionMethod: 'Transferencia externa / Zelle',
      agreementReference: '',
      notes: '',
      socialProfiles: [],
    });
    setShowShareholderForm(true);
  };

  const openEditShareholder = (sh: ShareholderProfile) => {
    setEditingShareholderId(sh.id);
    setShForm({
      name: sh.name,
      email: sh.email,
      phone: sh.phone || '',
      countryCode: sh.countryCode,
      active: sh.active,
      bankName: sh.bankName,
      accountHolder: sh.accountHolder,
      accountNumber: sh.accountNumber,
      accountType: sh.accountType || 'Corriente',
      routingOrSwift: sh.routingOrSwift || '',
      accountCurrency: sh.accountCurrency,
      paymentInstructions: sh.paymentInstructions || '',
      subscriptionSharePercent: sh.subscriptionSharePercent,
      commissionSharePercent: sh.commissionSharePercent,
      adminCollectionMethod: sh.adminCollectionMethod || '',
      agreementReference: sh.agreementReference || '',
      notes: sh.notes || '',
      socialProfiles: normalizeSocialProfiles(sh.socialProfiles),
    });
    setShowShareholderForm(true);
  };

  const openSocialProfilesEditor = (sh: ShareholderProfile) => {
    setSocialDraft(normalizeSocialProfiles(sh.socialProfiles));
    setShowSocialModal(true);
  };

  const handleSaveSocialProfilesOnly = async () => {
    if (!selectedShareholder) return;
    const cleaned = normalizeSocialProfiles(socialDraft);
    setSavingSocial(true);
    try {
      const now = Date.now();
      await updateDoc(doc(db, 'shareholders', selectedShareholder.id), {
        socialProfiles: cleaned,
        updatedAt: now,
      });
      setShareholders((prev) =>
        prev.map((s) => (s.id === selectedShareholder.id ? { ...s, socialProfiles: cleaned, updatedAt: now } : s))
      );
      setShowSocialModal(false);
      toast.success('Redes sociales guardadas en la ficha del accionista.');
    } catch (err: any) {
      toast.error(err?.message || 'No se pudieron guardar las redes sociales. Verifica permisos.');
    } finally {
      setSavingSocial(false);
    }
  };

  const handleSaveCountryRates = async (nextRates: PlatformExchangeRates) => {
    setSavingRates(true);
    try {
      const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
      const res = await fetch('/api/shareholders/exchange-rates', {
        method: 'POST',
        headers,
        body: JSON.stringify(nextRates),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'No se pudo guardar la tasa de cambio.');
      }
      const savedRates: PlatformExchangeRates = data.platformExchangeRates || nextRates;

      // Si es el Administrador Global, persistimos también directo en Firestore para que sobreviva cualquier reinicio
      if (canManage) {
        try {
          await setDoc(
            doc(db, 'platform_settings', 'global'),
            { platformExchangeRates: savedRates },
            { merge: true }
          );
        } catch (fsErr) {
          console.warn('No se pudo espejar la tasa en Firestore:', fsErr);
        }
      }

      const nextSettings = { ...(platformSettings || {}), platformExchangeRates: savedRates };
      setPlatformSettings(nextSettings);
      window.dispatchEvent(new CustomEvent('pati_platform_settings_changed', { detail: nextSettings }));
      toast.success(
        canManage
          ? `Tasa de cambio guardada: 1 USD = ${savedRates.usdRate} ${savedRates.baseCurrency}.`
          : `Tasa de cambio de ${savedRates.baseCurrency} actualizada por el socio.`
      );
    } catch (err: any) {
      toast.error(err?.message || 'Error guardando la tasa de cambio.');
    } finally {
      setSavingRates(false);
    }
  };

  const handleSaveShareholder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    const cleanEmail = normalizeShareholderEmail(shForm.email);
    if (!shForm.name.trim() || !cleanEmail.includes('@') || !shForm.bankName.trim() || !shForm.accountNumber.trim()) {
      toast.error('Completa nombre, correo verificado, banco y número de cuenta.');
      return;
    }

    setSavingShareholder(true);
    try {
      const id = editingShareholderId || makeSafeDocId('sh');
      const split = normalizeShareholderSplit(shForm.subscriptionSharePercent, shForm.commissionSharePercent);
      const now = Date.now();
      const record: ShareholderProfile = {
        id,
        name: shForm.name.trim(),
        email: cleanEmail,
        phone: shForm.phone.trim(),
        countryCode: shForm.countryCode,
        active: Boolean(shForm.active),
        bankName: shForm.bankName.trim(),
        accountHolder: (shForm.accountHolder.trim() || shForm.name.trim()),
        accountNumber: shForm.accountNumber.trim(),
        accountType: shForm.accountType.trim(),
        routingOrSwift: shForm.routingOrSwift.trim(),
        accountCurrency: shForm.accountCurrency,
        paymentInstructions: shForm.paymentInstructions.trim(),
        subscriptionSharePercent: split.subscriptionSharePercent,
        commissionSharePercent: split.commissionSharePercent,
        adminCollectionMethod: shForm.adminCollectionMethod.trim(),
        agreementReference: shForm.agreementReference.trim(),
        notes: shForm.notes.trim(),
        socialProfiles: normalizeSocialProfiles(shForm.socialProfiles),
        createdAt: editingShareholderId ? (shareholders.find((s) => s.id === editingShareholderId)?.createdAt || now) : now,
        updatedAt: now,
      };

      await setDoc(doc(db, 'shareholders', id), record, { merge: true });
      await setDoc(
        doc(db, 'shareholder_access', cleanEmail),
        {
          email: cleanEmail,
          shareholderId: id,
          name: record.name,
          active: record.active,
          updatedAt: now,
        },
        { merge: true }
      );

      setShareholders((prev) => {
        const exists = prev.some((s) => s.id === id);
        return exists ? prev.map((s) => (s.id === id ? record : s)) : [record, ...prev];
      });
      setSelectedId(id);
      setShowShareholderForm(false);
      toast.success('Accionista guardado y permisos de lectura actualizados.');
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo guardar el accionista.');
    } finally {
      setSavingShareholder(false);
    }
  };

  const handlePublishReceivingAccount = async (sh: ShareholderProfile) => {
    if (!canManage) return;
    const receiving: ActiveReceivingAccount = {
      label: `Cuenta Receptora (${sh.bankName})`,
      bankName: sh.bankName,
      accountHolder: sh.accountHolder,
      accountNumber: sh.accountNumber,
      accountType: sh.accountType || '',
      routingOrSwift: sh.routingOrSwift || '',
      accountCurrency: sh.accountCurrency,
      instructions: sh.paymentInstructions || '',
      shareholderName: sh.name,
      shareholderId: sh.id,
    };

    try {
      const patch = {
        shareholderModeEnabled: true,
        activeReceivingAccount: receiving,
      };
      await setDoc(doc(db, 'platform_settings', 'global'), patch, { merge: true });
      try {
        const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
        await fetch('/api/platform-settings', {
          method: 'POST',
          headers,
          body: JSON.stringify(patch),
        });
      } catch {}
      setPlatformSettings((prev) => ({ ...(prev || {}), ...patch }));
      window.dispatchEvent(new CustomEvent('pati_platform_settings_changed', { detail: { ...(platformSettings || {}), ...patch } }));
      toast.success(`Cuenta de ${sh.name} publicada para recibir suscripciones y comisiones.`);
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo publicar la cuenta receptora.');
    }
  };

  const handleClearReceivingAccount = async () => {
    if (!canManage) return;
    try {
      const patch = {
        shareholderModeEnabled: false,
        activeReceivingAccount: null,
      };
      await setDoc(doc(db, 'platform_settings', 'global'), patch, { merge: true });
      try {
        const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
        await fetch('/api/platform-settings', {
          method: 'POST',
          headers,
          body: JSON.stringify(patch),
        });
      } catch {}
      setPlatformSettings((prev) => ({ ...(prev || {}), ...patch }));
      toast.success('Se desactivó la cuenta receptora de accionista en los cobros públicos.');
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo actualizar.');
    }
  };

  const handleUploadSupportingDocument = async (file: File) => {
    if (!canManage) return;
    setUploadingDoc(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const headers = await getAuthHeaders();
      const res = await fetch('/api/upload', { method: 'POST', headers, body });
      if (!res.ok) throw new Error('No se pudo subir el comprobante.');
      const data = await res.json();
      if (data?.url) {
        setPayoutForm((prev) => ({
          ...prev,
          documentUrl: data.url,
          documentName: file.name,
        }));
        toast.success(`Documento "${file.name}" adjuntado.`);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Error al subir el documento de respaldo.');
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleSavePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage || !selectedShareholder) return;

    const amountBaseNum = Number(payoutForm.amountBase);
    if (!Number.isFinite(amountBaseNum) || amountBaseNum <= 0) {
      toast.error(`Ingresa un monto válido mayor que cero en ${rates.baseCurrency}.`);
      return;
    }
    if (payoutForm.reference.trim().length < 2) {
      toast.error('Ingresa el número de referencia o folio del pago externo.');
      return;
    }
    const urlCheck = validateSafeDocumentUrl(payoutForm.documentUrl);
    if (!urlCheck.valid) {
      toast.error(urlCheck.reason || 'Enlace de documento inválido.');
      return;
    }

    setSavingPayout(true);
    try {
      const id = makeSafeDocId('pay');
      const paidAtMs = payoutForm.paidAt ? new Date(`${payoutForm.paidAt}T12:00:00`).getTime() : Date.now();
      const amountUSD = convertPlatformCurrency(amountBaseNum, rates.baseCurrency, 'USD', rates);
      const amountEUR = convertPlatformCurrency(amountBaseNum, rates.baseCurrency, 'EUR', rates);

      const payout: ShareholderPayout = {
        id,
        shareholderId: selectedShareholder.id,
        shareholderName: selectedShareholder.name,
        shareholderEmail: normalizeShareholderEmail(selectedShareholder.email),
        periodLabel: payoutForm.periodLabel.trim() || 'Liquidación',
        direction: payoutForm.direction,
        amountBase: amountBaseNum,
        baseCurrency: rates.baseCurrency,
        amountUSD,
        amountEUR,
        exchangeRateUSD: rates.usdRate,
        exchangeRateEUR: rates.eurRate,
        paymentCurrency: payoutForm.paymentCurrency,
        paymentMethod: payoutForm.paymentMethod.trim() || 'Transferencia externa',
        reference: payoutForm.reference.trim(),
        documentUrl: urlCheck.url,
        documentName: payoutForm.documentName.trim(),
        notes: payoutForm.notes.trim(),
        paidAt: Number.isFinite(paidAtMs) ? paidAtMs : Date.now(),
        recordedBy: user?.email || 'admin',
        createdAt: Date.now(),
      };

      await setDoc(doc(db, 'shareholder_payouts', id), payout);
      setPayouts((prev) => [payout, ...prev]);
      setShowPayoutForm(false);
      setPayoutForm((prev) => ({
        ...prev,
        amountBase: '',
        reference: '',
        documentUrl: '',
        documentName: '',
        notes: '',
      }));
      toast.success('Pago externo y documento de respaldo registrados.');
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo registrar el pago externo.');
    } finally {
      setSavingPayout(false);
    }
  };

  const handleDeletePayout = async (payoutId: string) => {
    if (!canManage) return;
    try {
      await deleteDoc(doc(db, 'shareholder_payouts', payoutId));
      setPayouts((prev) => prev.filter((p) => p.id !== payoutId));
      toast.success('Registro eliminado.');
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo eliminar.');
    }
  };

  const copyText = (val: string, label: string) => {
    if (!val) return;
    navigator.clipboard.writeText(val);
    toast.success(`${label} copiado`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px] gap-2 text-xs font-bold text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" />
        Cargando portal de accionistas y balances...
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl font-black tracking-tight text-foreground flex items-center gap-2">
              <Landmark className="w-5 h-5 text-amber-500" />
              {canManage ? 'Accionistas, Reparto y Liquidación Externa' : 'Portal del Accionista'}
            </h2>
            <Badge variant={canManage ? 'default' : 'outline'} className="text-[10px] font-black uppercase">
              {canManage ? 'Administrador Global' : 'Socio · Tasa y Redes'}
            </Badge>
            <Badge variant="outline" className="text-[10px] font-black">
              Base: {rates.baseCurrency} · 1 USD = {rates.usdRate} · 1 EUR = {rates.eurRate}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {canManage
              ? 'Define qué accionista aporta la cuenta bancaria local, su reparto y envíale la plantilla de incorporación. Tus datos globales de administrador se heredan desde Cuba.'
              : 'Consulta tus cifras en solo lectura, edita tus redes sociales locales, actualiza la tasa de cambio (USD / EUR) y usa el Marketing Kit temporal.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={PLATFORM_DOCS_META.shareholders.pdfPublicPath}
            download={PLATFORM_DOCS_META.shareholders.pdfDownloadName}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-9 rounded-xl text-xs font-bold gap-1.5 border-violet-500/40 text-violet-700 dark:text-violet-300"
            >
              <FileText className="w-3.5 h-3.5" />
              Manual Socio (PDF)
            </Button>
          </a>
          <a
            href={PLATFORM_DOCS_META.shareholders.htmlPublicPath}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-9 rounded-xl text-xs font-bold gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Guía Web
            </Button>
          </a>
          {canManage && (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setShowTemplateModal(true)}
                className="h-9 rounded-xl text-xs font-black gap-1.5 border-sky-500/40 text-sky-700 dark:text-sky-300"
              >
                <FileText className="w-3.5 h-3.5" />
                Plantilla para Socio
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={openCreateShareholder}
                className="h-9 rounded-xl text-xs font-black gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Nuevo Accionista
              </Button>
              {selectedShareholder && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setShowPayoutForm(true)}
                  className="h-9 rounded-xl text-xs font-bold gap-1.5 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  Registrar Pago Externo
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Platform Read-Only Stats Row (Base + USD + EUR) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <Card className="rounded-2xl">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-sky-500" /> Tiendas y Pedidos
            </span>
            <div className="text-2xl font-black tabular-nums">{activeStoresCount} <span className="text-xs font-bold text-muted-foreground">/ {storesCount}</span></div>
            <div className="text-[11px] text-muted-foreground">{ordersCount.toLocaleString()} pedidos válidos registrados</div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Volumen de Ventas</span>
            <div className="text-xl font-black tabular-nums">{formatPlatformAmount(totalSalesBase, rates.baseCurrency)}</div>
            <div className="text-[11px] text-muted-foreground tabular-nums">
              ≈ {formatPlatformAmount(convertPlatformCurrency(totalSalesBase, rates.baseCurrency, 'USD', rates), 'USD')} · {formatPlatformAmount(convertPlatformCurrency(totalSalesBase, rates.baseCurrency, 'EUR', rates), 'EUR')}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-amber-500/30 bg-amber-500/5">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Ingresos Plataforma (Susc. + Comis.)
            </span>
            <div className="text-xl font-black tabular-nums">{formatPlatformAmount(revenueSummary.totalGrossBase, rates.baseCurrency)}</div>
            <div className="text-[11px] text-muted-foreground tabular-nums">
              ≈ {formatPlatformAmount(revenueSummary.totalGrossUSD, 'USD')} · {formatPlatformAmount(revenueSummary.totalGrossEUR, 'EUR')}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-emerald-500/35 bg-emerald-500/5">
          <CardContent className="p-4 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5" /> Saldo Pendiente al Admin
            </span>
            <div className="text-xl font-black tabular-nums">{formatPlatformAmount(revenueSummary.netBalanceDueToAdminBase, rates.baseCurrency)}</div>
            <div className="text-[11px] text-muted-foreground tabular-nums">
              ≈ {formatPlatformAmount(revenueSummary.netBalanceDueToAdminUSD, 'USD')} · {formatPlatformAmount(revenueSummary.netBalanceDueToAdminEUR, 'EUR')}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Receiving Account Status */}
      {canManage && platformSettings?.shareholderModeEnabled && platformSettings?.activeReceivingAccount && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-black text-emerald-800 dark:text-emerald-300 block">
                Cuenta receptora pública activa: {platformSettings.activeReceivingAccount.bankName} ({platformSettings.activeReceivingAccount.accountCurrency})
              </span>
              <span className="text-muted-foreground">
                Titular: {platformSettings.activeReceivingAccount.accountHolder} · Cuenta: <span className="font-mono font-bold">{platformSettings.activeReceivingAccount.accountNumber}</span>
              </span>
            </div>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={handleClearReceivingAccount} className="h-8 rounded-xl text-[11px] font-bold shrink-0">
            Desactivar de cobros
          </Button>
        </div>
      )}

      {/* Admin USD Payment Account (for Shareholder settlements & USD/Zelle commissions) */}
      {(adminUsdAccount.isVisibleInCurrentCountry || canManage) && (
        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/35 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5 min-w-0">
            <CreditCard className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1 min-w-0">
              <div className="flex items-center flex-wrap gap-2">
                <span className="font-black text-amber-800 dark:text-amber-300">
                  {adminUsdAccount.label}
                </span>
                <Badge variant="outline" className="text-[9px] font-black border-amber-500/40 text-amber-700 dark:text-amber-300">
                  Pagos en USD al Administrador
                </Badge>
                {!adminUsdAccount.isVisibleInCurrentCountry && canManage && (
                  <Badge variant="outline" className="text-[9px] font-bold">
                    {adminUsdAccount.enabled ? 'Oculta en este país' : 'Inactiva'}
                  </Badge>
                )}
              </div>
              {adminUsdAccount.isVisibleInCurrentCountry || adminUsdAccount.accountNumber ? (
                <>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
                    {adminUsdAccount.bankOrProvider && (
                      <span>Banco/Emisor: <strong className="text-foreground">{adminUsdAccount.bankOrProvider}</strong></span>
                    )}
                    {adminUsdAccount.holderName && (
                      <span>Titular: <strong className="text-foreground">{adminUsdAccount.holderName}</strong></span>
                    )}
                    {adminUsdAccount.accountNumber && (
                      <span>Cuenta/Tarjeta: <strong className="font-mono text-foreground">{adminUsdAccount.accountNumber}</strong></span>
                    )}
                  </div>
                  {adminUsdAccount.instructions && (
                    <p className="text-[11px] text-muted-foreground">{adminUsdAccount.instructions}</p>
                  )}
                </>
              ) : (
                <p className="text-[11px] text-muted-foreground">
                  Configura y activa tu cuenta USD (ej. Tarjeta CLÁSICA en Cuba o Zelle/Banco USD) en <strong>Configuración de la Plaza</strong> para que los accionistas la vean aquí al realizar pagos.
                </p>
              )}
            </div>
          </div>

          {adminUsdAccount.accountNumber && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleCopyAccountText(adminUsdAccount.accountNumber, adminUsdAccount.label)}
              className="h-8 rounded-xl text-[11px] font-bold gap-1.5 shrink-0 border-amber-500/40 text-amber-800 dark:text-amber-300 hover:bg-amber-500/10"
            >
              <Copy className="w-3.5 h-3.5" />
              Copiar cuenta USD
            </Button>
          )}
        </div>
      )}

      {/* Tasa de Cambio del País (Editable por Admin y por Accionista/Socio) */}
      {(canManage || Boolean(selectedShareholder)) && (
        <Card className="rounded-3xl border-sky-500/30 bg-sky-500/5">
          <CardContent className="p-4 sm:p-5">
            <PlatformCurrencyRatesCard
              compactHeader
              formData={{
                countryCode: (platformSettings?.countryCode || activeCountryProfile.code) as CountryCode,
                countryConfig: platformSettings?.countryConfig,
                platformExchangeRates: platformSettings?.platformExchangeRates,
              }}
              onChange={(patch) =>
                setPlatformSettings((prev) => ({
                  ...(prev || {}),
                  platformExchangeRates: patch.platformExchangeRates,
                }))
              }
              onSaveRates={handleSaveCountryRates}
              savingRates={savingRates}
            />
          </CardContent>
        </Card>
      )}

      {/* Matriz Oficial de Roles: Administrador Global vs Accionista / Socio */}
      <Card className="rounded-3xl border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Roles y Responsabilidades: Administrador Global vs. Accionista / Socio
          </CardTitle>
          <CardDescription className="text-xs">
            Los datos globales del administrador se heredan desde Cuba; en cada país nuevo solo se completan los campos locales y del socio.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full text-xs">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="px-3 py-2.5 font-black">Área</th>
                  <th className="px-3 py-2.5 font-black">Administrador Global</th>
                  <th className="px-3 py-2.5 font-black">Accionista / Socio</th>
                  <th className="px-3 py-2.5 font-black">Responsable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ROLE_RESPONSIBILITY_MATRIX.map((row) => (
                  <tr key={row.area} className="hover:bg-muted/20">
                    <td className="px-3 py-2 font-bold text-foreground">{row.area}</td>
                    <td className="px-3 py-2 text-muted-foreground">{row.adminAccess}</td>
                    <td className="px-3 py-2 text-muted-foreground">{row.shareholderAccess}</td>
                    <td className="px-3 py-2">
                      <Badge
                        variant={row.filledBy === 'Administrador Global' ? 'default' : 'outline'}
                        className="text-[10px] font-bold whitespace-nowrap"
                      >
                        {row.filledBy}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3 rounded-2xl bg-amber-500/5 border border-amber-500/25 text-[11px] text-muted-foreground">
            <strong className="text-foreground">Campos que se dejan vacíos al instalar un país nuevo:</strong>{' '}
            {COUNTRY_LOCAL_EMPTY_FIELDS.join(' · ')}.
          </div>
        </CardContent>
      </Card>

      {/* Shareholder Selector (when multiple) */}
      {shareholders.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {shareholders.map((sh) => (
            <button
              key={sh.id}
              type="button"
              onClick={() => setSelectedId(sh.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                selectedShareholder?.id === sh.id
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-foreground border-border hover:border-primary/40'
              }`}
            >
              {sh.name} ({sh.countryCode}) {!sh.active ? '· Inactivo' : ''}
            </button>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!selectedShareholder ? (
        <Card className="rounded-3xl border-dashed">
          <CardContent className="p-8 text-center space-y-3">
            <UserCheck className="w-10 h-10 text-muted-foreground mx-auto opacity-60" />
            <h3 className="font-black text-base text-foreground">
              {canManage ? 'Aún no hay accionistas configurados' : 'Tu correo no tiene un acuerdo de accionista activo'}
            </h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              {canManage
                ? 'Crea el perfil del accionista del país con su cuenta bancaria receptora, su correo Google verificado y el porcentaje de reparto sobre suscripciones y comisiones.'
                : 'Solicita al administrador de la plataforma que verifique tu correo y active tu participación.'}
            </p>
            {canManage && (
              <Button type="button" onClick={openCreateShareholder} className="rounded-xl text-xs font-black gap-1.5">
                <Plus className="w-4 h-4" /> Registrar Primer Accionista
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Shareholder Profile & Bank Account */}
          <Card className="lg:col-span-5 rounded-3xl">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <CardTitle className="text-base font-black flex items-center gap-2">
                    {selectedShareholder.name}
                    <Badge variant={selectedShareholder.active ? 'default' : 'secondary'} className="text-[9px] font-black">
                      {selectedShareholder.active ? 'ACTIVO' : 'INACTIVO'}
                    </Badge>
                  </CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    {selectedShareholder.email} · País: {selectedShareholder.countryCode}
                  </CardDescription>
                </div>
                {canManage && (
                  <Button type="button" size="sm" variant="outline" onClick={() => openEditShareholder(selectedShareholder)} className="h-8 rounded-xl text-[11px] font-bold">
                    Editar
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              {/* Bank Account */}
              <div className="p-3.5 rounded-2xl bg-muted/40 border border-border space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">
                  Cuenta Bancaria Receptora ({selectedShareholder.accountCurrency})
                </span>
                <div className="font-black text-foreground">{selectedShareholder.bankName} · {selectedShareholder.accountType || 'Cuenta'}</div>
                <div className="text-muted-foreground">Titular: {selectedShareholder.accountHolder}</div>
                <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-background border border-border">
                  <span className="font-mono font-black truncate">{selectedShareholder.accountNumber}</span>
                  <Button type="button" size="icon" variant="ghost" className="h-7 w-7" onClick={() => copyText(selectedShareholder.accountNumber, 'Número de cuenta')}>
                    <Copy className="w-3.5 h-3.5" />
                  </Button>
                </div>
                {selectedShareholder.routingOrSwift && (
                  <div className="text-[11px] text-muted-foreground font-mono">Routing/SWIFT/CLABE: {selectedShareholder.routingOrSwift}</div>
                )}
                {canManage && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handlePublishReceivingAccount(selectedShareholder)}
                    className="w-full h-8 rounded-xl text-[11px] font-black mt-1 gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Publicar cuenta para cobros de tiendas
                  </Button>
                )}
              </div>

              {/* Revenue Split */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-2xl bg-amber-500/5 border border-amber-500/30 space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground block">Suscripciones</span>
                  <div className="font-black text-sm">
                    {selectedShareholder.subscriptionSharePercent}% Accionista
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {Math.round((100 - selectedShareholder.subscriptionSharePercent) * 100) / 100}% Admin
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-sky-500/5 border border-sky-500/30 space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground block">Comisiones</span>
                  <div className="font-black text-sm">
                    {selectedShareholder.commissionSharePercent}% Accionista
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {Math.round((100 - selectedShareholder.commissionSharePercent) * 100) / 100}% Admin
                  </div>
                </div>
              </div>

              {/* Split Totals (Base + USD + EUR) */}
              <div className="p-3.5 rounded-2xl bg-background border border-border space-y-2">
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Suscripciones brutas</span>
                  <div className="text-right tabular-nums">
                    <div className="font-bold">{formatPlatformAmount(revenueSummary.grossSubscriptionsBase, rates.baseCurrency)}</div>
                    <div className="text-[10px] text-muted-foreground">{renderBaseUsdEur(revenueSummary.grossSubscriptionsBase)}</div>
                  </div>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Comisiones brutas</span>
                  <div className="text-right tabular-nums">
                    <div className="font-bold">{formatPlatformAmount(revenueSummary.grossCommissionsBase, rates.baseCurrency)}</div>
                    <div className="text-[10px] text-muted-foreground">{renderBaseUsdEur(revenueSummary.grossCommissionsBase)}</div>
                  </div>
                </div>
                <div className="border-t border-border pt-2 flex justify-between gap-2 font-black">
                  <span>Parte Accionista</span>
                  <div className="text-right tabular-nums">
                    <div className="text-amber-600 dark:text-amber-400">
                      {formatPlatformAmount(revenueSummary.shareholderTotalCutBase, rates.baseCurrency)}
                    </div>
                    <div className="text-[10px] font-semibold text-muted-foreground">{renderBaseUsdEur(revenueSummary.shareholderTotalCutBase)}</div>
                  </div>
                </div>
                <div className="flex justify-between gap-2 font-black">
                  <span>Parte Administrador</span>
                  <div className="text-right tabular-nums">
                    <div className="text-emerald-600 dark:text-emerald-400">
                      {formatPlatformAmount(revenueSummary.adminTotalCutBase, rates.baseCurrency)}
                    </div>
                    <div className="text-[10px] font-semibold text-muted-foreground">{renderBaseUsdEur(revenueSummary.adminTotalCutBase)}</div>
                  </div>
                </div>
                <div className="flex justify-between gap-2 text-[11px] text-muted-foreground border-t border-border/60 pt-1.5">
                  <span>Pagos externos ya registrados</span>
                  <div className="text-right tabular-nums">
                    <div className="font-bold text-foreground">{formatPlatformAmount(revenueSummary.paidShareholderToAdminBase, rates.baseCurrency)}</div>
                    <div className="text-[10px]">{renderBaseUsdEur(revenueSummary.paidShareholderToAdminBase)}</div>
                  </div>
                </div>
              </div>

              {selectedShareholder.adminCollectionMethod && (
                <div className="text-[11px] text-muted-foreground">
                  <strong className="text-foreground">Método de cobro externo al admin:</strong> {selectedShareholder.adminCollectionMethod}
                </div>
              )}
              {selectedShareholder.agreementReference && (
                <div className="text-[11px] text-muted-foreground">
                  <strong className="text-foreground">Referencia de acuerdo:</strong> {selectedShareholder.agreementReference}
                </div>
              )}

              {/* Shareholder Social Networks */}
              <div className="p-3.5 rounded-2xl bg-muted/35 border border-border space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                    Redes Sociales para Promoción
                  </span>
                  {(canManage || (isShareholder && normalizeShareholderEmail(user?.email) === normalizeShareholderEmail(selectedShareholder.email))) && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => openSocialProfilesEditor(selectedShareholder)}
                      className="h-7 rounded-xl text-[10px] font-bold px-2.5"
                    >
                      {normalizeSocialProfiles(selectedShareholder.socialProfiles).length > 0 ? 'Editar redes' : 'Agregar redes'}
                    </Button>
                  )}
                </div>
                {normalizeSocialProfiles(selectedShareholder.socialProfiles).length === 0 ? (
                  <p className="text-[11px] text-muted-foreground">
                    Sin redes sociales registradas aún. Elige las redes del accionista para personalizar los guiones y campañas de su país.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {normalizeSocialProfiles(selectedShareholder.socialProfiles).map((soc) => {
                      const opt = getSocialNetworkOption(soc.network);
                      const href = resolveSocialProfileHref(soc);
                      return (
                        <div key={soc.id} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-background border border-border">
                          <div className="min-w-0">
                            <span className="text-[10px] font-black text-foreground block">
                              {opt.shortTag}{soc.label ? ` · ${soc.label}` : ''}
                            </span>
                            <span className="text-[11px] text-muted-foreground truncate block">{soc.handleOrUrl}</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7"
                              onClick={() => copyText(soc.handleOrUrl, opt.shortTag)}
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                            {href && (
                              <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center h-7 w-7 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                              >
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Right: External Settlements & Supporting Documents */}
          <Card className="lg:col-span-7 rounded-3xl">
            <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-black flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  Liquidaciones Externas y Documentos de Respaldo
                </CardTitle>
                <CardDescription className="text-xs">
                  Registro histórico de los pagos realizados fuera de la plataforma con su comprobante adjunto.
                </CardDescription>
              </div>
              {canManage && (
                <Button type="button" size="sm" onClick={() => setShowPayoutForm(true)} className="h-8 rounded-xl text-[11px] font-black gap-1">
                  <Plus className="w-3.5 h-3.5" /> Registrar
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              {filteredPayouts.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed text-center text-xs text-muted-foreground">
                  Todavía no hay pagos externos registrados para este accionista.
                </div>
              ) : (
                filteredPayouts.map((pay) => (
                  <div key={pay.id} className="p-3.5 rounded-2xl border border-border bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center flex-wrap gap-2">
                        <Badge variant="outline" className="text-[9px] font-black">
                          {pay.direction === 'shareholder_to_admin' ? 'Accionista → Admin' : 'Admin → Accionista'}
                        </Badge>
                        <span className="font-black text-foreground">{pay.periodLabel}</span>
                        <span className="text-[11px] text-muted-foreground">
                          {new Date(pay.paidAt).toLocaleDateString('es')}
                        </span>
                      </div>
                      <div className="font-black text-sm tabular-nums text-foreground">
                        {formatPlatformAmount(pay.amountBase, pay.baseCurrency)}
                        <span className="text-[11px] font-semibold text-muted-foreground ml-2">
                          (≈ {formatPlatformAmount(pay.amountUSD, 'USD')} · {formatPlatformAmount(pay.amountEUR, 'EUR')})
                        </span>
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {pay.paymentMethod} ({pay.paymentCurrency}) · Ref: <span className="font-mono font-bold text-foreground">{pay.reference}</span>
                      </div>
                      {pay.notes && <p className="text-[11px] text-muted-foreground italic">{pay.notes}</p>}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {pay.documentUrl && (
                        <a
                          href={pay.documentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-bold text-[11px] hover:bg-emerald-500/20"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          {pay.documentName || 'Respaldo'}
                        </a>
                      )}
                      {canManage && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-rose-500 hover:bg-rose-500/10"
                          onClick={() => handleDeletePayout(pay.id)}
                          aria-label={`Eliminar pago ${pay.reference}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal / Panel: Create or Edit Shareholder */}
      {canManage && showShareholderForm && (
        <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveShareholder}
            className="bg-card border border-border rounded-3xl max-w-2xl w-full max-h-[90dvh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black">{editingShareholderId ? 'Editar Accionista' : 'Registrar Nuevo Accionista'}</h3>
              <Button type="button" size="sm" variant="ghost" onClick={() => setShowShareholderForm(false)}>Cerrar</Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <Label>Nombre completo *</Label>
                <Input required value={shForm.name} onChange={(e) => setShForm({ ...shForm, name: e.target.value })} className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>Correo Google (acceso solo lectura) *</Label>
                <Input required type="email" value={shForm.email} onChange={(e) => setShForm({ ...shForm, email: e.target.value })} className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>Teléfono / WhatsApp</Label>
                <Input value={shForm.phone} onChange={(e) => setShForm({ ...shForm, phone: e.target.value })} className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>País</Label>
                <select
                  value={shForm.countryCode}
                  onChange={(e) => setShForm({ ...shForm, countryCode: e.target.value as CountryCode })}
                  className="mt-1 w-full h-9 rounded-xl border border-input bg-background px-3 text-xs font-bold"
                >
                  {COUNTRY_PRESET_LIST.map((p) => (
                    <option key={p.code} value={p.code}>{p.name} ({p.code})</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Banco receptor *</Label>
                <Input required value={shForm.bankName} onChange={(e) => setShForm({ ...shForm, bankName: e.target.value })} placeholder="Ej. Banco Popular, BROU, BBVA" className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>Titular de la cuenta</Label>
                <Input value={shForm.accountHolder} onChange={(e) => setShForm({ ...shForm, accountHolder: e.target.value })} className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>Número de cuenta / IBAN / CLABE *</Label>
                <Input required value={shForm.accountNumber} onChange={(e) => setShForm({ ...shForm, accountNumber: e.target.value })} className="mt-1 rounded-xl font-mono" />
              </div>
              <div>
                <Label>Moneda de la cuenta</Label>
                <select
                  value={shForm.accountCurrency}
                  onChange={(e) => setShForm({ ...shForm, accountCurrency: e.target.value as Currency })}
                  className="mt-1 w-full h-9 rounded-xl border border-input bg-background px-3 text-xs font-bold"
                >
                  {(['DOP', 'UYU', 'GYD', 'MXN', 'COP', 'CUP', 'USD', 'EUR'] as Currency[]).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>% Accionista en Suscripciones</Label>
                <Input type="number" min={0} max={100} step={0.5} value={shForm.subscriptionSharePercent} onChange={(e) => setShForm({ ...shForm, subscriptionSharePercent: Number(e.target.value) })} className="mt-1 rounded-xl font-black" />
              </div>
              <div>
                <Label>% Accionista en Comisiones</Label>
                <Input type="number" min={0} max={100} step={0.5} value={shForm.commissionSharePercent} onChange={(e) => setShForm({ ...shForm, commissionSharePercent: Number(e.target.value) })} className="mt-1 rounded-xl font-black" />
              </div>
              <div>
                <Label>Routing / SWIFT (opcional)</Label>
                <Input value={shForm.routingOrSwift} onChange={(e) => setShForm({ ...shForm, routingOrSwift: e.target.value })} className="mt-1 rounded-xl font-mono" />
              </div>
              <div>
                <Label>Referencia de contrato / acuerdo</Label>
                <Input value={shForm.agreementReference} onChange={(e) => setShForm({ ...shForm, agreementReference: e.target.value })} placeholder="Ej. ACUERDO-RD-2026-01" className="mt-1 rounded-xl" />
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <Label>Gestión de cobro externo hacia el Administrador</Label>
                <Input value={shForm.adminCollectionMethod} onChange={(e) => setShForm({ ...shForm, adminCollectionMethod: e.target.value })} placeholder="Ej. Remesa mensual USD, Zelle, Western Union" className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>Instrucciones de pago visibles para las tiendas</Label>
                <Textarea rows={2} value={shForm.paymentInstructions} onChange={(e) => setShForm({ ...shForm, paymentInstructions: e.target.value })} className="mt-1 rounded-xl" />
              </div>
              <div className="p-3.5 rounded-2xl bg-muted/35 border border-border">
                <SocialProfilesEditor
                  value={shForm.socialProfiles}
                  onChange={(next) => setShForm({ ...shForm, socialProfiles: next })}
                  title="Redes Sociales del Accionista"
                  description="Elige las redes donde el accionista publicará las campañas de su país (Facebook, Instagram, TikTok, WhatsApp, Telegram, Podcast, etc.)."
                />
              </div>
              <label className="flex items-center gap-2 font-bold cursor-pointer pt-1">
                <input type="checkbox" checked={shForm.active} onChange={(e) => setShForm({ ...shForm, active: e.target.checked })} />
                Accionista activo (con permiso de lectura a estadísticas)
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowShareholderForm(false)} className="rounded-xl">Cancelar</Button>
              <Button type="submit" disabled={savingShareholder} className="rounded-xl font-black">
                {savingShareholder ? 'Guardando...' : 'Guardar Accionista'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Shareholder self-service / quick social profiles editor */}
      {showSocialModal && selectedShareholder && (
        <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl max-w-2xl w-full max-h-[90dvh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black">Redes Sociales — {selectedShareholder.name}</h3>
                <p className="text-[11px] text-muted-foreground">
                  Elige tus redes y completa tus enlaces o usuarios para usarlos en el guión y calendario de publicaciones.
                </p>
              </div>
              <Button type="button" size="sm" variant="ghost" onClick={() => setShowSocialModal(false)}>Cerrar</Button>
            </div>
            <SocialProfilesEditor
              value={socialDraft}
              onChange={setSocialDraft}
              title="Tus Redes Seleccionadas"
            />
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <Button type="button" variant="outline" onClick={() => setShowSocialModal(false)} className="rounded-xl">
                Cancelar
              </Button>
              <Button
                type="button"
                disabled={savingSocial}
                onClick={handleSaveSocialProfilesOnly}
                className="rounded-xl font-black"
              >
                {savingSocial ? 'Guardando...' : 'Guardar Redes Sociales'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Record External Payout with Supporting Document */}
      {canManage && showPayoutForm && selectedShareholder && (
        <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSavePayout}
            className="bg-card border border-border rounded-3xl max-w-xl w-full max-h-[90dvh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black">Registrar Pago Externo — {selectedShareholder.name}</h3>
              <Button type="button" size="sm" variant="ghost" onClick={() => setShowPayoutForm(false)}>Cerrar</Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <Label>Sentido del pago</Label>
                <select
                  value={payoutForm.direction}
                  onChange={(e) => setPayoutForm({ ...payoutForm, direction: e.target.value as any })}
                  className="mt-1 w-full h-9 rounded-xl border border-input bg-background px-3 text-xs font-bold"
                >
                  <option value="shareholder_to_admin">Accionista → Administrador</option>
                  <option value="admin_to_shareholder">Administrador → Accionista</option>
                </select>
              </div>
              <div>
                <Label>Período liquidado *</Label>
                <Input required value={payoutForm.periodLabel} onChange={(e) => setPayoutForm({ ...payoutForm, periodLabel: e.target.value })} placeholder="Ej. Diciembre 2026" className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>Monto equivalente en {rates.baseCurrency} *</Label>
                <Input required type="number" step="0.01" min="0.01" value={payoutForm.amountBase} onChange={(e) => setPayoutForm({ ...payoutForm, amountBase: e.target.value })} className="mt-1 rounded-xl font-black" />
              </div>
              <div>
                <Label>Fecha de pago *</Label>
                <Input required type="date" value={payoutForm.paidAt} onChange={(e) => setPayoutForm({ ...payoutForm, paidAt: e.target.value })} className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>Moneda real enviada</Label>
                <select
                  value={payoutForm.paymentCurrency}
                  onChange={(e) => setPayoutForm({ ...payoutForm, paymentCurrency: e.target.value as Currency })}
                  className="mt-1 w-full h-9 rounded-xl border border-input bg-background px-3 text-xs font-bold"
                >
                  {(['USD', 'EUR', rates.baseCurrency] as Currency[]).filter((v, i, a) => a.indexOf(v) === i).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Método externo *</Label>
                <Input required value={payoutForm.paymentMethod} onChange={(e) => setPayoutForm({ ...payoutForm, paymentMethod: e.target.value })} placeholder="Zelle, Remesa, Transferencia..." className="mt-1 rounded-xl" />
              </div>
              <div className="sm:col-span-2">
                <Label>Número de referencia / comprobante *</Label>
                <Input required value={payoutForm.reference} onChange={(e) => setPayoutForm({ ...payoutForm, reference: e.target.value })} className="mt-1 rounded-xl font-mono" />
              </div>
            </div>

            <div className="space-y-2 text-xs p-3.5 rounded-2xl bg-muted/40 border border-border">
              <Label className="flex items-center gap-1.5 font-black">
                <Upload className="w-3.5 h-3.5 text-emerald-600" /> Documento de respaldo (comprobante PDF o imagen)
              </Label>
              <Input
                type="file"
                accept=".pdf,image/*"
                disabled={uploadingDoc}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadSupportingDocument(file);
                }}
                className="h-9 rounded-xl text-xs"
              />
              <Input
                value={payoutForm.documentUrl}
                onChange={(e) => setPayoutForm({ ...payoutForm, documentUrl: e.target.value })}
                placeholder="O pega un enlace seguro https://... (Drive, Dropbox, comprobante)"
                className="h-9 rounded-xl text-xs"
              />
              <Input
                value={payoutForm.documentName}
                onChange={(e) => setPayoutForm({ ...payoutForm, documentName: e.target.value })}
                placeholder="Nombre del documento (ej. Recibo Zelle Dic 2026)"
                className="h-9 rounded-xl text-xs"
              />
            </div>

            <div className="text-xs">
              <Label>Notas adicionales</Label>
              <Textarea rows={2} value={payoutForm.notes} onChange={(e) => setPayoutForm({ ...payoutForm, notes: e.target.value })} className="mt-1 rounded-xl" />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowPayoutForm(false)} className="rounded-xl">Cancelar</Button>
              <Button type="submit" disabled={savingPayout || uploadingDoc} className="rounded-xl font-black">
                {savingPayout ? 'Registrando...' : 'Guardar Pago y Respaldo'}
              </Button>
            </div>
          </form>
        </div>
      )}
      {/* Modal: Shareholder Onboarding Template */}
      {canManage && (
        <ShareholderOnboardingTemplateModal
          open={showTemplateModal}
          onClose={() => setShowTemplateModal(false)}
          activeCountryProfile={activeCountryProfile}
          platformSettings={platformSettings}
          selectedShareholder={selectedShareholder}
        />
      )}
    </div>
  );
}
