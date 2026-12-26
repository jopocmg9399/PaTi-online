# Manual de Administración Global y Multi-País — PaTí Plaza Digital

**Versión:** 1.2.0  
**Última actualización:** 25 de diciembre de 2026  
**Audiencia:** Exclusivamente el **Propietario / Administrador Global** de la plataforma. *(Este documento no se muestra a vendedores, clientes ni accionistas.)*

---

## 1. Principios de Control y Arquitectura Eficiente

Para operar **Cuba, República Dominicana, Uruguay** y futuros países con el mínimo costo y mantenimiento:

- **1 solo repositorio maestro en GitHub (rama `main`)**: cuando haces una mejora en AI Studio y sincronizas con `main`, todos los países conectados se actualizan automáticamente sin repetir cambios en varios repositorios.
- **1 servicio Web en Render por país**: cada servicio apunta a la misma rama **`main`**, conservando su URL fija y nomenclatura oficial por país (por ejemplo `plaza-pati.onrender.com` para Cuba, `pati-plaza-rd.onrender.com` para República Dominicana, `pati-plaza-uy.onrender.com` para Uruguay).
- **1 proyecto Firebase independiente por país**: garantiza aislamiento total de clientes, tiendas, pedidos, pagos y reglas de seguridad. *(En proyectos nuevos, la base llamada `(default)` es la correcta.)*
- **1 sola app publicada gratis en AI Studio**: mantén esta versión multi-país como tu único taller/publicación en AI Studio y reserva tu otro cupo gratuito para un proyecto distinto. Los clientes reales de cada país entran siempre por Render o dominio propio.
- **Control total del propietario**: el propietario es siempre el único administrador global (`superadmin`). El **Accionista** solo tiene acceso de lectura a estadísticas, balance de reparto, sus redes sociales y pagos documentados.

---

## 2. Módulos Exclusivos del Panel de Administración Global (`/Dashboard`)

### 2.1 Inicio (Resumen Global)
Muestra en tiempo real tiendas, pedidos, ventas en red, comisiones acumuladas, pendientes e ingresos de hoy. **Todas las cifras monetarias muestran simultáneamente la moneda local del país + USD + EUR** según las tasas configuradas. La cabecera superior se adapta automáticamente en escritorio y móvil para evitar solapamientos entre accesos rápidos y **Guía Admin**.

### 2.2 Panel Maestro Multi-País (`/Dashboard/master`)
Centro de mando único para supervisar todos los países desplegados:
- **KPIs consolidados en USD y EUR**: tiendas activas, ingresos mensuales estimados, comisiones y saldo pendiente por liquidar con accionistas.
- **Alertas claras ante errores de lectura:** si alguna lectura de red o de Firestore falla, se muestra un aviso ámbar con el botón **Reintentar** (nunca ceros silenciosos engañosos).
- **Instancia actual en vivo**: detecta automáticamente si la instancia apunta a la base original de **PaTí Cuba** (`woven-stacker-3cf5x`) y te advierte si un país distinto intenta usar la misma base.
- **Plantillas y accesos rápidos (`pati-plaza-rd`, `pati-plaza-uy`):** permiten simular localmente cómo se verá cada país, anotarlo en el panel, abrir Render (`Abrir Render` / `Copiar enlace Render`) o lanzar el **Asistente Nuevo País**.
- **Registro y verificación remota**: guarda el directorio de países en `/master_instances` (acceso exclusivo del propietario) y prueba salud/resumen agregado de cada país con `MASTER_HUB_TOKEN`, sin exponer datos personales de clientes.

### 2.3 Finanzas & Liquidación y Comisiones Tiendas
- **Finanzas & Liquidación:** ingresos brutos, costo de mercancía, comisiones de plataforma, rentabilidad neta y liquidez por canal (efectivo, banca local y divisas). Cada indicador y tarjeta de liquidez muestra **moneda local + USD + EUR**.
- **Comisiones Tiendas:** ajuste de tasa por comercio, seguimiento de montos liquidados y alertas de cobro.

### 2.4 Marketing Kit de la Plaza (`/Dashboard/marketing`)
Centro de promoción y publicidad exclusivo del propietario (accesible desde el menú izquierdo **Marketing Kit**), con **4 pestañas**:
1. **Calendario y Guiones:** programa maestro sincronizado automáticamente con tu fecha de lanzamiento **`T0` (Inicio de la prueba)**, con vistas separadas para **País Accionista** y **Cuba** (evita mezclar teléfonos o precios entre países).
2. **Promotor Diario (1–2/día):** selecciona cada día 1 o 2 productos distintos rotando entre tiendas activas, genera el texto listo para copiar con enlace directo al producto, enlace al catálogo y tus redes al pie, permite descargar la foto y marcar cada publicación como **Publicado hoy**.
3. **Flyers e Imágenes:** reúne las **6 nuevas ilustraciones oficiales** (1:1, 16:9 y 9:16, sin fechas ni precios fijos para reutilizar en cualquier país) y el **Estudio de Flyers** con **12 plantillas PNG editables** (5 para vendedores, 4 para clientes y 3 de lanzamiento) que se rellenan dinámicamente según el país activo.
4. **Generador IA de Textos:** redacta anuncios persuasivos y campañas de ahorro por volumen adaptadas a WhatsApp, Facebook, Instagram y Telegram.
5. **Texto sobre la imagen propuesta (Canvas):** tanto en **Calendario y Guiones**, **Promotor Diario** como en el banco visual puedes abrir el editor integrado (**Poner texto en imagen / Texto en foto**), ajustar diseño, tema y formato (`1:1`, `9:16`, `16:9`) y descargar el PNG listo para publicar.

*(El respaldo imprimible del calendario y los guiones vive en `docs/guion-redes-lanzamiento.md`.)*

### 2.5 Negocios (Gestión y Asistencia a Tiendas)
Revisa tiendas reales y de prueba, activa o suspende estados, controla suscripciones **PaTí+** y entra a gestionar cualquier comercio con un clic (con botón **Volver al Control Global**).

### 2.6 Categorías Maestras, Auditoría y Métricas
- **Categorías:** estandariza la taxonomía de la Plaza para el buscador global y el comparador.
- **Métricas:** gráficas ejecutivas de evolución comercial.
- **Auditoría:** trazabilidad de acciones críticas y respaldos.

---

## 3. Configuración de la Plaza (`/Dashboard/platform-settings`)

### 3.1 Cuentas de Cobro y Cuenta USD del Administrador
- **Instrucciones de pago en moneda local / CUP:** se ubica primero en el bloque de configuración general (Transfermóvil/EnZona en Cuba, o transferencias locales fuera de Cuba).
- **Cuenta USD del Administrador (justo debajo de la cuenta local):**
  - En Cuba se etiqueta por defecto como **Tarjeta CLÁSICA (USD)**.
  - Fuera de Cuba se adapta como **Cuenta USD / Zelle (Administrador)**.
  - Permite definir nombre comercial, banco/emisor, número de tarjeta/cuenta, titular, instrucciones, monedas aplicables (`USD`, `ZELLE`, `EUR`) y en qué países es visible.
  - **Visibilidad para Accionistas:** cuando está activa, aparece también en el **Panel de Accionistas** con botón de copiar para pagos y liquidaciones hacia el propietario.
- **Cuentas SaaS, tarifas editables y Calendario de Lanzamiento:** define las cuentas de suscripción, WhatsApp oficial de facturación, precios mensuales/anuales de los planes **PaTí+**, fecha **`T0` (Inicio de la prueba)**, duración de la oferta Fundador y meses de bono Pro + IA. Todas las fechas del **Marketing Kit** se recalculan automáticamente.

### 3.2 Mis Redes Sociales Oficiales (Configurables)
- Desde **Configuración → Mis Redes Sociales Oficiales** puedes cargar tus canales base (Facebook, WhatsApp y feed RSS de Podcast) y añadir o quitar cualquier otra red (Instagram, TikTok, Telegram, YouTube, X, LinkedIn, Threads, etc.) para que aparezcan al pie de tus campañas del **Marketing Kit**.

### 3.3 Herencia de Datos del Administrador, Tasas Automáticas y Despliegue Seguro
- **Datos globales heredados desde Cuba:** contacto/WhatsApp oficial (`+53 5466-1605`), correo, Telegram, comisiones base y redes sociales oficiales del propietario se reutilizan automáticamente en cada nuevo país (también puedes aplicarlos en 1 clic con **`Cargar datos base del Admin (Cuba)`**).
- **Campos locales vacíos por país:** dirección/ciudad local, cuenta bancaria receptora del socio, instrucciones locales de transferencia y datos fiscales del país quedan intencionalmente vacíos para no mezclar datos cubanos fuera de Cuba.
- **Modo Simulación Local en Navegador:** elige cualquier país en el desplegable para revisar portada, plaza, mapa, monedas, carrito, checkout y logos **sin alterar la base de datos de PaTí Cuba**.
- **Indicador de base de datos:** confirma al instante si estás usando la base original de Cuba o un proyecto Firebase independiente cargado desde **Variables de entorno (Render)** (`VITE_COUNTRY_CODE`).
- **Tasas globales USD y EUR (automáticas en vivo + manual):** pulsa **`Actualizar en vivo`** para consultar el cambio real del país desde servidor (en **Cuba `CUP`** se muestra aviso de que es *referencia bancaria internacional*). Tanto el **Administrador Global** como el **Accionista / Socio activo** pueden actualizar y guardar la tasa de su país.

---

## 4. Accionistas y Liquidación Externa (`/Dashboard/shareholders`)

El módulo de Accionistas separa con precisión las responsabilidades de cada rol para operar en RD, Uruguay y otros países sin perder nunca el control técnico ni administrativo:

1. **Administrador Global (control total):** código, GitHub, Render, Firebase, datos globales heredados de Cuba, Cuenta USD del Administrador, tarifas/fechas de lanzamiento, porcentajes de reparto, alta bancaria de socios, pagos externos y Panel Maestro.
2. **Accionista / Socio (`Socio · Tasa y Redes`):**
   - Consulta en **solo lectura** estadísticas de su país, reparto acordado, pagos externos documentados y la **Cuenta USD del Administrador** para liquidaciones.
   - **Edita sus propias redes sociales locales** desde su ficha/portal sin tocar cuentas bancarias ni porcentajes.
   - **Actualiza la tasa de cambio (`USD / EUR`) de su país** (automática en vivo o manual) mediante ruta verificada en servidor.
3. **Matriz oficial visible en el panel:** el propio módulo muestra una tabla clara con el área, el acceso del Administrador, el acceso del Accionista y los campos que quedan vacíos por país.
4. **Moneda triple permanente y pagos externos con respaldo:** todos los KPIs, desgloses y liquidaciones muestran **moneda local del país + USD + EUR**, junto con la referencia y documento de cada pago externo.

---

## 5. Lanzar un Nuevo País de Forma Sencilla (Asistente de 4 Pasos)

Desde el **Panel Maestro** (`/Dashboard/master`), pulsa el botón verde **`Asistente Nuevo País`** (o **`Preparar para Render`** en la tarjeta de República Dominicana / Uruguay):

1. **Paso 1 — País:** elige el país y el nombre de la plataforma. El asistente sugiere la sigla oficial del servicio en Render (ej. **`pati-plaza-rd`** para `DO`, **`pati-plaza-uy`** para `UY`).
2. **Paso 2 — Firebase:** crea un proyecto nuevo en Firebase Console, activa **Authentication (Google)** y **Firestore Database** (`(default)` es normal), registra una app **Web** y pega el recuadro `firebaseConfig`.
   - El asistente separa y valida todo en memoria en tu navegador y te avisa si pegaste por error la base de **PaTí Cuba**.
   - Pulsa **`Copiar reglas`** y pégalas en Firebase → Firestore → Rules / Reglas → Publicar.
3. **Paso 3 — Render:** usa **`Copiar todo`** (o descarga el `.env`) y crea un Web Service en Render apuntando al mismo repositorio maestro (rama **`main`**).
   - Incluye automáticamente **`VITE_COUNTRY_CODE`** (por ejemplo `DO`) para que la app abra directo en la moneda e idioma local sin mezclar nada de Cuba, más un `MASTER_HUB_TOKEN` listo y `GEMINI_API_KEY` opcional.
   - En Render, usa **Environment → Add from .env** y verifica `Build Command` (`npm install && npm run build`) y `Start Command` (`npm start`). *(Si un servicio anterior usa `bun` en vez de `npm`, funciona mientras instale/compile correctamente, pero se recomienda `npm` como estándar unificado en todos los países.)*
   - Si cambias cualquier variable `VITE_*` después de desplegar, ejecuta **Manual Deploy → Clear build cache & deploy**.
4. **Paso 4 — Activar acceso:** copia el dominio limpio de Render **sin** `https://` (ej. `pati-plaza-rd.onrender.com`), agrégalo en Firebase → **Authentication → Settings → Authorized domains / Dominios autorizados**, y registra la URL en el **Panel Maestro**.
   - Para consolidar cifras en vivo entre países, configura la **misma** llave `MASTER_HUB_TOKEN` en el servicio de Cuba y en el del país nuevo.

### Seguridad Aplicada en el Proceso
- El bloque de Firebase pegado en el asistente y la `GEMINI_API_KEY` opcional se procesan solo en la memoria de tu navegador; no se guardan en Firestore.
- La lectura de reglas (`/api/master/firestore-rules`) y la verificación de otros países (`/api/master/probe`) están restringidas únicamente al propietario.
- El resumen entre países (`/api/master/summary`) solo entrega totales agregados sin datos personales de clientes.

---

## 6. Mantenimiento Vivo de Manuales y Ayuda Guiada

Para que la documentación y la ayuda dentro de la app **nunca se desactualicen**, cada cambio significativo debe seguir esta lista de verificación:

1. **Metadatos y versión:** actualizar `src/data/platformDocsMeta.ts` (única fuente de verdad para títulos, versiones, fechas y resúmenes en la interfaz).
2. **Fuentes Markdown:**
   - Cambios para vendedores o clientes → `MANUAL_DE_OPERACIONES.md`.
   - Cambios de administración global, Marketing Kit, tasas, accionistas o Panel Maestro → `MANUAL_ADMINISTRACION_PLAZA.md`.
   - Cambios de despliegue en GitHub / Render / Firebase → `MANUAL_DESPLIEGUE_MULTI_PAIS_GITHUB_RENDER.md` (y `docs/guia-instalar-pais.md` si aplica).
3. **Ayuda guiada dentro de la app:**
   - Tour de propietario y vendedores → `src/components/dashboard/WelcomeTutorial.tsx`.
   - Tours de comprador (plaza, catálogo, carrito, checkout) → `src/utils/shepherdTour.ts`.
   - Base de conocimiento interna y asistente → `src/data/userManualData.ts`.
4. **Regenerar todos los PDF y HTML en un solo comando:**
   - Ejecutar **`npm run docs:build`** para actualizar automáticamente los PDF y versiones imprimibles de los 3 manuales en `public/`.
5. **Sincronizar con GitHub (`main`):**
   - Recuerda publicar tus cambios en GitHub para que todos los servicios de Render (Cuba, RD y futuros países) reciban los manuales, tutoriales y mejoras actualizados.
