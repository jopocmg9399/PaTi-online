import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { HelpCircle, MessageCircle, BookOpen, ExternalLink, FileDown, Globe, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PLATFORM_DOCS_META } from '../../data/platformDocsMeta';
import { getCachedActiveCountryProfile, isCubaProfile } from '../../config/countryProfiles';

export default function PlatformSupport() {
  const { isPlatformOwner } = useAuth();
  const opsDoc = PLATFORM_DOCS_META.operations;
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
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-foreground">Centro de Ayuda y Soporte Técnico</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manuales actualizados por rol, ayuda guiada interactiva y canales directos de atención.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-emerald-600" />
              Soporte por WhatsApp
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground leading-relaxed">
              Atención para configuración de tiendas, métodos de pago y soporte a vendedores y clientes.
            </p>
            <a href={`https://wa.me/${dynamicWhatsappDigits}`} target="_blank" rel="noreferrer" className="block">
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl gap-2 font-bold text-xs">
                <span>Escribir a Soporte ({dynamicWhatsapp})</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </a>
            <div className="pt-2 border-t border-border/60 flex flex-col gap-1.5 text-xs">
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
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              {opsDoc.shortTitle} (v{opsDoc.version})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground leading-relaxed">
              {opsDoc.summary}
            </p>
            <div className="text-[11px] font-semibold text-muted-foreground">
              Actualizado: {opsDoc.updatedAt}
            </div>
            <div className="space-y-2">
              <a
                href={opsDoc.pdfPublicPath}
                download={opsDoc.pdfDownloadName}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button className="w-full rounded-xl gap-2 font-bold text-xs">
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Descargar Manual Vendedores / Clientes (.pdf)</span>
                </Button>
              </a>
              <a href={opsDoc.htmlPublicPath} target="_blank" rel="noopener noreferrer" className="block">
                <Button variant="outline" className="w-full rounded-xl gap-2 font-bold text-xs">
                  <HelpCircle className="w-3.5 h-3.5 text-primary" />
                  <span>Abrir Manual Web / Imprimir</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Button>
              </a>
            </div>
          </CardContent>
        </Card>

        {isPlatformOwner && (
          <Card className="border-amber-500/45 bg-amber-500/5 md:col-span-2">
            <CardHeader>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-600" />
                {adminDoc.title} (v{adminDoc.version})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground leading-relaxed">
                {adminDoc.summary}
              </p>
              <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                Documento exclusivo del propietario · Actualizado: {adminDoc.updatedAt}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <a
                  href={adminDoc.pdfPublicPath}
                  download={adminDoc.pdfDownloadName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white rounded-xl gap-2 font-bold text-xs">
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Descargar Manual de Administración (.pdf)</span>
                  </Button>
                </a>
                <a
                  href={adminDoc.htmlPublicPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button variant="outline" className="w-full rounded-xl gap-2 font-bold text-xs border-amber-500/40">
                    <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                    <span>Abrir Manual Admin / Imprimir</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        )}

        {isPlatformOwner && (
          <Card className="border-sky-500/40 bg-sky-500/5 md:col-span-2">
            <CardHeader>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Globe className="w-5 h-5 text-sky-600" />
                {multiDoc.title} (v{multiDoc.version})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground leading-relaxed">
                {multiDoc.summary}
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <a
                  href={multiDoc.pdfPublicPath}
                  download={multiDoc.pdfDownloadName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button className="w-full bg-sky-600 hover:bg-sky-700 text-white rounded-xl gap-2 font-bold text-xs">
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Descargar Guía Multi-País (.pdf)</span>
                  </Button>
                </a>
                <a
                  href={multiDoc.htmlPublicPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button variant="outline" className="w-full rounded-xl gap-2 font-bold text-xs border-sky-500/40">
                    <BookOpen className="w-3.5 h-3.5 text-sky-600" />
                    <span>Ver Documento / Imprimir</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
