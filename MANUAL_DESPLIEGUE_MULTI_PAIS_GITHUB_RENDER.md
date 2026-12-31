# Guía de Despliegue Multi-País — GitHub + Render + Firebase
## Arquitectura Unificada PaTí Plaza Digital (v1.4.0)

**Versión:** 1.4.0  
**Actualizado:** 31 de diciembre de 2026  
**Destinatario:** Exclusivo del propietario de PaTí Plaza Digital  
**Objetivo:** Desplegar nuevos países (República Dominicana, Uruguay, Estados Unidos, Guyana, México, Colombia, España, Panamá u **Otros**) de forma **simple, segura y sin clonar código**, usando **1 solo repositorio maestro en GitHub (rama `main`)**, **1 servicio Web en Render por país** y **1 proyecto Firebase nuevo por país**, manteniendo intacta la plataforma real de **PaTí Cuba**.

---

## 1. Arquitectura Oficial (Sin Clonar ni Hacer Remix)

> **1 Repositorio Maestro en GitHub (`main`) → 1 Servicio en Render + 1 Proyecto Firebase nuevo por cada país**

- Cada mejora publicada en la rama `main` de GitHub **actualiza automáticamente todos los países** en Render.
- Cada país tiene su **propia base de datos Firebase** y sus **propias variables `.env` en Render** (incluyendo `VITE_COUNTRY_CODE`), por lo que **nunca se mezclan tiendas, usuarios, pedidos ni balances**.
- **PaTí Cuba (`plaza-pati.onrender.com`) permanece intacto** con su configuración y base de datos original (`woven-stacker-3cf5x`).

Ejemplo real de organización con **siglas oficiales por país**:

| País | Repositorio GitHub | Rama | Proyecto Firebase | `VITE_COUNTRY_CODE` | Servicio en Render |
|---|---|---|---|---|---|
| Cuba *(original — no tocar)* | Repositorio maestro PaTí | `main` | `woven-stacker-3cf5x` | `CU` | `plaza-pati` |
| República Dominicana | Mismo repositorio maestro | `main` | `pati-plaza-do-f1a05` *(base `(default)`)* | `DO` | `pati-plaza-rd` |
| Uruguay | Mismo repositorio maestro | `main` | `pati-plaza-uy` | `UY` | `pati-plaza-uy` |
| Estados Unidos | Mismo repositorio maestro | `main` | `pati-plaza-us` | `US` | `pati-plaza-us` |
| Guyana | Mismo repositorio maestro | `main` | `pati-plaza-gy` | `GY` | `pati-plaza-gy` |
| México / Colombia / España / Panamá / Otros | Mismo repositorio maestro | `main` | `pati-plaza-[sigla]` | `MX` / `CO` / `ES` / `PA` / `CUSTOM` | `pati-plaza-[sigla]` |

---

## 2. ¿De dónde sale la información del archivo `.env`?

No tienes que escribir el `.env` a mano. Lo genera automáticamente el **Asistente Nuevo País**:

1. Entra a **Panel → Panel Maestro (`/Dashboard/master`)**.
2. Pulsa **`Abrir Asistente`** en la tarjeta del país (o el botón verde **`Asistente Nuevo País`**).
3. En el **Paso 2 — Firebase**, pega el recuadro `firebaseConfig` que copiaste de tu proyecto Firebase nuevo (`Project settings → Your apps → Web </>`).
4. En el **Paso 3 — Render**, el asistente arma automáticamente el archivo `.env` completo con `VITE_COUNTRY_CODE`, todas las claves `VITE_FIREBASE_*`, `MASTER_HUB_TOKEN` y `GEMINI_API_KEY` opcional.
5. Pulsa **`Copiar todo`** (o descarga el `.env`) y en Render abre **Environment → Add from .env**, pega todo y guarda.

*(Recuerda: el bloque `firebaseConfig` y la `GEMINI_API_KEY` opcional se procesan solo en la memoria de tu navegador; nunca se guardan en Firestore.)*

---

## 3. Pasos Completos del Asistente (Bilingüe)

### Paso 1 — País
- Selecciona el país (**RD, Uruguay, EE.UU., Guyana, México, Colombia, España, Panamá u Otros**) y el nombre comercial de la Plaza.
- El asistente sugiere la sigla oficial del servicio en Render (ej. `pati-plaza-rd`, `pati-plaza-uy`, `pati-plaza-us`, `pati-plaza-gy`).

### Paso 2 — Firebase (Base aislada + Reglas)
1. Abre **Firebase Console** (`console.firebase.google.com`) → **Create a project / Crear un proyecto**. **Nunca** uses el proyecto de Cuba (`woven-stacker-3cf5x`).
2. **Authentication / Autenticación:** en **Build → Authentication → Sign-in method → Google**, activa **Enable / Habilitar**, elige tu correo Gmail y guarda.
3. **Firestore Database:** **Build → Firestore Database → Create database**, deja **Standard edition**, nombre **`(default)`**, ubicación recomendada **`us-east1`** o **`nam5`**, y **Start in production mode**.
4. **App Web (`firebaseConfig`):** en **Project settings → Your apps → `</>`**, registra la app web **sin** Firebase Hosting y copia todo el bloque `const firebaseConfig = { ... };`.
5. Pégalo en el asistente y confirma que no sea la base de Cuba.
6. Pulsa **`Copiar reglas`**. En Firebase ve a **Firestore Database → Rules / Reglas**, borra todo, pega nuestras reglas y pulsa **Publish / Publicar**.

### Paso 3 — Render
1. En **Render** (`dashboard.render.com`), pulsa **New + → Web Service** y selecciona **el mismo repositorio maestro** (rama **`main`**).
2. Usa estos valores:
   - **Name / Nombre:** la sigla oficial del país (ej. `pati-plaza-uy`).
   - **Language / Runtime:** `Node`
   - **Branch / Rama:** `main`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Ve a **Environment → Add from .env**, pega el bloque generado en el Paso 3 del asistente y guarda.
4. Pulsa **Create Web Service / Deploy Web Service** y espera a **`Live`**.
5. Si en el futuro cambias cualquier variable `VITE_*`, ejecuta **`Manual Deploy → Clear build cache & deploy`**.

### Paso 4 — Activar acceso y completar datos locales
1. Copia el dominio limpio de Render **sin** `https://` ni `/` final (ej. `pati-plaza-uy.onrender.com`).
2. En **Firebase Console** del nuevo país ve a **Authentication → Settings → Authorized domains → Add domain** y pégalo.
3. Registra la URL en el **Paso 4** del asistente y guarda en tu **Panel Maestro**.
4. Ya dentro de la app publicada del país nuevo:
   - Envía la **Plantilla para Socio** desde **Accionistas**.
   - Da de alta al socio en **Accionistas → Nuevo Accionista** marcando **`Accionista activo`** (esto activa su correo Google).
   - Completa ciudad/dirección local, cuentas bancarias e instrucciones en **Configuración**.
   - Pulsa **`Cargar texto sugerido ([País])`** en **Página 'Nosotros'** para rellenar *La Responsabilidad Social y Comercial*.
   - Define si el **Plan Diáspora** se habilita o se mantiene apagado en ese país.
   - Verifica que la tienda de ejemplo muestre nombres, moneda y direcciones locales del país.
   - Pulsa **Actualizar en vivo** en la tasa de cambio (`USD / EUR`).

---

## 4. Sincronizar el Panel Maestro (`MASTER_HUB_TOKEN`)

1. En **Render → servicio de Cuba (`plaza-pati`) → `Environment`**, copia el valor de **`MASTER_HUB_TOKEN`** (si no existe, créalo).
2. Pega exactamente ese mismo valor en **`MASTER_HUB_TOKEN`** del nuevo país.
3. Guarda cambios y pulsa **Actualizar Todo** en el **Panel Maestro**.

---

## 5. Solución Rápida de Problemas

| Qué viste | Qué hacer |
|---|---|
| Error `auth/unauthorized-domain` al entrar con Google | Agrega el dominio limpio (sin `https://`) en Firebase → Authentication → Settings → **Authorized domains**. |
| La página del país nuevo abrió en **Cuba (`CUP`)** | Revisa **`VITE_COUNTRY_CODE`** en Render y ejecuta **Manual Deploy → Clear build cache & deploy**. |
| Error `permission-denied` o no guarda datos | En Firebase → Firestore → **Rules / Reglas**, borra todo, pega nuestras reglas y pulsa **Publish / Publicar**. |
| No encuentro `Add from .env` en Render | Al crear servicio abre **Advanced / Environment Variables**. Si ya existe, menú izquierdo **Environment → Add from .env**. |
| El Panel Maestro muestra error `403/404` | Verifica que ambos servicios en Render compartan el mismo **`MASTER_HUB_TOKEN`** y estén actualizados desde `main`. |
| Un cambio aún no se ve en Render | Sincroniza primero la rama **`main`** con GitHub. |

---

## 6. Mantenimiento de Documentación

1. Actualiza versiones y fechas en `src/data/platformDocsMeta.ts`.
2. Edita el Markdown correspondiente (`MANUAL_CLIENTES.md`, `MANUAL_VENDEDORES.md`, `MANUAL_ACCIONISTA_SOCIO.md`, `MANUAL_ADMINISTRACION_PLAZA.md`, `MANUAL_DESPLIEGUE_MULTI_PAIS_GITHUB_RENDER.md`).
3. Ejecuta **`npm run docs:build`** para regenerar automáticamente todos los PDF y HTML en `public/`.
