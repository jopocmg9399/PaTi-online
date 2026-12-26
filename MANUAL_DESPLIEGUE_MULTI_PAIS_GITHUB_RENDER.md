# Guía de Despliegue Multi-País — GitHub + Render + Firebase
## Arquitectura Unificada PaTí Plaza Digital (v1.2.0)

**Versión:** 1.2.0  
**Actualizado:** 24 de diciembre de 2026  
**Destinatario:** Exclusivo del propietario de PaTí Plaza Digital  
**Objetivo:** Desplegar nuevos países (República Dominicana, Uruguay, México, Colombia, España, Panamá, Argentina u otro) de forma **simple, segura y sin clonar código**, usando **1 solo repositorio maestro en GitHub (rama `main`)**, **1 servicio Web en Render por país** y **1 proyecto Firebase nuevo por país**, manteniendo intacta la plataforma real de **PaTí Cuba**.

---

## 1. Arquitectura Oficial (Sin Clonar ni Hacer Remix)

No necesitas crear un repositorio nuevo ni clonar la app en AI Studio para cada país:

> **1 Repositorio Maestro en GitHub (`main`) → 1 Servicio en Render + 1 Proyecto Firebase nuevo por cada país**

Por qué este modelo es más fácil y seguro:
- Cada mejora o corrección publicada en la rama `main` de GitHub **actualiza automáticamente todos los países** en Render.
- Cada país tiene su **propia base de datos Firebase** y sus **propias variables de entorno en Render**, por lo que **nunca se mezclan tiendas, usuarios, pedidos ni balances**.
- **PaTí Cuba (`plaza-pati.onrender.com`) permanece intacto** con su configuración y base de datos original (`woven-stacker-3cf5x`).

Ejemplo de organización:

| País | Repositorio GitHub | Rama | Proyecto Firebase | Servicio en Render |
|---|---|---|---|---|
| Cuba *(original — no tocar)* | Repositorio maestro PaTí | `main` | `woven-stacker-3cf5x` | `plaza-pati` |
| República Dominicana | Mismo repositorio maestro | `main` | `pati-rd-prod` *(nuevo)* | `pati-plaza-rd` |
| Uruguay | Mismo repositorio maestro | `main` | `pati-uy-prod` *(nuevo)* | `pati-plaza-uy` |
| México | Mismo repositorio maestro | `main` | `pati-mx-prod` *(nuevo)* | `pati-plaza-mx` |

---

## 2. Cómo Lanzar un País Nuevo con el Asistente Fácil (3 Pasos)

No necesitas programar ni editar archivos de código. Todo se prepara desde el **Panel Maestro** en tu app:

1. Entra a **Panel → Panel Maestro**.
2. Pulsa el botón **Asistente Nuevo País** (o **Preparar para Render** en la tarjeta de República Dominicana o Uruguay).
3. Sigue los **3 pasos guiados** dentro del asistente:

### Paso 1 — Crear la Base de Datos Propia (Firebase Console)
1. Abre Firebase Console y crea un proyecto **nuevo** (por ejemplo `pati-rd-prod`). **Nunca** uses el proyecto original de Cuba (`woven-stacker-3cf5x`).
2. Activa **Firestore Database** en modo producción (elige una región cercana, como `us-east1` para el Caribe o `southamerica-east1` para el Cono Sur).
3. Activa **Authentication → Sign-in method → Google**.
4. En **Configuración del proyecto → Tus apps → Web**, registra una app web y copia el bloque `firebaseConfig`.
5. Pégalo en el **Asistente Nuevo País**: el sistema valida automáticamente los campos y te alerta en rojo si accidentalmente pegaste la base de PaTí Cuba.

### Paso 2 — Pegar las Reglas de Seguridad (`firestore.rules`)
- En el mismo asistente, pulsa **Copiar reglas de seguridad**.
- En tu nuevo proyecto de Firebase, ve a **Firestore Database → Reglas**, pega las reglas y pulsa **Publicar**.
- Sin este paso, los usuarios verán el error `Missing or insufficient permissions`.

### Paso 3 — Crear el Servicio en Render con un Solo Bloque `.env`
1. En **Render**, haz clic en **New + → Web Service** y selecciona **el mismo repositorio maestro** de PaTí (rama `main`).
2. Configura:
   - **Runtime:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. En la pestaña **Environment**, usa **Add from .env** y pega **de una sola vez** el bloque que generó el **Asistente Nuevo País** (incluye moneda, país, credenciales Firebase del nuevo país, `NODE_ENV=production` y un `MASTER_HUB_TOKEN` seguro de 48 caracteres ya generado).
4. Si usas funciones de IA o alertas SMS/WhatsApp, agrega también `GEMINI_API_KEY` o las claves de Twilio.
5. Pulsa **Create Web Service** y espera a que el estado sea **Live**.

---

## 3. Paso Obligatorio Post-Despliegue (Google Sign-In)

Para que el inicio de sesión con Google funcione en el nuevo país:

1. Entra a **Firebase Console** (del **nuevo** proyecto del país).
2. Ve a **Authentication → Settings → Authorized domains**.
3. Pulsa **Add domain** y agrega el dominio de Render **sin** `https://` (ejemplo: `pati-plaza-rd.onrender.com`).
4. Si conectas un dominio propio (ejemplo: `patird.com`), agrégalo también ahí.

---

## 4. Verificación Rápida Antes de Abrir al Público

1. Abre `https://TU-SERVICIO.onrender.com/api/health` y confirma respuesta `200 OK`.
2. Inicia sesión en la nueva app con tu correo de propietario y entra a **Panel → Configuración**.
3. Verifica que el indicador de base de datos aparezca en **verde** (`Base de datos independiente de PaTí Cuba`).
4. Comprueba que la moneda local del país (`DOP`, `UYU`, `MXN`, etc.), el prefijo telefónico y la bandera correspondan al país, y que **Transfermóvil**, **EnZona** y **MLC** estén ocultos fuera de Cuba.
5. Configura las tasas de cambio **USD** y **EUR** respecto a la moneda local, la **Cuenta USD del Administrador** (si aplica) y los **métodos de pago locales**.
6. Si operas con socio local, registra el perfil en **Panel → Accionistas** (solo lectura para el socio).
7. Registra el nuevo país en tu **Panel Maestro** con el mismo `MASTER_HUB_TOKEN` para monitorear ventas, tiendas y balances en un solo lugar.
8. Crea 1 tienda y 1 pedido de prueba y confirma en **PaTí Cuba** que no apareció allí.

---

## 5. Cómo Cambiar de Repositorio en Render (Sin Perder la URL)

Si en algún momento necesitas apuntar tu servicio existente de Cuba (`plaza-pati.onrender.com`) a otro repositorio de GitHub:

1. Entra a **dashboard.render.com** y abre el servicio `plaza-pati`.
2. Ve a **Settings → Build & Deploy → Repository → Edit**.
3. Selecciona el nuevo repositorio y la rama `main`, y guarda cambios.
4. La dirección pública **`plaza-pati.onrender.com`** y sus variables de entorno se mantienen exactamente iguales.

---

## 6. Mantenimiento de Este Manual y la Documentación

Siempre que haya un cambio significativo en el proceso de despliegue, variables de entorno o Panel Maestro:

1. Actualiza la versión y resumen en `src/data/platformDocsMeta.ts`.
2. Edita `MANUAL_DESPLIEGUE_MULTI_PAIS_GITHUB_RENDER.md` (y, si aplica, `MANUAL_DE_OPERACIONES.md` o `MANUAL_ADMINISTRACION_PLAZA.md`).
3. Ejecuta `npm run docs:build` para regenerar automáticamente todos los PDF y versiones HTML imprimibles.
