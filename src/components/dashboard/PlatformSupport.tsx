import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  HelpCircle,
  MessageCircle,
  ExternalLink,
  FileDown,
  Globe,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PLATFORM_DOCS_META, PlatformDocMeta } from '../../data/platformDocsMeta';
import { getCachedActiveCountryProfile, isCubaProfile } from '../../config/countryProfiles';

function ManualCard({
  doc,
  icon,
  accentClass,
  buttonClass,
  borderClass,
  tagText,
  fullSpan = false,
}: {
  doc: PlatformDocMeta;
  icon: React.ReactNode;
  accentClass: string;
  buttonClass: string;
  borderClass: string;
  tagText?: string;
  fullSpan?: boolean;
}) {
  return (
    <Card className={`${borderClass} ${fullSpan ? 'md:col-span-2' : ''}`}>
      <CardHeader>
        <CardTitle className="text-base font-bold flex items-center gap-2">
          {icon}
          <span>{doc.shortTitle} (v{doc.version})</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground leading-relaxed">{doc.summary}</p>
        <div className={`text-[11px] font-semibold ${accentClass}`}>
          {tagText ? `${tagText} · ` : ''}Actualizado: {doc.updatedAt}
        </div>
        <div className={`flex flex-col ${fullSpan ? 'sm:flex-row' : ''} gap-2`}>
          <a
            href={doc.pdfPublicPath}
            download={doc.pdfDownloadName}
            target="_blank"
            rel="noopener noreferrer"
            className={fullSpan ? 'flex-1' : 'block'}
          >
            <Button className={`w-full rounded-xl gap-2 font-bold text-xs ${buttonClass}`}>
              <FileDown className="w-3.5 h-3.5" />
              <span>Descargar PDF</span>
            </Button>
          </a>
          <a
            href={doc.htmlPublicPath}
            target="_blank"
            rel="noopener noreferrer"
            className={fullSpan ? 'flex-1' : 'block'}
          >
            <Button variant="outline" className="w-full rounded-xl gap-2 font-bold text-xs">
              <HelpCircle className="w-3.5 h-3.5 text-primary" />
              <span>Abrir Web / Imprimir</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PlatformSupport() {
  const { isPlatformOwner, isShareholder } = useAuth();
  const clientsDoc = PLATFORM_DOCS_META.clients;
  const sellersDoc = PLATFORM_DOCS_META.sellers;
  const shareholderDoc = PLATFORM_DOCS_META.shareholders;
  const adminDoc = PLATFORM_DOCS_META.admin;
  const multiDoc = PLATFORM_DOCS_META.multicountry;

  const activeCountry = getCachedActiveCountryProfile();
  const isCuba = isCubaProfile(activeCountry);
  let dynamicWhatsapp = isCuba ? '+53 5466 1605' : activeCountry.phonePlaceholder;
  try {
    const raw = localStorage.getItem('pati_platform_settings');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.supportWhatsapp || parsed?.platformBillingWhatsapp || parsed?.supportPhone) {
        dynamicWhatsapp = parsed.supportWhatsapp || parsed.platformBillingWhatsapp || parsed.supportPhone;
      }
    }
  } catch {}
  const dynamicWhatsappDigits = dynamicWhatsapp.replace(/\D/g, '');

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-foreground">Centro de Ayuda y Soporte Técnico</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manuales separados por rol (Clientes, Vendedores, Accionista/Socio, Administrador y Multi-País) y canales directos de atención.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-border md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-emerald-600" />
              Soporte por WhatsApp y Canales Oficiales
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2 text-xs text-muted-foreground">
              <p className="leading-relaxed">
                Atención para configuración de tiendas, métodos de pago y soporte a vendedores y clientes.
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <a
                  href="mailto:ventasymercadeo.pati@gmail.com"
                  className="text-foreground font-semibold hover:underline break-all"
                >
                  Correo: ventasymercadeo.pati@gmail.com
                </a>
                <a
                  href="https://www.facebook.com/VentasyMercadeo.PaTi?mibextid=ZbWKwL"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-blue-400 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>Página de Facebook Oficial</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
            </div>
            <a href={`https://wa.me/${dynamicWhatsappDigits}`} target="_blank" rel="noreferrer" className="shrink-0">
              <Button className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl gap-2 font-bold text-xs">
                <span>Escribir a Soporte ({dynamicWhatsapp})</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </a>
          </CardContent>
        </Card>

        <ManualCard
          doc={clientsDoc}
          icon={<ShoppingBag className="w-5 h-5 text-emerald-600" />}
          accentClass="text-emerald-700 dark:text-emerald-300"
          buttonClass="bg-emerald-600 hover:bg-emerald-700 text-white"
          borderClass="border-emerald-500/30 bg-emerald-500/5"
          tagText="Público · Compradores"
        />

        <ManualCard
          doc={sellersDoc}
          icon={<Store className="w-5 h-5 text-blue-600" />}
          accentClass="text-blue-700 dark:text-blue-300"
          buttonClass="bg-blue-600 hover:bg-blue-700 text-white"
          borderClass="border-blue-500/30 bg-blue-500/5"
          tagText="Tiendas · Almacén · Repartidores"
        />

        {(isPlatformOwner || isShareholder) && (
          <ManualCard
            doc={shareholderDoc}
            icon={<Users className="w-5 h-5 text-violet-600" />}
            accentClass="text-violet-700 dark:text-violet-300"
            buttonClass="bg-violet-600 hover:bg-violet-700 text-white"
            borderClass="border-violet-500/35 bg-violet-500/5"
            tagText="Exclusivo · Accionistas y Socios"
            fullSpan
          />
        )}

        {isPlatformOwner && (
          <ManualCard
            doc={adminDoc}
            icon={<ShieldCheck className="w-5 h-5 text-amber-600" />}
            accentClass="text-amber-700 dark:text-amber-300"
            buttonClass="bg-amber-600 hover:bg-amber-700 text-white"
            borderClass="border-amber-500/45 bg-amber-500/5"
            tagText="Documento exclusivo del propietario"
            fullSpan
          />
        )}

        {isPlatformOwner && (
          <ManualCard
            doc={multiDoc}
            icon={<Globe className="w-5 h-5 text-sky-600" />}
            accentClass="text-sky-700 dark:text-sky-300"
            buttonClass="bg-sky-600 hover:bg-sky-700 text-white"
            borderClass="border-sky-500/40 bg-sky-500/5"
            tagText="Documento exclusivo del propietario"
            fullSpan
          />
        )}
      </div>
    </div>
  );
}
