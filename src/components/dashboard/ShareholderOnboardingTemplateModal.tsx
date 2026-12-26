import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileText,
  Mail,
  MessageCircle,
  Printer,
  Send,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { COUNTRY_PRESET_LIST, CountryProfile } from '../../config/countryProfiles';
import { GLOBAL_ADMIN_DEFAULTS } from '../../config/globalAdminDefaults';
import { CountryCode, PlatformSettings, ShareholderProfile } from '../../types';
import {
  buildShareholderOnboardingHtml,
  buildShareholderOnboardingMailtoUrl,
  buildShareholderOnboardingText,
  buildShareholderOnboardingWhatsAppUrl,
  resolveTemplateCountryProfile,
} from '../../utils/shareholderOnboardingTemplate';

interface ShareholderOnboardingTemplateModalProps {
  open: boolean;
  onClose: () => void;
  activeCountryProfile: CountryProfile;
  platformSettings?: Partial<PlatformSettings> | null;
  selectedShareholder?: ShareholderProfile | null;
}

export function ShareholderOnboardingTemplateModal({
  open,
  onClose,
  activeCountryProfile,
  platformSettings,
  selectedShareholder,
}: ShareholderOnboardingTemplateModalProps) {
  const [countryCode, setCountryCode] = useState<CountryCode>(
    (selectedShareholder?.countryCode || activeCountryProfile.code || 'DO') as CountryCode
  );
  const [useSelectedPrefill, setUseSelectedPrefill] = useState<boolean>(false);
  const [recipientName, setRecipientName] = useState<string>('');
  const [recipientEmail, setRecipientEmail] = useState<string>('');
  const [recipientPhone, setRecipientPhone] = useState<string>('');
  const [agreementReference, setAgreementReference] = useState<string>('');
  const [subscriptionSharePercent, setSubscriptionSharePercent] = useState<string>('20');
  const [commissionSharePercent, setCommissionSharePercent] = useState<string>('20');
  const [adminCollectionMethod, setAdminCollectionMethod] = useState<string>(
    'Transferencia internacional / Zelle'
  );
  const [includeMarketingTempNote, setIncludeMarketingTempNote] = useState<boolean>(true);
  const [previewMode, setPreviewMode] = useState<'text' | 'html'>('text');

  const countryProfile = useMemo(
    () => resolveTemplateCountryProfile(countryCode),
    [countryCode]
  );

  const templateOptions = useMemo(() => {
    const subNum = Number(subscriptionSharePercent);
    const commNum = Number(commissionSharePercent);
    return {
      countryProfile,
      platformBrandName: platformSettings?.platformBrandName || 'PaTí Plaza Digital',
      adminContactEmail: platformSettings?.supportEmail || GLOBAL_ADMIN_DEFAULTS.supportEmail,
      adminWhatsapp:
        platformSettings?.platformBillingWhatsapp ||
        platformSettings?.supportWhatsapp ||
        GLOBAL_ADMIN_DEFAULTS.supportWhatsapp,
      existingShareholder: useSelectedPrefill ? selectedShareholder : null,
      recipientName: recipientName.trim() || undefined,
      recipientEmail: recipientEmail.trim() || undefined,
      recipientPhone: recipientPhone.trim() || undefined,
      agreementReference: agreementReference.trim() || undefined,
      subscriptionSharePercent: Number.isFinite(subNum) ? subNum : undefined,
      commissionSharePercent: Number.isFinite(commNum) ? commNum : undefined,
      adminCollectionMethod: adminCollectionMethod.trim() || undefined,
      includeMarketingTempNote,
    };
  }, [
    countryProfile,
    platformSettings,
    useSelectedPrefill,
    selectedShareholder,
    recipientName,
    recipientEmail,
    recipientPhone,
    agreementReference,
    subscriptionSharePercent,
    commissionSharePercent,
    adminCollectionMethod,
    includeMarketingTempNote,
  ]);

  const plainText = useMemo(
    () => buildShareholderOnboardingText(templateOptions),
    [templateOptions]
  );

  const htmlDoc = useMemo(
    () => buildShareholderOnboardingHtml(templateOptions),
    [templateOptions]
  );

  const whatsappUrl = useMemo(
    () => buildShareholderOnboardingWhatsAppUrl(templateOptions),
    [templateOptions]
  );

  const mailtoUrl = useMemo(
    () => buildShareholderOnboardingMailtoUrl(templateOptions),
    [templateOptions]
  );

  if (!open) return null;

  const handleTogglePrefill = (checked: boolean) => {
    setUseSelectedPrefill(checked);
    if (checked && selectedShareholder) {
      setCountryCode(selectedShareholder.countryCode);
      setRecipientName(selectedShareholder.name || '');
      setRecipientEmail(selectedShareholder.email || '');
      setRecipientPhone(selectedShareholder.phone || '');
      setAgreementReference(selectedShareholder.agreementReference || '');
      setSubscriptionSharePercent(String(selectedShareholder.subscriptionSharePercent ?? 20));
      setCommissionSharePercent(String(selectedShareholder.commissionSharePercent ?? 20));
      setAdminCollectionMethod(
        selectedShareholder.adminCollectionMethod || 'Transferencia internacional / Zelle'
      );
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(plainText);
      toast.success('Plantilla copiada. Lista para pegar en WhatsApp o correo.');
    } catch {
      toast.error('No se pudo copiar automáticamente.');
    }
  };

  const handleDownloadFile = (content: string, mime: string, ext: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ficha-Accionista-PaTi-${countryProfile.code}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast.success(`Archivo ${ext.toUpperCase()} descargado.`);
  };

  const handlePrintFromIframe = () => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.srcdoc = htmlDoc;
    document.body.appendChild(iframe);
    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        toast.error('Descarga la ficha HTML y ábrela en el navegador para imprimir a PDF.');
      } finally {
        setTimeout(() => iframe.remove(), 2500);
      }
    };
  };

  return (
    <div className="fixed inset-0 z-[110] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-card border border-border rounded-3xl max-w-4xl w-full max-h-[92dvh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-3 bg-muted/30">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-black flex items-center gap-2 text-foreground">
                <FileText className="w-4 h-4 text-emerald-600" />
                Plantilla para Enviar al Accionista / Socio
              </h3>
              <Badge variant="outline" className="text-[10px] font-black">
                {countryProfile.name} ({countryProfile.code})
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Envía esta ficha lista para completar con los datos locales y bancarios del socio. Los datos globales del administrador ya están heredados desde Cuba.
            </p>
          </div>
          <Button type="button" size="icon" variant="ghost" onClick={onClose} className="rounded-xl shrink-0">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Config grid */}
          <div className="p-3.5 rounded-2xl bg-muted/30 border border-border space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <Label className="text-[11px] font-bold">País del socio</Label>
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value as CountryCode)}
                  className="mt-1 w-full h-9 rounded-xl border border-input bg-background px-2.5 text-xs font-bold"
                >
                  {COUNTRY_PRESET_LIST.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.name} ({p.code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-[11px] font-bold">Nombre (opcional)</Label>
                <Input
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Dejar vacío para llenar"
                  className="mt-1 h-9 rounded-xl text-xs"
                />
              </div>
              <div>
                <Label className="text-[11px] font-bold">Correo Google (opcional)</Label>
                <Input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="socio@gmail.com"
                  className="mt-1 h-9 rounded-xl text-xs"
                />
              </div>
              <div>
                <Label className="text-[11px] font-bold">WhatsApp socio (opcional)</Label>
                <Input
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="+1 809 000 0000"
                  className="mt-1 h-9 rounded-xl text-xs"
                />
              </div>
              <div>
                <Label className="text-[11px] font-bold">Referencia acuerdo</Label>
                <Input
                  value={agreementReference}
                  onChange={(e) => setAgreementReference(e.target.value)}
                  placeholder={`ACUERDO-${countryProfile.code}-2026-01`}
                  className="mt-1 h-9 rounded-xl text-xs"
                />
              </div>
              <div>
                <Label className="text-[11px] font-bold">% Suscripciones</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={subscriptionSharePercent}
                  onChange={(e) => setSubscriptionSharePercent(e.target.value)}
                  className="mt-1 h-9 rounded-xl text-xs font-bold"
                />
              </div>
              <div>
                <Label className="text-[11px] font-bold">% Comisiones</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={commissionSharePercent}
                  onChange={(e) => setCommissionSharePercent(e.target.value)}
                  className="mt-1 h-9 rounded-xl text-xs font-bold"
                />
              </div>
              <div>
                <Label className="text-[11px] font-bold">Liquidación al Admin</Label>
                <Input
                  value={adminCollectionMethod}
                  onChange={(e) => setAdminCollectionMethod(e.target.value)}
                  className="mt-1 h-9 rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <label className="flex items-center gap-2 text-[11px] font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeMarketingTempNote}
                  onChange={(e) => setIncludeMarketingTempNote(e.target.checked)}
                />
                Incluir nota de acceso temporal al Marketing Kit
              </label>
              {selectedShareholder && (
                <label className="flex items-center gap-2 text-[11px] font-bold cursor-pointer text-emerald-700 dark:text-emerald-300">
                  <input
                    type="checkbox"
                    checked={useSelectedPrefill}
                    onChange={(e) => handleTogglePrefill(e.target.checked)}
                  />
                  Pre-llenar con {selectedShareholder.name}
                </label>
              )}
            </div>
          </div>

          {/* Preview switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl bg-muted/60 p-1 border border-border">
              <button
                type="button"
                onClick={() => setPreviewMode('text')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition-colors cursor-pointer ${
                  previewMode === 'text' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
                }`}
              >
                Texto WhatsApp / Correo
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('html')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition-colors cursor-pointer ${
                  previewMode === 'html' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
                }`}
              >
                Vista Imprimible (PDF / HTML)
              </button>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-300 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Sin contraseñas ni datos sensibles del admin
            </div>
          </div>

          {previewMode === 'text' ? (
            <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-border max-h-[340px] overflow-y-auto text-foreground">
              {plainText}
            </pre>
          ) : (
            <div className="rounded-2xl border border-border overflow-hidden bg-white">
              <iframe
                title="Vista previa ficha imprimible"
                srcDoc={htmlDoc}
                sandbox=""
                className="w-full h-[360px] bg-white"
              />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-border bg-muted/20 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={handleCopyText} className="h-9 rounded-xl text-xs font-black gap-1.5">
              <ClipboardCopy className="w-3.5 h-3.5" />
              Copiar texto
            </Button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Enviar por WhatsApp
            </a>
            <a
              href={mailtoUrl}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-bold border border-border bg-background hover:bg-muted text-foreground transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              Abrir en correo
            </a>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleDownloadFile(plainText, 'text/plain;charset=utf-8', 'txt')}
              className="h-9 rounded-xl text-xs font-bold gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              .TXT
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleDownloadFile(htmlDoc, 'text/html;charset=utf-8', 'html')}
              className="h-9 rounded-xl text-xs font-bold gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              Ficha .HTML
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handlePrintFromIframe}
              className="h-9 rounded-xl text-xs font-bold gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir / PDF
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
