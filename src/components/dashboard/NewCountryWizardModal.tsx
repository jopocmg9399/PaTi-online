import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Rocket,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { doc, setDoc } from 'firebase/firestore';
import { db, getAuthHeaders } from '../../firebase';
import { CountryCode, MasterInstance } from '../../types';
import { COUNTRY_PRESETS, COUNTRY_PRESET_LIST } from '../../config/countryProfiles';
import {
  buildRenderEnvBundle,
  extractBareHostname,
  generateSecureMasterToken,
  getSuggestedRenderServiceName,
  parseFirebaseConfigSnippet,
} from '../../utils/countryDeployWizard';
import { sanitizeMasterInstanceId, validateSafeInstanceUrl } from '../../utils/masterHub';
import CountryFlagBadge from '../CountryFlagBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface NewCountryWizardModalProps {
  open: boolean;
  initialCountryCode?: CountryCode;
  onClose: () => void;
  onRegistered: (instance: MasterInstance) => void;
}

type WizardStep = 1 | 2 | 3 | 4;

const FIREBASE_CHECKLIST_ITEMS = [
  { id: 'fb_project', label: 'Creé el proyecto nuevo en Firebase Console (sin tocar el de Cuba).' },
  { id: 'fb_auth', label: 'Activé Authentication → Google con mi correo de asistencia y pulsé Save / Guardar.' },
  { id: 'fb_firestore', label: 'Creé Firestore Database (Standard, ID "(default)", modo producción).' },
  { id: 'fb_rules', label: 'Borré las reglas viejas en Firestore → Rules / Reglas, pegué las nuestras y pulsé Publish.' },
  { id: 'fb_webapp', label: 'Registré la app Web (</>) sin marcar Firebase Hosting y copié el bloque firebaseConfig.' },
];

export default function NewCountryWizardModal({
  open,
  initialCountryCode = 'DO',
  onClose,
  onRegistered,
}: NewCountryWizardModalProps) {
  const [step, setStep] = useState<WizardStep>(1);
  const [countryCode, setCountryCode] = useState<CountryCode>(initialCountryCode);
  const [instanceName, setInstanceName] = useState(`PaTí ${COUNTRY_PRESETS[initialCountryCode]?.name || 'Nuevo País'}`);
  const [firebaseSnippet, setFirebaseSnippet] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [masterToken, setMasterToken] = useState(() => {
    try {
      return generateSecureMasterToken(24);
    } catch {
      return '';
    }
  });
  const [renderUrl, setRenderUrl] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [loadingRules, setLoadingRules] = useState(false);
  const [saving, setSaving] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  // Sync country preset when opening from a specific card (RD / UY)
  React.useEffect(() => {
    if (!open) return;
    const code = initialCountryCode && initialCountryCode !== 'CU' ? initialCountryCode : 'DO';
    setCountryCode(code);
    setInstanceName(`PaTí ${COUNTRY_PRESETS[code]?.name || 'Nuevo País'}`);
    setStep(1);
    setFirebaseSnippet('');
    setGeminiApiKey('');
    setShowGeminiKey(false);
    setRenderUrl('');
    setCopiedKey(null);
    setCheckedItems({});
  }, [open, initialCountryCode]);

  const parsedResult = useMemo(() => parseFirebaseConfigSnippet(firebaseSnippet), [firebaseSnippet]);
  const preset = COUNTRY_PRESETS[countryCode] || COUNTRY_PRESETS.DO;
  const suggestedServiceName = getSuggestedRenderServiceName(countryCode);
  const bareDomain = useMemo(() => extractBareHostname(renderUrl), [renderUrl]);
  const fallbackDomain = `${suggestedServiceName}.onrender.com`;

  const envBundle = useMemo(() => {
    if (!parsedResult.ok || !parsedResult.config) return '';
    return buildRenderEnvBundle({
      countryCode,
      firebase: parsedResult.config,
      masterToken,
      geminiApiKey,
    });
  }, [countryCode, parsedResult, masterToken, geminiApiKey]);

  if (!open) return null;

  const toggleCheck = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const markCopied = (key: string, msg: string) => {
    setCopiedKey(key);
    toast.success(msg);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2500);
  };

  const handleCopyText = async (text: string, key: string, msg: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      markCopied(key, msg);
    } catch {
      toast.error('No se pudo copiar automáticamente. Selecciona el texto manualmente.');
    }
  };

  const handleRegenerateToken = () => {
    try {
      setMasterToken(generateSecureMasterToken(24));
      toast.success('Nueva llave segura generada.');
    } catch (e: any) {
      toast.error(e?.message || 'No se pudo generar la llave.');
    }
  };

  const handleDownloadEnvFile = () => {
    if (!envBundle) return;
    const blob = new Blob([envBundle], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${suggestedServiceName}.env`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Archivo ${suggestedServiceName}.env descargado.`);
  };

  const handleCopyFirestoreRules = async () => {
    setLoadingRules(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/master/firestore-rules', { headers, cache: 'no-store' });
      if (!res.ok) {
        throw new Error('No se pudieron obtener las reglas de seguridad.');
      }
      const rulesText = await res.text();
      await navigator.clipboard.writeText(rulesText);
      setCheckedItems((prev) => ({ ...prev, fb_rules: true }));
      markCopied('rules', 'Reglas copiadas. En Firebase → Firestore → Rules / Reglas, borra todo, pega y pulsa Publish.');
    } catch (err: any) {
      toast.error(err?.message || 'No se pudieron copiar las reglas.');
    } finally {
      setLoadingRules(false);
    }
  };

  const handleRegisterInstance = async () => {
    const cleanName = instanceName.trim() || `PaTí ${preset.name}`;
    const urlCheck = validateSafeInstanceUrl(renderUrl);
    if (!urlCheck.valid) {
      toast.error(urlCheck.reason || 'La URL no es válida.');
      return;
    }

    setSaving(true);
    try {
      const id = sanitizeMasterInstanceId(`${countryCode}-${cleanName}`);
      const payload: MasterInstance = {
        id,
        name: cleanName.slice(0, 140),
        countryCode,
        baseUrl: urlCheck.url || '',
        firebaseProjectId: parsedResult.config?.projectId || '',
        status: urlCheck.url ? 'live' : 'preview',
        shareholderName: '',
        notes: `Servicio sugerido en Render: ${suggestedServiceName}. Creado con el Asistente Paso a Paso.`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      await setDoc(doc(db, 'master_instances', id), payload, { merge: true });
      toast.success(`${cleanName} quedó registrado en tu Panel Maestro.`);
      onRegistered(payload);
      onClose();
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo guardar el país en el Panel Maestro.');
    } finally {
      setSaving(false);
    }
  };

  const canProceedStep2 = parsedResult.ok && !parsedResult.isOriginalCubaDb;

  const renderCopyRow = (label: string, value: string, key: string, note?: string) => (
    <div
      key={key}
      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-background border border-border"
    >
      <div className="min-w-0">
        <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">{label}</div>
        <div className="text-xs font-mono font-bold text-foreground break-all">{value}</div>
        {note && <div className="text-[10px] text-muted-foreground mt-0.5">{note}</div>}
      </div>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={() => handleCopyText(value, key, `${label} copiado.`)}
        className="h-7 px-2 text-[11px] font-bold gap-1 shrink-0"
      >
        {copiedKey === key ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
        {copiedKey === key ? 'Listo' : 'Copiar'}
      </Button>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-card border border-border rounded-3xl shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-card/95 backdrop-blur border-b border-border px-5 py-4 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h3 className="text-base font-black text-foreground">
                Asistente Guiado para Nuevo País
              </h3>
              <Badge variant="outline" className="text-[10px] font-black">
                Paso {step} de 4
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Instrucciones exactas en <strong>English / Español</strong> tal como aparecen en Firebase y Render. Cuba no se toca.
            </p>
          </div>
          <Button type="button" size="icon" variant="ghost" onClick={onClose} aria-label="Cerrar asistente">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Step progress bar */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { n: 1 as WizardStep, title: '1. País' },
              { n: 2 as WizardStep, title: '2. Firebase' },
              { n: 3 as WizardStep, title: '3. Render' },
              { n: 4 as WizardStep, title: '4. Activar acceso' },
            ].map((s) => (
              <button
                key={s.n}
                type="button"
                onClick={() => {
                  if (s.n === 1 || s.n === 2 || canProceedStep2) {
                    setStep(s.n);
                  }
                }}
                disabled={(s.n === 3 || s.n === 4) && !canProceedStep2}
                className={`text-center py-1.5 px-2 rounded-xl text-[11px] font-black border transition-colors ${
                  step === s.n
                    ? 'bg-primary text-primary-foreground border-primary'
                    : step > s.n
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/35 cursor-pointer'
                    : 'bg-muted/40 text-muted-foreground border-border disabled:opacity-60'
                }`}
              >
                {step > s.n ? `✓ ${s.title}` : s.title}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5">
          {/* STEP 1: COUNTRY */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black text-foreground block">
                  ¿Qué país quieres instalar?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {COUNTRY_PRESET_LIST.filter((p) => p.code !== 'CU').map((p) => {
                    const selected = countryCode === p.code;
                    const displayName = p.code === 'CUSTOM' ? 'Otros' : p.name;
                    return (
                      <button
                        key={p.code}
                        type="button"
                        onClick={() => {
                          setCountryCode(p.code);
                          setInstanceName(p.code === 'CUSTOM' ? 'PaTí' : `PaTí ${p.name}`);
                        }}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                          selected
                            ? 'bg-primary/10 border-primary ring-2 ring-primary/20'
                            : 'bg-background border-border hover:border-primary/40'
                        }`}
                      >
                        <CountryFlagBadge countryCode={p.code} className="w-6 h-4 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-black text-foreground truncate">{displayName}</div>
                          <div className="text-[10px] text-muted-foreground">{p.code === 'CUSTOM' ? 'Otro país' : p.defaultCurrency}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-foreground block">
                  Nombre de la plataforma en ese país
                </label>
                <Input
                  value={instanceName}
                  onChange={(e) => setInstanceName(e.target.value)}
                  placeholder={`PaTí ${preset.name}`}
                  className="rounded-xl text-sm"
                />
                <p className="text-[11px] text-muted-foreground">
                  Nombre recomendado en Firebase y Render:{' '}
                  <strong className="font-mono text-foreground">{suggestedServiceName}</strong>
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/30 text-xs space-y-1.5">
                <strong className="text-foreground block">
                  Arranque automático listo para {preset.name}:
                </strong>
                <div className="text-muted-foreground leading-relaxed">
                  El archivo para Render incluirá <strong className="font-mono text-foreground">VITE_COUNTRY_CODE={countryCode}</strong>,
                  así la app abrirá directamente en <strong>{preset.name}</strong> ({preset.defaultCurrency}, prefijo{' '}
                  <strong>{preset.phoneDisplayPrefix}</strong>, mapa y regiones locales) sin mostrar nada de Cuba.
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-sky-500/5 border border-sky-500/30 text-xs text-muted-foreground space-y-1">
                <strong className="text-foreground block">¿Se duplica el código?</strong>
                <p>
                  <strong>No.</strong> Todos los países usan tu <strong>mismo repositorio de GitHub (rama main)</strong>. Lo único propio de {preset.name} es su proyecto nuevo de Firebase y su servicio en Render.
                </p>
              </div>
            </div>
          )}

          {/* STEP 2: FIREBASE EXPLICIT BILINGUAL WALKTHROUGH */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-muted/40 border border-border">
                <div className="text-xs space-y-0.5">
                  <div className="font-black text-foreground">1. Abre Firebase Console y crea un proyecto nuevo</div>
                  <div className="text-[11px] text-muted-foreground">
                    Nombre sugerido: <strong className="font-mono text-foreground">{suggestedServiceName}</strong> · Google Analytics es opcional (puedes apagarlo para ir más rápido).
                  </div>
                </div>
                <a
                  href="https://console.firebase.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0"
                >
                  <Button type="button" size="sm" variant="outline" className="rounded-xl text-xs font-bold gap-1.5 w-full sm:w-auto">
                    <ExternalLink className="w-3.5 h-3.5" />
                    Abrir Firebase
                  </Button>
                </a>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3.5 rounded-2xl bg-background border border-border space-y-2">
                  <div className="font-black text-foreground">2. Activa el inicio de sesión con Google</div>
                  <p className="text-muted-foreground leading-relaxed">
                    Menú izquierdo <strong>Build / Compilación</strong> → <strong>Authentication</strong> → botón{' '}
                    <strong>Get started / Comenzar</strong> → pestaña <strong>Sign-in method / Método de inicio de sesión</strong> → clic en{' '}
                    <strong>Google</strong> → enciende <strong>Enable / Habilitar</strong> → elige tu{' '}
                    <strong>Project support email / Correo de asistencia</strong> (tu correo Gmail) → pulsa{' '}
                    <strong>Save / Guardar</strong>.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-background border border-border space-y-2">
                  <div className="font-black text-foreground">3. Crea la base de datos Firestore</div>
                  <p className="text-muted-foreground leading-relaxed">
                    Menú izquierdo <strong>Build / Compilación</strong> → <strong>Firestore Database</strong> →{' '}
                    <strong>Create database / Crear base de datos</strong> → si pregunta edición elige <strong>Standard edition</strong> →{' '}
                    deja el ID como <strong className="font-mono text-foreground">(default)</strong> (NO lo cambies) → ubicación{' '}
                    <strong className="font-mono text-foreground">us-east1</strong> o <strong>nam5</strong> →{' '}
                    <strong>Start in production mode / Modo de producción</strong> → <strong>Create / Crear</strong>.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-background border border-border space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="font-black text-foreground">4. Pega las reglas de seguridad de Firestore</div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={loadingRules}
                      onClick={handleCopyFirestoreRules}
                      className="rounded-xl text-xs font-bold gap-1.5 shrink-0"
                    >
                      {copiedKey === 'rules' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      {loadingRules ? 'Copiando...' : 'Copiar reglas'}
                    </Button>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Dentro de <strong>Firestore Database</strong> → pestaña superior <strong>Rules / Reglas</strong> →{' '}
                    <strong>selecciona todo y borra</strong> el texto que viene → pega las reglas copiadas → pulsa{' '}
                    <strong>Publish / Publicar</strong>.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-background border border-border space-y-2">
                  <div className="font-black text-foreground">5. Saca el recuadro firebaseConfig de la app Web</div>
                  <p className="text-muted-foreground leading-relaxed">
                    Arriba a la izquierda, pulsa el engranaje <strong>⚙️</strong> junto a{' '}
                    <strong>Project Overview / Descripción general</strong> → <strong>Project settings / Configuración del proyecto</strong> →
                    baja hasta <strong>Your apps / Tus apps</strong> → pulsa el ícono web <strong className="font-mono text-foreground">&lt;/&gt;</strong> →
                    escribe <strong className="font-mono text-foreground">{suggestedServiceName}</strong> →{' '}
                    <strong className="text-foreground">NO marques</strong> la casilla <em>Firebase Hosting</em> →{' '}
                    <strong>Register app / Registrar app</strong> → copia <strong>todo</strong> el recuadro{' '}
                    <strong className="font-mono text-foreground">const firebaseConfig = {'{ ... }'};</strong>.
                  </p>
                  <p className="text-[11px] text-muted-foreground italic">
                    Si ya creaste esa app Web antes, lo verás ahí mismo en Your apps → SDK setup and configuration → opción Config.
                  </p>
                </div>
              </div>

              {/* Quick checklist */}
              <div className="p-3.5 rounded-2xl bg-muted/30 border border-border space-y-2">
                <div className="text-[11px] font-black text-foreground uppercase tracking-wide">
                  Marca lo que ya completaste (para no perderte)
                </div>
                <div className="space-y-1.5">
                  {FIREBASE_CHECKLIST_ITEMS.map((item) => (
                    <label
                      key={item.id}
                      className="flex items-start gap-2 text-[11px] text-muted-foreground cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(checkedItems[item.id])}
                        onChange={() => toggleCheck(item.id)}
                        className="mt-0.5 accent-emerald-600 rounded"
                      />
                      <span className={checkedItems[item.id] ? 'text-emerald-700 dark:text-emerald-300 line-through' : ''}>
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-foreground block">
                  Pega aquí el recuadro que te dio Firebase (el asistente lo ordena solo)
                </label>
                <Textarea
                  rows={6}
                  value={firebaseSnippet}
                  onChange={(e) => setFirebaseSnippet(e.target.value)}
                  placeholder={`const firebaseConfig = {\n  apiKey: "...",\n  authDomain: "...",\n  projectId: "...",\n  storageBucket: "...",\n  messagingSenderId: "...",\n  appId: "..."\n};`}
                  className="rounded-2xl font-mono text-[11px]"
                />
                <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  Solo se lee en la memoria de tu navegador para preparar el bloque de Render. No se guarda en la base de datos.
                </p>
              </div>

              {firebaseSnippet.trim() && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
                    parsedResult.ok && !parsedResult.isOriginalCubaDb
                      ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-800 dark:text-emerald-200'
                      : 'bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  {parsedResult.ok && !parsedResult.isOriginalCubaDb ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  )}
                  <div className="space-y-1">
                    {parsedResult.ok && !parsedResult.isOriginalCubaDb ? (
                      <>
                        <strong className="block">¡Perfecto! Datos detectados automáticamente:</strong>
                        <div className="font-mono text-[11px]">
                          Proyecto: <strong>{parsedResult.config?.projectId}</strong> · Base:{' '}
                          <strong>{parsedResult.config?.firestoreDatabaseId}</strong>
                        </div>
                        <div className="text-[11px] opacity-90">
                          Que la base diga <strong>(default)</strong> es totalmente normal y correcto para un proyecto nuevo.
                        </div>
                      </>
                    ) : (
                      <span>{parsedResult.error}</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: RENDER EXPLICIT FIELDS + ENV BUNDLE */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-muted/40 border border-border">
                <div className="text-xs space-y-0.5">
                  <div className="font-black text-foreground">1. Crea un Web Service nuevo en Render</div>
                  <div className="text-[11px] text-muted-foreground">
                    En Render pulsa <strong>New + → Web Service</strong> y elige tu <strong>mismo repositorio de GitHub</strong> que usa PaTí Cuba.
                  </div>
                </div>
                <a
                  href="https://dashboard.render.com/web/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0"
                >
                  <Button type="button" size="sm" variant="outline" className="rounded-xl text-xs font-bold gap-1.5 w-full sm:w-auto">
                    <ExternalLink className="w-3.5 h-3.5" />
                    Abrir Render
                  </Button>
                </a>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-black text-foreground">
                  2. Llena estos campos exactos en Render (1 clic para copiar)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {renderCopyRow('Name (Nombre)', suggestedServiceName, 'r_name')}
                  {renderCopyRow('Branch (Rama)', 'main', 'r_branch')}
                  {renderCopyRow('Build Command', 'npm install && npm run build', 'r_build')}
                  {renderCopyRow('Start Command', 'npm start', 'r_start')}
                </div>
                <p className="text-[11px] text-muted-foreground px-1">
                  <strong>Language / Runtime:</strong> Node · <strong>Region:</strong> Ohio (US East) o Oregon (US West) ·{' '}
                  <strong>Instance Type:</strong> <em>Free</em> (pruebas) o <em>Starter</em> (sin pausas).
                </p>
              </div>

              {/* Optional Gemini key (browser memory only) */}
              <div className="p-3.5 rounded-2xl bg-muted/30 border border-border space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-black text-foreground flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                    Llave de IA GEMINI_API_KEY (opcional)
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowGeminiKey((v) => !v)}
                    className="text-[11px] font-bold text-muted-foreground hover:text-foreground flex items-center gap-1 cursor-pointer"
                  >
                    {showGeminiKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showGeminiKey ? 'Ocultar' : 'Ver'}
                  </button>
                </div>
                <Input
                  type={showGeminiKey ? 'text' : 'password'}
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  placeholder="Déjalo vacío si solo quieres levantar la página primero"
                  className="rounded-xl text-xs font-mono"
                />
                <p className="text-[11px] text-muted-foreground">
                  No es obligatoria para que la app funcione. Si quieres las funciones de IA ahora, copia la misma{' '}
                  <strong className="font-mono">GEMINI_API_KEY</strong> desde tu servicio de Cuba en Render → Environment. No se guarda en la base de datos.
                </p>
              </div>

              {/* Single-paste env bundle */}
              <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/30 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-black text-foreground">
                      3. Pega este bloque completo en Environment Variables
                    </h4>
                    <p className="text-[11px] text-muted-foreground">
                      Incluye <strong>VITE_COUNTRY_CODE={countryCode}</strong>, tus claves de Firebase y la llave del Panel Maestro.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        handleCopyText(
                          envBundle,
                          'env',
                          'Bloque copiado. En Render pulsa Add from .env y pégalo.'
                        )
                      }
                      className="rounded-xl text-xs font-black gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      {copiedKey === 'env' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      Copiar todo
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleDownloadEnvFile}
                      className="rounded-xl text-xs font-bold gap-1"
                      title="Descargar archivo .env"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <pre className="p-3 rounded-xl bg-slate-950 text-emerald-300 text-[10px] font-mono overflow-x-auto max-h-48 leading-relaxed">
                  {envBundle}
                </pre>

                <div className="text-[11px] text-muted-foreground bg-background/80 border border-border rounded-xl p-3 space-y-1">
                  <strong className="text-foreground block">¿No ves el botón &quot;Add from .env&quot;?</strong>
                  <p>
                    • <strong>Mientras creas el servicio:</strong> baja hasta <strong>Environment Variables</strong> (a veces está dentro de <strong>Advanced</strong>), pulsa <strong>Add from .env</strong>, pega el bloque y luego pulsa <strong>Deploy Web Service / Create Web Service</strong>.
                  </p>
                  <p>
                    • <strong>Si ya creaste el servicio:</strong> entra al servicio → menú izquierdo <strong>Environment</strong> → <strong>Add from .env</strong> → pega y guarda. Luego arriba a la derecha pulsa <strong>Manual Deploy → Clear build cache &amp; deploy</strong> (obligatorio cuando cambias variables <span className="font-mono">VITE_*</span>).
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[11px]">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    Para enlazar {preset.name} con tu Panel Maestro, usa esta misma <strong>MASTER_HUB_TOKEN</strong> en el servicio de Cuba.
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => handleCopyText(masterToken, 'token', 'Llave MASTER_HUB_TOKEN copiada.')}
                      className="h-7 px-2 text-[11px] font-bold gap-1"
                    >
                      {copiedKey === 'token' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      Copiar llave
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={handleRegenerateToken}
                      className="h-7 px-2 text-[11px] font-bold"
                    >
                      Nueva
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: AUTHORIZED DOMAINS + SMOKE CHECK + SAVE */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-muted/35 border border-border space-y-2.5">
                <div className="text-xs font-black text-foreground flex items-center gap-1.5">
                  <Rocket className="w-4 h-4 text-sky-500" />
                  1. Pega aquí el enlace que te dio Render al terminar
                </div>
                <Input
                  value={renderUrl}
                  onChange={(e) => setRenderUrl(e.target.value)}
                  placeholder={`https://${fallbackDomain}`}
                  className="rounded-xl text-xs font-mono"
                />
                <p className="text-[11px] text-muted-foreground">
                  Aparece arriba a la izquierda dentro de tu servicio en Render (empieza con <strong className="font-mono">https://</strong> y termina en <strong className="font-mono">.onrender.com</strong>).
                </p>
              </div>

              {/* Critical Authorized Domain fix */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 space-y-3 text-xs">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <strong className="text-foreground block">
                      2. Paso clave para que funcione el botón &quot;Iniciar sesión con Google&quot;
                    </strong>
                    <p className="text-muted-foreground leading-relaxed">
                      Sin este paso Firebase bloqueará el acceso con el error <strong className="font-mono text-foreground">auth/unauthorized-domain</strong>.
                      Ve a tu proyecto nuevo en Firebase (<strong>{parsedResult.config?.projectId || suggestedServiceName}</strong>):
                    </p>
                    <p className="text-foreground font-medium leading-relaxed">
                      <strong>Build / Compilación</strong> → <strong>Authentication</strong> → pestaña{' '}
                      <strong>Settings / Configuración</strong> → <strong>Authorized domains / Dominios autorizados</strong> →{' '}
                      <strong>Add domain / Agregar dominio</strong>
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Pega <strong>solo el dominio limpio</strong> (sin <span className="font-mono">https://</span> y sin barra al final) y pulsa <strong>Add / Agregar</strong>:
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-background border border-amber-500/35">
                  <div className="flex items-center gap-2 min-w-0">
                    <Globe className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="font-mono text-xs font-black text-foreground break-all">
                      {bareDomain || fallbackDomain}
                    </span>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() =>
                      handleCopyText(
                        bareDomain || fallbackDomain,
                        'domain',
                        'Dominio limpio copiado (sin https://). Pégalo en Firebase → Authorized domains.'
                      )
                    }
                    className="rounded-xl text-xs font-black gap-1.5 shrink-0"
                  >
                    {copiedKey === 'domain' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    Copiar dominio
                  </Button>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/30 text-xs space-y-1.5">
                <strong className="text-foreground block">3. Comprobación rápida antes de guardar</strong>
                <ul className="list-disc list-inside text-muted-foreground space-y-1 leading-relaxed">
                  <li>
                    Abre tu enlace de Render: debe cargar directamente en <strong>{preset.name}</strong> ({preset.defaultCurrency}), sin textos de Cuba.
                  </li>
                  <li>
                    Inicia sesión con tu correo de administrador (<strong>Google</strong>).
                  </li>
                  <li>
                    Pulsa <strong>Guardar en Panel Maestro</strong> para tener {preset.name} listado junto a Cuba. (Si aún estás esperando que termine Render, puedes dejar el enlace vacío y editarlo después.)
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="sticky bottom-0 bg-card/95 backdrop-blur border-t border-border px-5 py-3.5 flex items-center justify-between gap-2">
          {step === 1 ? (
            <Button type="button" variant="ghost" size="sm" onClick={onClose} className="rounded-xl text-xs font-bold">
              Cancelar
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setStep((s) => (s === 4 ? 3 : s === 3 ? 2 : 1))}
              className="rounded-xl text-xs font-bold gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Atrás
            </Button>
          )}

          {step < 4 ? (
            <Button
              type="button"
              size="sm"
              disabled={step === 2 && !canProceedStep2}
              onClick={() => setStep((s) => (s === 1 ? 2 : s === 2 ? 3 : 4))}
              className="rounded-xl text-xs font-black gap-1.5"
            >
              Siguiente
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              disabled={saving}
              onClick={handleRegisterInstance}
              className="rounded-xl text-xs font-black gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {saving ? 'Guardando...' : 'Guardar en Panel Maestro'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
