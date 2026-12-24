import fs from 'node:fs';
import path from 'node:path';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const OUTPUT_PDF_PATH = path.join(process.cwd(), 'public', 'manual-despliegue-multi-pais.pdf');
const OUTPUT_HTML_PATH = path.join(process.cwd(), 'public', 'manual-despliegue-multi-pais.html');

function generateMultiCountryManualPdf() {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 15;
  const contentWidth = pageWidth - marginX * 2;
  let y = 18;

  const COLORS = {
    navy: [15, 23, 42] as [number, number, number],
    primary: [15, 76, 129] as [number, number, number],
    primarySoft: [238, 245, 252] as [number, number, number],
    amber: [180, 83, 9] as [number, number, number],
    amberSoft: [255, 251, 235] as [number, number, number],
    emerald: [4, 120, 87] as [number, number, number],
    emeraldSoft: [236, 253, 245] as [number, number, number],
    rose: [190, 18, 60] as [number, number, number],
    roseSoft: [255, 241, 242] as [number, number, number],
    slate: [71, 85, 105] as [number, number, number],
    ink: [17, 24, 39] as [number, number, number],
    border: [203, 213, 225] as [number, number, number],
  };

  const ensureSpace = (heightNeeded: number) => {
    if (y + heightNeeded > pageHeight - 17) {
      doc.addPage();
      y = 18;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(15);
    y += 3.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(...COLORS.navy);
    doc.text(title, marginX, y);
    y += 2.2;
    doc.setDrawColor(...COLORS.primary);
    doc.setLineWidth(0.7);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 5.5;
  };

  const addSubTitle = (title: string) => {
    ensureSpace(9);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.primary);
    doc.text(title, marginX, y);
    y += 4.5;
  };

  const addParagraph = (text: string, fontSize = 9.1, indent = 0) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(...COLORS.ink);
    const lines = doc.splitTextToSize(text, contentWidth - indent) as string[];
    const needed = lines.length * (fontSize * 0.42) + 2;
    ensureSpace(needed);
    doc.text(lines, marginX + indent, y);
    y += lines.length * (fontSize * 0.42) + 2.2;
  };

  const addBulletList = (items: Array<{ bold?: string; text: string }>, ordered = false) => {
    items.forEach((item, idx) => {
      const prefix = ordered ? `${idx + 1}. ` : '• ';
      const fullText = item.bold ? `${prefix}${item.bold}: ${item.text}` : `${prefix}${item.text}`;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.9);
      const lines = doc.splitTextToSize(fullText, contentWidth - 4) as string[];
      const needed = lines.length * 3.9 + 1.2;
      ensureSpace(needed);
      doc.setTextColor(...COLORS.ink);
      doc.text(lines, marginX + 3, y);
      y += lines.length * 3.9 + 1.2;
    });
    y += 1.4;
  };

  const addCodeBlock = (text: string) => {
    doc.setFont('courier', 'normal');
    doc.setFontSize(7.8);
    const lines = doc.splitTextToSize(text, contentWidth - 8) as string[];
    const boxHeight = lines.length * 3.5 + 6;
    ensureSpace(boxHeight + 2);
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(...COLORS.border);
    doc.roundedRect(marginX, y, contentWidth, boxHeight, 1.8, 1.8, 'FD');
    doc.setTextColor(30, 41, 59);
    doc.text(lines, marginX + 4, y + 4.5);
    y += boxHeight + 3;
    doc.setFont('helvetica', 'normal');
  };

  const addCallout = (
    title: string,
    body: string,
    tone: 'primary' | 'emerald' | 'amber' | 'rose' = 'primary'
  ) => {
    const map = {
      primary: { bg: COLORS.primarySoft, bar: COLORS.primary },
      emerald: { bg: COLORS.emeraldSoft, bar: COLORS.emerald },
      amber: { bg: COLORS.amberSoft, bar: COLORS.amber },
      rose: { bg: COLORS.roseSoft, bar: COLORS.rose },
    };
    const { bg, bar } = map[tone];
    doc.setFontSize(8.6);
    const bodyLines = doc.splitTextToSize(body, contentWidth - 10) as string[];
    const boxHeight = 8 + bodyLines.length * 3.8 + 3;
    ensureSpace(boxHeight + 2.5);
    doc.setFillColor(...bg);
    doc.roundedRect(marginX, y, contentWidth, boxHeight, 1.8, 1.8, 'F');
    doc.setFillColor(...bar);
    doc.rect(marginX, y, 2.2, boxHeight, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...bar);
    doc.text(title, marginX + 5, y + 5.2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.ink);
    doc.text(bodyLines, marginX + 5, y + 9.4);
    y += boxHeight + 3.5;
  };

  const addChecklistGroup = (title: string, items: string[]) => {
    ensureSpace(10);
    addSubTitle(title);
    items.forEach((item) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.7);
      const lines = doc.splitTextToSize(item, contentWidth - 9) as string[];
      const rowH = Math.max(4.5, lines.length * 3.8 + 1.1);
      ensureSpace(rowH + 0.8);
      doc.setDrawColor(...COLORS.slate);
      doc.setLineWidth(0.35);
      doc.rect(marginX + 2, y - 3.1, 3.2, 3.2);
      doc.setTextColor(...COLORS.ink);
      doc.text(lines, marginX + 7.5, y);
      y += rowH;
    });
    y += 1.5;
  };

  // ==================== COVER / HEADER ====================
  doc.setFillColor(...COLORS.navy);
  doc.rect(0, 0, pageWidth, 46, 'F');
  doc.setFillColor(245, 158, 11);
  doc.rect(0, 46, pageWidth, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('PaTí Plaza Digital', marginX, 17);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'normal');
  doc.text('Manual de Instalación y Despliegue Multi-País', marginX, 26);
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text('GitHub + Render + Firebase · Accionistas · Multi-Moneda (USD/EUR) · Cuenta USD Admin', marginX, 34);
  doc.setFontSize(8.5);
  doc.text('Versión 1.1  |  Guía Operativa Reutilizable por País', marginX, 41);

  y = 57;

  addParagraph(
    'Este manual guía paso a paso, sin errores ni mezcla de datos, la creación, almacenamiento en GitHub, separación de Firebase, despliegue en Render y configuración comercial (incluyendo Accionistas, moneda base + tasas USD/EUR y cuenta USD directa del administrador) de una instancia independiente de PaTí para cualquier país, manteniendo intacta la plataforma original de PaTí Cuba.'
  );

  // ==================== 1. REGLA DE ORO ====================
  addSectionTitle('1. Regla de Oro de Seguridad (Evitar Mezclar Datos con Cuba)');

  addCallout(
    'Aislamiento Obligatorio 1 a 1',
    '1 País = 1 Clon (Remix en AI Studio) + 1 Proyecto/Base Firebase nuevo + 1 Repositorio GitHub privado + 1 Servicio Web en Render. Nunca reutilices las credenciales ni la base de datos de PaTí Cuba para otro país.',
    'rose'
  );

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    head: [['País', 'Proyecto Firebase', 'Repositorio GitHub', 'Servicio Render']],
    body: [
      ['Cuba (Original — NO TOCAR)', 'woven-stacker-3cf5x', 'pati-cuba', 'pati-plaza-cuba'],
      ['República Dominicana', 'pati-rd-prod (nuevo)', 'pati-rd', 'pati-plaza-rd'],
      ['Uruguay', 'pati-uy-prod (nuevo)', 'pati-uy', 'pati-plaza-uy'],
      ['México', 'pati-mx-prod (nuevo)', 'pati-mx', 'pati-plaza-mx'],
    ],
    styles: { fontSize: 8.3, cellPadding: 2.3 },
    headStyles: { fillColor: COLORS.navy, textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });
  y = (doc as any).lastAutoTable.finalY + 4;

  addParagraph(
    'Base original de PaTí Cuba (NO sobrescribir ni reutilizar): projectId = woven-stacker-3cf5x | firestoreDatabaseId = ai-studio-patonline-5a9d96a3-e8da-44b7-b522-384c2bcd43e0',
    8.2
  );

  // ==================== 2. MODO SIMULACIÓN LOCAL ====================
  addSectionTitle('2. Paso 0: Probar un País Antes de Clonar (Modo Prueba Local)');
  addParagraph(
    'Antes de crear un clon, repositorio o servicio nuevo, revisa cómo se ven los textos, moneda base, equivalentes USD/EUR, bandera, regiones, mapa y métodos de pago sin afectar la base real de Cuba agregando ?previewCountry=CODIGO al final de tu URL:'
  );
  addBulletList([
    { bold: 'República Dominicana', text: 'https://TU-URL/?previewCountry=DO' },
    { bold: 'Uruguay', text: 'https://TU-URL/?previewCountry=UY' },
    { bold: 'México', text: 'https://TU-URL/?previewCountry=MX' },
    { bold: 'Colombia / España / Panamá / Argentina', text: '?previewCountry=CO  |  ES  |  PA  |  AR' },
    { bold: 'Personalizado', text: 'https://TU-URL/?previewCountry=CUSTOM' },
    { bold: 'Salir y volver a Cuba real', text: 'https://TU-URL/?previewCountry=off (o botón Salir en la barra inferior)' },
  ]);
  addParagraph(
    'Este modo se guarda únicamente en tu navegador (localStorage: pati_country_preview_override), muestra la barra "Modo Prueba: [País] · Sin afectar Cuba" y nunca escribe en Firestore.',
    8.4
  );

  // ==================== 3. TABLA DE PAÍSES ====================
  addSectionTitle('3. Tabla de Países y Perfiles Preconfigurados');
  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    head: [['Cód.', 'País', 'Moneda', 'Símb.', 'Prefijo', 'División Regional', 'Pagos Locales por Defecto']],
    body: [
      ['CU', 'Cuba (default)', 'CUP', '$', '+53 (8)', 'Provincia / Municipio', 'Transfermóvil, EnZona, Zelle, Efectivo (MLC visible)'],
      ['DO', 'Rep. Dominicana', 'DOP', 'RD$', '+1 (10)', 'Provincia / Municipio / Sector', 'Popular, BHD, Banreservas, Tarjeta/Zelle, Efectivo'],
      ['UY', 'Uruguay', 'UYU', '$U', '+598 (8)', 'Departamento / Ciudad / Barrio', 'BROU, Itaú, Santander, Mercado Pago / Prex, Efectivo'],
      ['MX', 'México', 'MXN', 'MX$', '+52 (10)', 'Estado / Municipio / Alcaldía', 'SPEI, Mercado Pago / CoDi, Efectivo'],
      ['CO', 'Colombia', 'COP', 'COL$', '+57 (10)', 'Departamento / Ciudad / Municipio', 'Nequi, Daviplata, Bancolombia, PSE/Wompi, Efectivo'],
      ['ES', 'España', 'EUR', '€', '+34 (9)', 'Provincia / Ciudad / Distrito', 'Bizum, SEPA, Tarjeta, Efectivo'],
      ['PA', 'Panamá', 'USD', '$', '+507 (8)', 'Provincia / Distrito / Corregimiento', 'Yappy, ACH, Tarjeta, Efectivo'],
      ['AR', 'Argentina', 'ARS', 'AR$', '+54 (10)', 'Provincia / Ciudad / Barrio', 'Alias/CBU, Mercado Pago, Efectivo'],
      ['CUSTOM', 'Personalizado', 'USD*', '$', '+1*', 'Región / Estado / Ciudad', 'Transferencia, Pago Digital, Efectivo'],
    ],
    styles: { fontSize: 7.4, cellPadding: 1.9 },
    headStyles: { fillColor: COLORS.primary, textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { cellWidth: 13 },
      1: { cellWidth: 25 },
      2: { cellWidth: 14 },
      3: { cellWidth: 11 },
      4: { cellWidth: 16 },
      5: { cellWidth: 42 },
    },
  });
  y = (doc as any).lastAutoTable.finalY + 3.5;
  addParagraph(
    'En todo país distinto de CU, Transfermóvil, EnZona y la moneda MLC se ocultan automáticamente por defecto. *Campos editables en CUSTOM.',
    8.2
  );

  // ==================== 4. CLON Y FIREBASE ====================
  addSectionTitle('4. Paso 1 y 2: Crear el Clon (Remix) y Separar Firebase');
  addBulletList(
    [
      { bold: 'Clonar en AI Studio', text: 'Abre PaTí online, pulsa Remix y renombra de inmediato el clon (ej. PaTí RD). No crees tiendas todavía.' },
      { bold: 'Separar Firebase (Opción A recomendada)', text: 'Dentro del clon, pide configurar un proyecto/base Firebase nuevos y acepta la creación en pantalla. AI Studio actualizará firebase-applet-config.json automáticamente.' },
      { bold: 'Separar Firebase (Opción B manual)', text: 'En console.firebase.google.com crea el proyecto nuevo, activa Firestore Database (región cercana: us-east1 o southamerica-east1), activa Authentication > Google y copia las claves públicas en firebase-applet-config.json.' },
      { bold: 'Desplegar firestore.rules', text: 'Publica el archivo firestore.rules en el NUEVO proyecto (Firestore > Reglas o deploy automático). Sin esto verás "Missing or insufficient permissions".' },
      { bold: 'Verificar semáforo', text: 'En Panel > Configuración Multi-País: si la tarjeta está ámbar ("Base original de PaTí Cuba detectada"), DETENTE. Solo continúa cuando esté en verde.' },
    ],
    true
  );

  addCodeBlock(`{
  "projectId": "<TU_PROJECT_ID>",
  "appId": "<TU_APP_ID>",
  "apiKey": "<TU_API_KEY_PUBLICA_FIREBASE>",
  "authDomain": "<TU_PROJECT_ID>.firebaseapp.com",
  "firestoreDatabaseId": "(default)",
  "storageBucket": "<TU_PROJECT_ID>.firebasestorage.app",
  "messagingSenderId": "<TU_MESSAGING_SENDER_ID>",
  "measurementId": "",
  "oAuthClientId": "<TU_OAUTH_CLIENT_ID_SI_APLICA>",
  "recaptchaSiteKey": ""
}`);

  // ==================== 5. MARCA, LOGOS Y ARCHIVOS CLAVE ====================
  addSectionTitle('5. Paso 3: Ajustar Marca, Logos, Bandera y Archivos Clave');
  addBulletList([
    { bold: 'render.yaml', text: 'Cambia name: pati-plaza-cuba por un nombre único del país (ej. pati-plaza-rd).' },
    { bold: 'metadata.json', text: 'Actualiza "name" y "description" con el nombre local del clon.' },
    { bold: 'index.html', text: 'Actualiza <title>, <meta name="description">, og:title y og:description.' },
    { bold: 'Logo de la plataforma (con bandera)', text: '/assets/aistudio/1797951043091_6f677889.png (desplazado abajo para mostrar la bandera SVG del país arriba).' },
    { bold: 'Logo del carrito de tiendas', text: '/assets/aistudio/1797950412923_a3d9010f.jpg (centrado verticalmente, sin bandera).' },
    { bold: 'Control de bandera', text: 'En Configuración Multi-País puedes activar/desactivar showFlagOnLogo o definir una flagUrl personalizada.' },
  ]);

  // ==================== 6. GITHUB ====================
  addSectionTitle('6. Paso 4: Almacenamiento y Versionado en GitHub');
  addBulletList(
    [
      { bold: 'Crear repositorio privado', text: 'En github.com crea un repositorio Private nuevo (ej. pati-rd) sin README ni .gitignore.' },
      { bold: 'Conectar desde AI Studio', text: 'En el clon usa el botón de GitHub, autoriza tu cuenta, selecciona el repositorio nuevo y realiza el primer push.' },
      { bold: 'Actualizaciones futuras', text: 'Cada cambio probado y subido a la rama main activará el redeploy automático en Render.' },
    ],
    true
  );
  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    head: [['SÍ se sube a GitHub', 'NO se sube a GitHub (ignorado por .gitignore)']],
    body: [
      ['src/, components/, lib/, public/', 'node_modules/, dist/, build/'],
      ['server.ts, serverDb.ts, serverAuth.ts, serverSeo.ts, serverAiCommerce.ts', '.env, .env.local, .env.production.local'],
      ['package.json, package-lock.json, tsconfig.json, vite.config.ts', '*.log, *.corrupted.bak'],
      ['render.yaml, firestore.rules, firebase-blueprint.json', 'Claves privadas (GEMINI_API_KEY, tokens Twilio, service accounts)'],
      ['firebase-applet-config.json (config pública del cliente Firebase)', 'Archivos del editor (.vscode/, .idea/, .DS_Store)'],
    ],
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: COLORS.emerald, textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });
  y = (doc as any).lastAutoTable.finalY + 4;

  // ==================== 7. RENDER ====================
  addSectionTitle('7. Paso 5: Despliegue en Render y Variables de Entorno');
  addBulletList(
    [
      { bold: 'Opción A — Blueprint (recomendada)', text: 'En dashboard.render.com haz clic en New + > Blueprint, conecta tu repo de GitHub y Render leerá render.yaml automáticamente.' },
      { bold: 'Opción B — Web Service manual', text: 'Runtime: Node | Branch: main | Build: npm install && npm run build | Start: npm start | Health Check: /api/health.' },
      { bold: 'Puerto automático', text: 'No definas PORT manualmente; Render asigna process.env.PORT y server.ts escucha en 0.0.0.0:${PORT}.' },
    ],
    true
  );

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    head: [['Variable', 'Obligatoria', 'Valor / Ejemplo', 'Propósito']],
    body: [
      ['NODE_ENV', 'Sí', 'production', 'Ejecuta el servidor compilado en modo producción'],
      ['GEMINI_API_KEY', 'Sí (si usas IA)', 'Clave de Google AI Studio', 'Rutas de IA del servidor (/api/*)'],
      ['PLATFORM_ADMIN_EMAILS', 'Recomendada', 'admin1@mail.com,admin2@mail.com', 'Super administradores de la plataforma'],
      ['TWILIO_ACCOUNT_SID', 'Opcional', 'AC...', 'Alertas SMS/WhatsApp automáticas'],
      ['TWILIO_AUTH_TOKEN', 'Opcional', 'Token privado', 'Autenticación de Twilio'],
      ['TWILIO_FROM_NUMBER', 'Opcional', '+1...', 'Número remitente SMS'],
      ['TWILIO_WHATSAPP_FROM', 'Opcional', 'whatsapp:+1...', 'Número remitente WhatsApp'],
    ],
    styles: { fontSize: 7.9, cellPadding: 2 },
    headStyles: { fillColor: COLORS.navy, textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });
  y = (doc as any).lastAutoTable.finalY + 3.5;

  addCallout(
    'Nota sobre Render Free',
    'El plan gratuito suspende el servicio tras 15 min sin tráfico (~30-60 s en despertar) y usa disco efímero (uploads/ y data/ se borran al reiniciar). Para operación comercial continua usa plan Starter y mantén todos los registros en Firestore.',
    'amber'
  );

  // ==================== 8. POST-DESPLIEGUE ====================
  addSectionTitle('8. Paso 6: Configuración Obligatoria Post-Despliegue');
  addBulletList(
    [
      { bold: 'Probar salud del servidor', text: 'Abre https://TU-SERVICIO.onrender.com/api/health y verifica respuesta JSON con estado HTTP 200.' },
      { bold: 'Autorizar dominio en Firebase (OBLIGATORIO)', text: 'En Firebase Console (del nuevo país) > Authentication > Settings > Authorized domains > Add domain: agrega tu-servicio.onrender.com (sin https://) y tu dominio propio si aplica.' },
      { bold: 'Dominio propio (opcional)', text: 'En Render > Settings > Custom Domains agrega tu dominio, configura el registro DNS (CNAME/A) y espera el certificado SSL HTTPS automático.' },
    ],
    true
  );

  // ==================== 9. PANEL PATÍ, ACCIONISTAS Y MULTI-MONEDA ====================
  addSectionTitle('9. Paso 7: Configuración Final Dentro del Panel PaTí');
  addBulletList(
    [
      { bold: 'Configuración Multi-País', text: 'Verifica el semáforo verde, selecciona el país, confirma ocultar rieles de Cuba (Transfermóvil/EnZona/MLC) fuera de CU y ajusta la bandera del logo.' },
      { bold: 'Marca Pública y Contactos', text: 'Actualiza nombre de plaza, aviso legal, WhatsApp, correo, dirección y redes para no derivar clientes al teléfono de Cuba (+53 5466-1605).' },
      { bold: 'Moneda Base + Tasas USD y EUR', text: 'Revisa la moneda base del país (CUP, DOP, UYU, MXN, etc.) y configura el cambio actual de 1 USD y 1 EUR. Todos los precios, planes, cierres y mensajes de WhatsApp usarán automáticamente esa moneda base.' },
      { bold: 'Cuenta USD Directa del Administrador', text: 'Configura la cuenta USD donde las tiendas que venden en USD o Zelle liquidan comisiones directamente (en Cuba se etiqueta "Tarjeta CLÁSICA (USD)"). Restringe su visibilidad solo a los países que la reconocen.' },
      { bold: 'Accionistas y Cuenta Recaudadora', text: 'En Panel > Accionistas, registra al socio local que aporta la cuenta bancaria para cobrar suscripciones y comisiones, define el reparto porcentual, actívalo como cuenta oficial y registra cada liquidación externa enviada al administrador con su comprobante/documento de respaldo.' },
      { bold: 'Portal de Solo Lectura del Accionista', text: 'Cuando el accionista inicia sesión con su correo autorizado, accede únicamente a las estadísticas agregadas y estado de ingresos/pagos de su país, sin permiso para modificar tiendas ni ajustes.' },
    ],
    true
  );

  // ==================== 10. PRUEBAS Y TROUBLESHOOTING ====================
  addSectionTitle('10. Paso 8: Pruebas de Aceptación y Problemas Frecuentes');
  addBulletList([
    { bold: 'Login Google', text: 'Inicia y cierra sesión sin errores de dominio autorizado.' },
    { bold: 'Logos y bandera', text: 'Cabecera muestra bandera correcta del país; carrito de tiendas muestra logo centrado sin bandera.' },
    { bold: 'Moneda y WhatsApp', text: 'Crea 1 tienda y 1 producto de prueba; confirma moneda local, equivalentes USD/EUR y prefijo telefónico en WhatsApp.' },
    { bold: 'Aislamiento real', text: 'Abre PaTí Cuba y verifica que la tienda de prueba NO apareció allí.' },
  ]);

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    head: [['Síntoma / Error', 'Causa más común', 'Solución']],
    body: [
      ['auth/unauthorized-domain', 'Falta dominio de Render en Firebase', 'Añade tu-servicio.onrender.com en Authentication > Settings > Authorized domains'],
      ['Missing or insufficient permissions', 'Falta publicar firestore.rules', 'Despliega firestore.rules en el nuevo proyecto de Firebase'],
      ['Sigue mostrando Cuba', 'Modo prueba previo o caché local', 'Abre /?previewCountry=off o limpia localStorage / prueba en incógnito'],
      ['Error en funciones IA', 'Falta GEMINI_API_KEY en Render', 'Agrégala en Render > Environment y ejecuta Manual Deploy'],
      ['Build falla en Render', 'Error de TypeScript o dependencias', 'Ejecuta npm run lint y npm run build antes de hacer push'],
      ['Archivos uploads/ desaparecen', 'Disco efímero de Render Free', 'Guarda activos permanentes en almacenamiento externo o Firestore'],
      ['Datos aparecen en Cuba', 'firebase-applet-config.json de Cuba', 'Detente, corrige projectId/firestoreDatabaseId y borra el registro en Cuba'],
    ],
    styles: { fontSize: 7.7, cellPadding: 1.9 },
    headStyles: { fillColor: COLORS.slate, textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });
  y = (doc as any).lastAutoTable.finalY + 4;

  // ==================== 11. CHECKLIST FINAL ====================
  addSectionTitle('11. Checklist Completo de Lanzamiento por País');

  addChecklistGroup('Preparación y Aislamiento', [
    'País probado previamente con ?previewCountry=CODIGO.',
    'Clon independiente creado con Remix en AI Studio y renombrado.',
    'Proyecto Firebase nuevo creado (NO es woven-stacker-3cf5x) y firestoreDatabaseId actualizado.',
    'Firestore Database creado, firestore.rules desplegadas y login Google habilitado.',
    'Semáforo del panel en verde ("Base de datos independiente de PaTí Cuba").',
  ]);
  addChecklistGroup('Identidad y GitHub', [
    'render.yaml actualizado con name único (pati-plaza-<pais>).',
    'metadata.json e index.html actualizados (título, descripción y OpenGraph).',
    'Repositorio privado creado en GitHub (pati-<pais>) y código subido sin archivos .env ni secretos.',
  ]);
  addChecklistGroup('Render y Post-Despliegue', [
    'Servicio creado en Render con NODE_ENV=production, GEMINI_API_KEY y PLATFORM_ADMIN_EMAILS.',
    '/api/health responde HTTP 200.',
    'Dominio *.onrender.com (y dominio propio si aplica) agregados en Firebase Authorized domains.',
  ]);
  addChecklistGroup('Comercial, Multi-Moneda y Accionistas', [
    'País, moneda base, tasas USD/EUR y prefijo telefónico guardados.',
    'Rieles de Cuba (Transfermóvil, EnZona, MLC) ocultos si no es Cuba.',
    'Cuenta USD del administrador configurada (si aplica) y restringida a países autorizados.',
    'Accionista local registrado (si aplica) con cuenta recaudadora, reparto % y acceso de solo lectura verificado.',
    'Marca, dirección, textos legales, WhatsApp oficial y precios SaaS actualizados.',
    '1 tienda, 1 producto y 1 pedido WhatsApp de prueba completados; PaTí Cuba verificado intacto.',
  ]);

  // Footer with page numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.3);
    doc.line(marginX, pageHeight - 11.5, pageWidth - marginX, pageHeight - 11.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.slate);
    doc.text('PaTí Plaza Digital — Manual de Despliegue Multi-País (v1.1)', marginX, pageHeight - 7);
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - marginX, pageHeight - 7, { align: 'right' });
  }

  const arrayBuffer = doc.output('arraybuffer');
  fs.writeFileSync(OUTPUT_PDF_PATH, Buffer.from(arrayBuffer));
  console.log(`PDF generado correctamente: ${OUTPUT_PDF_PATH} (${fs.statSync(OUTPUT_PDF_PATH).size} bytes)`);
}

function generateMultiCountryManualHtml() {
  const mdPath = path.join(process.cwd(), 'MANUAL_DESPLIEGUE_MULTI_PAIS_GITHUB_RENDER.md');
  const rawMd = fs.readFileSync(mdPath, 'utf8');

  const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const inlineFormat = (s: string) =>
    escapeHtml(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  const lines = rawMd.split('\n');
  let htmlBody = '';
  let inList = false;
  let inOl = false;
  let inCode = false;
  let inTable = false;
  let tableHeaderDone = false;

  const closeBlocks = () => {
    if (inList) { htmlBody += '</ul>\n'; inList = false; }
    if (inOl) { htmlBody += '</ol>\n'; inOl = false; }
    if (inTable) { htmlBody += '</tbody></table></div>\n'; inTable = false; tableHeaderDone = false; }
  };

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      if (!inCode) {
        closeBlocks();
        inCode = true;
        htmlBody += '<pre><code>';
      } else {
        inCode = false;
        htmlBody += '</code></pre>\n';
      }
      continue;
    }
    if (inCode) {
      htmlBody += escapeHtml(line) + '\n';
      continue;
    }

    const t = line.trim();
    if (!t) {
      closeBlocks();
      continue;
    }
    if (t === '---') {
      closeBlocks();
      htmlBody += '<hr />\n';
      continue;
    }
    if (t.startsWith('|') && t.endsWith('|')) {
      const cells = t.slice(1, -1).split('|').map((c) => c.trim());
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
      if (!inTable) {
        closeBlocks();
        inTable = true;
        tableHeaderDone = false;
        htmlBody += '<div class="table-wrap"><table><thead><tr>' + cells.map((c) => `<th>${inlineFormat(c)}</th>`).join('') + '</tr></thead><tbody>\n';
        tableHeaderDone = true;
      } else if (tableHeaderDone) {
        htmlBody += '<tr>' + cells.map((c) => `<td>${inlineFormat(c)}</td>`).join('') + '</tr>\n';
      }
      continue;
    }
    if (t.startsWith('# ')) {
      closeBlocks();
      htmlBody += `<h1>${inlineFormat(t.slice(2))}</h1>\n`;
      continue;
    }
    if (t.startsWith('## ')) {
      closeBlocks();
      const title = t.slice(3);
      const id = title.toLowerCase().replace(/[^a-z0-9áéíóúñ\s-]/gi, '').trim().replace(/\s+/g, '-');
      htmlBody += `<h2 id="${id}">${inlineFormat(title)}</h2>\n`;
      continue;
    }
    if (t.startsWith('### ')) {
      closeBlocks();
      htmlBody += `<h3>${inlineFormat(t.slice(4))}</h3>\n`;
      continue;
    }
    if (t.startsWith('> ')) {
      closeBlocks();
      htmlBody += `<blockquote>${inlineFormat(t.slice(2))}</blockquote>\n`;
      continue;
    }
    if (t.startsWith('- [ ] ')) {
      if (inOl) { htmlBody += '</ol>\n'; inOl = false; }
      if (!inList) { htmlBody += '<ul class="checklist">\n'; inList = true; }
      htmlBody += `<li><input type="checkbox" /> <span>${inlineFormat(t.slice(6))}</span></li>\n`;
      continue;
    }
    if (t.startsWith('- ')) {
      if (inOl) { htmlBody += '</ol>\n'; inOl = false; }
      if (!inList) { htmlBody += '<ul>\n'; inList = true; }
      htmlBody += `<li>${inlineFormat(t.slice(2))}</li>\n`;
      continue;
    }
    const olMatch = t.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      if (inList) { htmlBody += '</ul>\n'; inList = false; }
      if (!inOl) { htmlBody += '<ol>\n'; inOl = true; }
      htmlBody += `<li>${inlineFormat(olMatch[1])}</li>\n`;
      continue;
    }
    closeBlocks();
    htmlBody += `<p>${inlineFormat(t)}</p>\n`;
  }
  closeBlocks();

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Manual de Instalación y Despliegue Multi-País — PaTí</title>
  <style>
    :root { --navy:#0f172a; --blue:#0f4c81; --amber:#b45309; --bg:#f8fafc; --ink:#111827; --muted:#475569; --border:#cbd5e1; }
    * { box-sizing:border-box; }
    body { margin:0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color:var(--ink); background:var(--bg); line-height:1.55; }
    .toolbar { position:sticky; top:0; z-index:20; background:var(--navy); color:#fff; padding:12px 20px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; box-shadow:0 2px 10px rgba(0,0,0,.15); }
    .toolbar .brand { font-weight:800; font-size:14px; letter-spacing:.2px; }
    .toolbar .actions { display:flex; flex-wrap:wrap; gap:8px; }
    .btn { display:inline-flex; align-items:center; gap:6px; padding:8px 14px; border-radius:10px; font-size:13px; font-weight:700; text-decoration:none; border:1px solid transparent; cursor:pointer; }
    .btn-primary { background:#f59e0b; color:#0f172a; }
    .btn-outline { background:transparent; color:#fff; border-color:rgba(255,255,255,.35); }
    .container { max-width:920px; margin:24px auto 60px; background:#fff; padding:34px 38px; border-radius:18px; border:1px solid #e2e8f0; box-shadow:0 10px 30px rgba(15,23,42,.05); }
    h1 { color:var(--navy); font-size:28px; margin:0 0 6px; line-height:1.2; }
    h2 { color:var(--blue); font-size:20px; margin:28px 0 10px; padding-bottom:6px; border-bottom:2px solid #e2e8f0; }
    h3 { color:var(--navy); font-size:16px; margin:18px 0 6px; }
    p { margin:8px 0; font-size:14.5px; }
    blockquote { margin:14px 0; padding:12px 16px; background:#fffbeb; border-left:4px solid #f59e0b; border-radius:8px; font-size:14px; }
    pre { background:#0f172a; color:#f8fafc; padding:14px 16px; border-radius:10px; overflow-x:auto; font-size:12.5px; line-height:1.45; }
    code { background:#f1f5f9; color:#0f172a; padding:2px 5px; border-radius:5px; font-size:12.8px; font-family:ui-monospace, SFMono-Regular, Menlo, monospace; }
    pre code { background:transparent; color:inherit; padding:0; }
    .table-wrap { overflow-x:auto; margin:14px 0; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th, td { border:1px solid #e2e8f0; padding:8px 10px; text-align:left; vertical-align:top; }
    th { background:var(--navy); color:#fff; font-weight:700; }
    tr:nth-child(even) td { background:#f8fafc; }
    ul, ol { padding-left:22px; margin:8px 0; }
    li { margin:4px 0; font-size:14px; }
    ul.checklist { list-style:none; padding-left:4px; }
    ul.checklist li { display:flex; align-items:flex-start; gap:8px; }
    ul.checklist input { margin-top:4px; width:15px; height:15px; accent-color:#059669; }
    hr { border:none; border-top:1px solid #e2e8f0; margin:22px 0; }
    a { color:var(--blue); }
    @media print {
      .toolbar { display:none !important; }
      body { background:#fff; }
      .container { max-width:none; margin:0; padding:0; border:none; box-shadow:none; }
    }
    @media (max-width:640px) {
      .container { margin:12px; padding:20px 16px; border-radius:12px; }
      h1 { font-size:22px; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="brand">PaTí Plaza Digital · Manual Multi-País (v1.1)</div>
    <div class="actions">
      <a class="btn btn-primary" href="/manual-despliegue-multi-pais.pdf" download="Manual-Despliegue-Multi-Pais-PaTi-v1.1.pdf">Descargar PDF</a>
      <button class="btn btn-outline" onclick="window.print()">Imprimir / Guardar PDF</button>
    </div>
  </div>
  <main class="container">
    ${htmlBody}
  </main>
</body>
</html>`;

  fs.writeFileSync(OUTPUT_HTML_PATH, html, 'utf8');
  console.log(`HTML generado correctamente: ${OUTPUT_HTML_PATH} (${fs.statSync(OUTPUT_HTML_PATH).size} bytes)`);
}

generateMultiCountryManualPdf();
generateMultiCountryManualHtml();
