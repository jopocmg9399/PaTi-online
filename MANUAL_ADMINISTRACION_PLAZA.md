# Manual de Administración Global y Multi-País — PaTí Plaza Digital

**Versión:** 1.3.0  
**Última actualización:** 31 de diciembre de 2026  
**Audiencia:** Exclusivamente el **Propietario / Administrador Global** de la plataforma. *(Este documento no se muestra a vendedores, clientes ni accionistas.)*

---

## 1. Principios de Control y Arquitectura Eficiente

Para operar **Cuba, República Dominicana, Uruguay, Estados Unidos, Guyana** y futuros países con el mínimo costo y mantenimiento:

- **1 solo repositorio maestro en GitHub (rama `main`)**: cuando haces una mejora en AI Studio y sincronizas con `main`, todos los países conectados se actualizan automáticamente sin repetir cambios en varios repositorios.
- **1 servicio Web en Render por país**: cada servicio apunta a la misma rama **`main`**, conservando su URL fija y nomenclatura oficial por país (por ejemplo `plaza-pati.onrender.com` para Cuba, `pati-plaza-rd.onrender.com` para República Dominicana, `pati-plaza-uy.onrender.com` para Uruguay, `pati-plaza-us.onrender.com` para Estados Unidos, `pati-plaza-gy.onrender.com` para Guyana).
- **1 proyecto Firebase independiente por país**: garantiza aislamiento total de clientes, tiendas, pedidos, pagos y reglas de seguridad. *(En proyectos nuevos, la base llamada `(default)` es la correcta.)*
- **1 sola app publicada gratis en AI Studio**: mantén esta versión multi-país como tu único taller/publicación en AI Studio. Los clientes reales de cada país entran siempre por Render o dominio propio.
- **Control total del propietario**: el propietario es siempre el único administrador global (`superadmin`). El **Accionista** tiene acceso de lectura a estadísticas, balance de reparto, sus redes sociales, actualización de tasas y **Marketing Kit temporal**.
- **Landing inicial → Plaza Digital**: tanto el título **Plaza Digital** del encabezado como el botón **Entrar a la Plaza** al final de la portada llevan directamente a `/plaza`.

---

## 2. Separación Oficial de los 5 Manuales por Rol

Desde esta versión, la documentación está dividida por perfil para que cada usuario reciba exactamente lo que necesita sin mezclar datos privados:

1. **Manual para Clientes y Compradores** (`MANUAL_CLIENTES.md`): público en el pie de página de la Plaza y en Ayuda.
2. **Manual para Vendedores, Tiendas y Repartidores** (`MANUAL_VENDEDORES.md`): público en el pie de página de la Plaza y en Ayuda.
3. **Manual del Accionista o Socio Local** (`MANUAL_ACCIONISTA_SOCIO.md`): visible en `Accionistas` y en `Manual y Ayuda` para socios y propietario.
4. **Manual de Administración Global** (`MANUAL_ADMINISTRACION_PLAZA.md`): exclusivo del propietario.
5. **Guía de Despliegue Multi-País** (`MANUAL_DESPLIEGUE_MULTI_PAIS_GITHUB_RENDER.md`): exclusivo del propietario.

*(El archivo histórico `MANUAL_DE_OPERACIONES.md` se mantiene actualizado y compilado como respaldo para no romper enlaces antiguos ya compartidos en producción.)*

---

## 3. Módulos Exclusivos del Panel de Administración Global (`/Dashboard`)

### 3.1 Inicio (Resumen Global)
Muestra en tiempo real tiendas, pedidos, ventas en red, comisiones acumuladas, pendientes e ingresos de hoy. **Todas las cifras monetarias muestran simultáneamente la moneda local del país + USD + EUR** según las tasas configuradas.

### 3.2 Panel Maestro Multi-País (`/Dashboard/master`)
Centro de mando único para supervisar todos los países desplegados:
- **KPIs consolidados en USD y EUR**: tiendas activas, ingresos mensuales estimados, comisiones y saldo pendiente por liquidar con accionistas.
- **Alertas claras ante errores de lectura:** aviso ámbar con el botón **Reintentar** ante cualquier fallo de red o Firestore.
- **Instancia actual en vivo**: detecta si la instancia apunta a la base original de **PaTí Cuba** (`woven-stacker-3cf5x`) y advierte si otro país intenta reutilizarla.
- **Países soportados:** Cuba (`CU`), República Dominicana (`DO`), Uruguay (`UY`), Estados Unidos (`US`), Guyana (`GY`), México (`MX`), Colombia (`CO`), España (`ES`), Panamá (`PA`) y **Otros (`CUSTOM`)**.
- **Registro y verificación remota**: guarda el directorio de países en `/master_instances` (acceso exclusivo del propietario) y prueba salud/resumen agregado con `MASTER_HUB_TOKEN`.

### 3.3 Finanzas & Liquidación y Comisiones Tiendas
- **Finanzas & Liquidación:** ingresos brutos, costo de mercancía, comisiones de plataforma, rentabilidad neta y liquidez por canal en **moneda local + USD + EUR**.
- **Comisiones Tiendas:** ajuste de tasa por comercio, seguimiento de montos liquidados y alertas de cobro.

### 3.4 Marketing Kit de la Plaza (`/Dashboard/marketing`)
Centro de promoción y publicidad con pestañas:
1. **Calendario y Guiones:** programa maestro sincronizado con **`T0` (Inicio de la prueba)**, con vistas separadas por país.
2. **Promotor Diario (1–2/día):** selecciona 1–2 productos rotando entre tiendas activas, genera texto listo con enlace directo y permite descargar la foto.
3. **Flyers e Imágenes:** ilustraciones oficiales + **Estudio de Flyers** con plantillas PNG editables por país.
4. **Generador IA de Textos:** anuncios persuasivos y campañas de ahorro por volumen para WhatsApp, Facebook, Instagram y Telegram.
5. **Texto sobre la imagen propuesta (Canvas):** editor integrado (**Poner texto en imagen / Texto en foto**) en `1:1`, `9:16` y `16:9` para descargar PNG listo para publicar.

### 3.5 Tiendas de Ejemplo Localizadas por País
La tienda de demostración oficial conserva intactos los datos reales de **Cuba** en `CU`, y en cualquier otro país (**RD, Uruguay, EE.UU., Guyana, México, Colombia, España, Panamá y Otros**) sustituye automáticamente nombre comercial, dirección, ciudad, teléfono de muestra, moneda y zonas de entrega por referencias locales reales de ese país.

---

## 4. Configuración de la Plaza (`/Dashboard/platform-settings`)

### 4.1 Plan Diáspora Opcional por País
Dentro de **Planes y Precios SaaS** encontrarás el interruptor **`Habilitar Plan Diáspora en [País]`**:
- En **Cuba (`CU`)** permanece **activo por defecto** (no altera nada de la operación en vivo).
- En **otros países** viene **desactivado por defecto** y puedes encenderlo manualmente solo si en ese país tiene sentido ofrecer suscripción Diáspora en USD/Zelle.
- Cuando está desactivado, se oculta automáticamente de la portada **PaTí Plus**, de las preguntas frecuentes y del selector de planes de las tiendas.

### 4.2 La Responsabilidad Social y Comercial por País (`/nosotros`)
En **Configuración → Página 'Nosotros', Misión y Contactos Oficiales** dispones del botón **`Cargar texto sugerido ([País])`**, que rellena con 1 clic la **Misión** y la **Historia / Responsabilidad Social y Comercial** adaptadas al país activo (solo cuando pulsas el botón, sin sobrescribir jamás los datos en vivo de Cuba).

### 4.3 Cuentas de Cobro, Cuenta USD del Administrador y Herencia desde Cuba
- **Datos globales heredados desde Cuba:** contacto/WhatsApp oficial, correo, Telegram, comisiones base y redes sociales oficiales del propietario se reutilizan automáticamente en cada nuevo país (botón **`Cargar datos base del Admin (Cuba)`**).
- **Campos locales vacíos por país:** dirección/ciudad local, cuenta bancaria receptora del socio, instrucciones locales de transferencia y datos fiscales quedan intencionalmente vacíos para llenarlos en cada país.
- **Cuenta USD del Administrador:** *Tarjeta CLÁSICA (USD)* en Cuba o *Cuenta USD / Zelle* fuera de Cuba, visible en el **Panel de Accionistas** para liquidaciones.
- **Tasas globales USD y EUR:** botón **`Actualizar en vivo`** (servidor) y edición manual permitida para Administrador Global y Accionista activo.

---

## 5. Accionistas y Activación de Correo (`/Dashboard/shareholders`)

### 5.1 ¿Cómo se activa el correo de un Accionista o Socio?
> **Regla exacta:** Llenar la **Plantilla para Socio** **NO** activa automáticamente el correo.

Para darle acceso real al Portal Accionista:
1. Envía la ficha desde **`Accionistas → Plantilla para Socio`** (formato WhatsApp/correo, `.TXT`, `.HTML` o PDF).
2. Cuando el socio te la devuelva completa, abre **`Accionistas → Nuevo Accionista`** (o **Editar**).
3. Escribe su **correo Google exacto**, datos bancarios locales, titular, porcentaje de reparto y redes sociales locales.
4. Verifica que **`Accionista activo`** esté marcado y pulsa **Guardar**.
5. Al guardar, el sistema escribe automáticamente tanto su ficha (`shareholders/{id}`) como su permiso de acceso (`shareholder_access/{correo}` con `active: true`). En ese momento el socio ya puede entrar con **Google** y verá su **Portal Accionista**.

### 5.2 Matriz de Roles
1. **Administrador Global:** control total técnico, financiero, tarifas, planes, socios y Panel Maestro.
2. **Accionista / Socio:** lectura de cifras en triple moneda + cuenta USD del Admin, edición de sus **redes sociales locales**, actualización de **tasa de cambio (`USD / EUR`)** y acceso temporal al **Marketing Kit** (Calendario, Promotor Diario y Flyers).

---

## 6. Lanzar un Nuevo País (Asistente de 4 Pasos)

Desde **Panel Maestro (`/Dashboard/master`) → `Asistente Nuevo País`**:
1. **Paso 1 — País:** elige el país y nombre comercial (ej. `pati-plaza-rd`, `pati-plaza-uy`, `pati-plaza-us`, `pati-plaza-gy`).
2. **Paso 2 — Firebase:** crea el proyecto nuevo, habilita **Authentication (Google)** y **Firestore `(default)`**, pega `firebaseConfig` y publica las reglas (`Copiar reglas`).
3. **Paso 3 — Render:** descarga o copia el `.env` generado por el asistente (**Environment → Add from .env** en Render), verifica `VITE_COUNTRY_CODE`, `MASTER_HUB_TOKEN`, `Build Command` (`npm install && npm run build`) y `Start Command` (`npm start`).
4. **Paso 4 — Activar acceso:** añade el dominio limpio (sin `https://`) en Firebase **Authorized domains** y guarda la URL en el Panel Maestro.

---

## 7. Mantenimiento Vivo de Manuales

1. Actualiza versiones/fechas en `src/data/platformDocsMeta.ts`.
2. Edita el Markdown correspondiente (`MANUAL_CLIENTES.md`, `MANUAL_VENDEDORES.md`, `MANUAL_ACCIONISTA_SOCIO.md`, `MANUAL_ADMINISTRACION_PLAZA.md`, `MANUAL_DESPLIEGUE_MULTI_PAIS_GITHUB_RENDER.md`).
3. Sincroniza `src/data/userManualData.ts` si cambió algún flujo.
4. Ejecuta **`npm run docs:build`** para regenerar todos los PDF y HTML en `public/`.
5. Recuerda sincronizar la rama **`main`** con GitHub para que Render actualice los países en vivo.
