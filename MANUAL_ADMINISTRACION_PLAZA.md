# Manual de Administración Global y Multi-País — PaTí Plaza Digital

**Versión:** 1.0.0  
**Última actualización:** 24 de diciembre de 2026  
**Audiencia:** Exclusivamente el **Propietario / Administrador Global** de la plataforma. *(Este documento no se muestra a vendedores, clientes ni accionistas.)*

---

## 1. Principios de Control y Arquitectura Eficiente

Para operar **Cuba, República Dominicana, Uruguay** y futuros países con el mínimo costo y mantenimiento:

- **1 solo repositorio maestro en GitHub (rama `main`)**: cuando haces una mejora en AI Studio y sincronizas con `main`, todos los países conectados se actualizan automáticamente sin repetir cambios en varios repositorios.
- **1 servicio Web en Render por país**: cada servicio apunta a la misma rama **`main`**, conservando su URL fija (por ejemplo `plaza-pati.onrender.com` para Cuba, `pati-plaza-do.onrender.com` para RD, `pati-plaza-uy.onrender.com` para Uruguay).
- **1 proyecto Firebase independiente por país**: garantiza aislamiento total de clientes, tiendas, pedidos, pagos y reglas de seguridad.
- **1 sola app publicada gratis en AI Studio**: mantén esta versión multi-país como tu único taller/publicación en AI Studio y reserva tu otro cupo gratuito para un proyecto distinto. Los clientes reales de cada país entran siempre por Render o dominio propio.
- **Control total del propietario**: el propietario es siempre el único administrador global (`superadmin`). El **Accionista** solo tiene acceso de lectura a estadísticas, balance de reparto y pagos documentados.

---

## 2. Módulos Exclusivos del Panel de Administración Global (`/Dashboard`)

### 2.1 Inicio (Resumen Global)
Muestra en tiempo real tiendas, pedidos, ventas en red, comisiones acumuladas, pendientes e ingresos de hoy. **Todas las cifras monetarias muestran simultáneamente la moneda local del país + USD + EUR** según las tasas configuradas.

### 2.2 Panel Maestro Multi-País (`/Dashboard/master`)
Centro de mando único para supervisar todos los países desplegados:
- **KPIs consolidados en USD y EUR**: tiendas activas, ingresos mensuales estimados, comisiones y saldo pendiente por liquidar con accionistas.
- **Instancia actual en vivo**: detecta automáticamente si la instancia apunta a la base original de **PaTí Cuba** y te advierte si un país distinto intenta usar la misma base.
- **Plantillas rápidas para RD y Uruguay**: permiten simular localmente cómo se verá cada país, anotarlo en el panel o abrir directamente el **Asistente Nuevo País**.
- **Registro y verificación remota**: guarda el directorio de países en `/master_instances` (acceso exclusivo del propietario) y prueba salud/resumen agregado de cada país sin exponer datos personales de clientes.

### 2.3 Finanzas & Liquidación y Comisiones Tiendas
- **Finanzas & Liquidación:** ingresos brutos, costo de mercancía, comisiones de plataforma, rentabilidad neta y liquidez por canal (efectivo, banca local y divisas). Cada indicador y tarjeta de liquidez muestra **moneda local + USD + EUR**.
- **Comisiones Tiendas:** ajuste de tasa por comercio, seguimiento de montos liquidados y alertas de cobro.

### 2.4 Negocios (Gestión y Asistencia a Tiendas)
Revisa tiendas reales y de prueba, activa o suspende estados, controla suscripciones **PaTí+** y entra a gestionar cualquier comercio con un clic (con botón **Volver al Control Global**).

### 2.5 Categorías Maestras, Auditoría y Métricas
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
- **Cuentas SaaS de la Plaza y tarifas editables:** define las cuentas de suscripción, WhatsApp oficial de facturación y precios mensuales/anuales de los planes **PaTí+** (incluida oferta Fundador y meses de bono Pro + IA).

### 3.2 Configuración Multi-País y Despliegue Seguro
- **Modo Simulación Local en Navegador:** elige cualquier país en el desplegable para revisar portada, plaza, mapa, monedas, carrito, checkout y logos **sin alterar la base de datos de PaTí Cuba**.
- **Indicador de base de datos:** confirma al instante si estás usando la base original de Cuba o un proyecto Firebase independiente cargado desde **Variables de entorno (Render)**.
- **Tasas globales USD y EUR:** se reflejan en Resumen, Finanzas, Panel de Accionistas y Panel Maestro.

---

## 4. Accionistas y Liquidación Externa (`/Dashboard/shareholders`)

El módulo de Accionistas permite operar en países donde un socio aporta la cuenta bancaria local sin perder nunca el control técnico ni administrativo:

1. **Crear perfil del accionista:** nombre, correo Google verificado (para acceso de solo lectura), país, banco, titular, tipo y número de cuenta bancaria.
2. **Activar como cuenta receptora pública:** los comerciantes del país verán esa cuenta al pagar suscripciones o comisiones.
3. **Porcentajes de reparto:** define de forma independiente el reparto sobre **suscripciones** y sobre **comisiones**.
4. **Cuenta USD del administrador visible al accionista:** para facilitar liquidaciones en USD con botón de copiar.
5. **Moneda triple permanente:** todos los KPIs, desgloses (*Suscripciones brutas*, *Comisiones brutas*, *Parte Accionista*, *Parte Administrador*, *Pagos externos ya registrados*) y liquidaciones muestran **moneda local del país + USD + EUR**.
6. **Pagos externos con respaldo:** registra cada transferencia o pago realizado fuera de la plataforma junto con su periodo, monto, moneda, referencia y enlace/documento de respaldo.

---

## 5. Lanzar un Nuevo País de Forma Sencilla (Asistente de 3 Pasos)

Desde el **Panel Maestro** (`/Dashboard/master`), pulsa el botón verde **`Asistente Nuevo País`** (o **`Preparar para Render`** en la tarjeta de República Dominicana / Uruguay):

1. **Paso 1 — País:** elige el país y el nombre de la plataforma. El asistente sugiere el nombre del servicio en Render (ej. `pati-plaza-do`, `pati-plaza-uy`).
2. **Paso 2 — Firebase:** crea un proyecto nuevo en Firebase Console, activa **Authentication (Google)** y **Firestore Database**, registra una app **Web** y pega el recuadro completo que entrega Google.
   - El asistente separa y valida todo automáticamente en tu navegador.
   - Te advierte de inmediato si pegaste por error la base de **PaTí Cuba**.
   - Pulsa **`Copiar reglas`** y pégalas en Firebase → Firestore → Reglas → Publicar.
3. **Paso 3 — Pegar en Render:** pulsa **`Copiar todo para Render`** (o descarga el archivo `.env`). En Render crea un Web Service conectado a tu misma rama **`main`**, entra a **Environment → Add from .env**, pega todo **de una sola vez**, completa tu `GEMINI_API_KEY` y guarda.
   - Para que tu Panel Maestro lea el resumen del país nuevo, usa la misma llave `MASTER_HUB_TOKEN` en el servicio de Cuba y en el del país nuevo.
   - Finalmente registra la nueva URL en el Panel Maestro.

### Seguridad Aplicada en el Proceso
- El bloque de Firebase pegado en el asistente y la llave generada se procesan solo en la memoria de tu navegador; no se guardan en Firestore.
- La lectura de reglas (`/api/master/firestore-rules`) y la verificación de otros países (`/api/master/probe`) están restringidas únicamente al propietario.
- El resumen entre países (`/api/master/summary`) solo entrega totales agregados sin datos personales de clientes.

---

## 6. Mantenimiento Vivo de Manuales y Ayuda Guiada

Para que la documentación y la ayuda dentro de la app **nunca se desactualicen**, cada cambio significativo debe seguir esta lista de verificación:

1. **Metadatos y versión:** actualizar `src/data/platformDocsMeta.ts` (única fuente de verdad para títulos, versiones, fechas y resúmenes en la interfaz).
2. **Fuentes Markdown:**
   - Cambios para vendedores o clientes → `MANUAL_DE_OPERACIONES.md`.
   - Cambios de administración global, monedas, accionistas o Panel Maestro → `MANUAL_ADMINISTRACION_PLAZA.md`.
   - Cambios de despliegue en GitHub / Render / Firebase → `MANUAL_DESPLIEGUE_MULTI_PAIS_GITHUB_RENDER.md`.
3. **Ayuda guiada dentro de la app:**
   - Tour de propietario y vendedores → `src/components/dashboard/WelcomeTutorial.tsx`.
   - Tours de comprador (plaza, catálogo, carrito, checkout) → `src/utils/shepherdTour.ts`.
   - Base de conocimiento interna → `src/data/userManualData.ts`.
4. **Regenerar todos los PDF y HTML en un solo comando:**
   - Ejecutar **`npm run docs:build`** para actualizar automáticamente los PDF y versiones imprimibles de los 3 manuales en `public/`.
