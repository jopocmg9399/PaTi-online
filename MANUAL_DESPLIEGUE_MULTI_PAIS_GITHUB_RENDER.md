# Guía de Despliegue Multi-País — GitHub + Render + Firebase
## Arquitectura Unificada PaTí Plaza Digital (v1.3.0)

**Versión:** 1.3.0  
**Actualizado:** 25 de diciembre de 2026  
**Destinatario:** Exclusivo del propietario de PaTí Plaza Digital  
**Objetivo:** Desplegar nuevos países (República Dominicana, Uruguay, México, Colombia, España, Panamá, Argentina u otro) de forma **simple, segura y sin clonar código**, usando **1 solo repositorio maestro en GitHub (rama `main`)**, **1 servicio Web en Render por país** y **1 proyecto Firebase nuevo por país**, manteniendo intacta la plataforma real de **PaTí Cuba**.

---

## 1. Arquitectura Oficial (Sin Clonar ni Hacer Remix)

No necesitas crear un repositorio nuevo ni clonar la app en AI Studio para cada país:

> **1 Repositorio Maestro en GitHub (`main`) → 1 Servicio en Render + 1 Proyecto Firebase nuevo por cada país**

Por qué este modelo es más fácil y seguro:
- Cada mejora o corrección publicada en la rama `main` de GitHub **actualiza automáticamente todos los países** en Render.
- Cada país tiene su **propia base de datos Firebase** y sus **propias variables de entorno en Render** (incluyendo `VITE_COUNTRY_CODE`), por lo que **nunca se mezclan tiendas, usuarios, pedidos ni balances**.
- **PaTí Cuba (`plaza-pati.onrender.com`) permanece intacto** con su configuración y base de datos original (`woven-stacker-3cf5x`).

Ejemplo real de organización con **siglas oficiales por país**:

| País | Repositorio GitHub | Rama | Proyecto Firebase | `VITE_COUNTRY_CODE` | Servicio en Render |
|---|---|---|---|---|---|
| Cuba *(original — no tocar)* | Repositorio maestro PaTí | `main` | `woven-stacker-3cf5x` | `CU` | `plaza-pati` |
| República Dominicana | Mismo repositorio maestro | `main` | `pati-plaza-do-f1a05` *(ejemplo real, base `(default)`)* | `DO` | `pati-plaza-rd` |
| Uruguay | Mismo repositorio maestro | `main` | `pati-plaza-uy` *(nuevo)* | `UY` | `pati-plaza-uy` |
| México | Mismo repositorio maestro | `main` | `pati-plaza-mx` *(nuevo)* | `MX` | `pati-plaza-mx` |

*(En el móvil, si el navegador interno te oculta botones de Firebase o Render, toca **`⋮ → Abrir en Chrome / Open in Chrome`**. En PC usa la barra lateral izquierda de cada consola.)*

---

## 2. Cómo Lanzar un País Nuevo con el Asistente de 4 Pasos (Bilingüe)

No necesitas programar ni editar archivos de código. Todo está escrito con los nombres exactos de botones tal como aparecen en **Firebase** y **Render** (inglés / español):

1. Entra a **Panel → Panel Maestro**.
2. Pulsa el botón verde **`Asistente Nuevo País`** (o **`Preparar para Render`** en la tarjeta de República Dominicana o Uruguay).
3. Sigue los **4 pasos guiados**:

### Paso 1 — País
- Elige el país (por ejemplo **República Dominicana `DO`**) y el nombre comercial de la Plaza.
- El asistente sugiere automáticamente la sigla oficial del servicio en Render (**`pati-plaza-rd`**, **`pati-plaza-uy`**, etc.), mientras mantiene `VITE_COUNTRY_CODE=DO` para la configuración regional interna.

### Paso 2 — Firebase (Base de datos aislada + Reglas)
1. Abre **Firebase Console** (`console.firebase.google.com`) y pulsa **Create a project / Crear un proyecto** (apaga Google Analytics si quieres ir más rápido). **Nunca** uses el proyecto original de Cuba (`woven-stacker-3cf5x`).
2. **Authentication / Autenticación:** en **Build / Compilación → Authentication → Get started → Sign-in method → Google**, enciende **Enable / Habilitar**, elige tu correo Gmail de soporte y guarda. *(No toques **App Check**; dejarlo sin activar evita bloqueos inesperados al iniciar.)*
3. **Firestore Database:** en **Build / Compilación → Firestore Database → Create database**, elige **Standard edition**, deja el nombre **`(default)`** (es completamente normal y correcto en proyectos nuevos), ubicación recomendada **`us-east1`** o **`nam5`**, y **Start in production mode / Comenzar en modo producción**.
4. **App Web (`firebaseConfig`):** en **⚙️ Project settings / Configuración del proyecto → Your apps / Tus apps → `</>`**, registra la app web **sin** marcar *Firebase Hosting*. Copia todo el bloque `const firebaseConfig = { ... };`.
5. Pégalo en el **Asistente Nuevo País**: el sistema separa y valida los campos en memoria en tu navegador y te alerta si accidentalmente pegaste la base de PaTí Cuba.
6. Pulsa **`Copiar reglas`**. En Firebase ve a **Firestore Database → Rules / Reglas**, **borra todo el texto de fábrica**, pega nuestras reglas y pulsa **Publish / Publicar**. *(Sin este paso verás `Missing or insufficient permissions`.)*

### Paso 3 — Render (1 solo bloque `.env`)
1. En **Render** (`dashboard.render.com`), haz clic en **New + → Web Service** y selecciona **el mismo repositorio maestro** de PaTí (rama **`main`**).
2. Configura exactamente así (cada campo tiene botón de copiar en el asistente):
   - **Name / Nombre:** `pati-plaza-rd` *(o la sigla del país)*
   - **Language / Runtime:** `Node`
   - **Branch / Rama:** `main`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
   - *(Nota `bun` vs `npm`: si tu servicio antiguo de Cuba aparece con comandos de **`bun`**, puedes mantenerlo si compila sin error o cambiarlo gradualmente a `npm install && npm run build` y `npm start` para unificar todos los países bajo el mismo estándar.)*
3. En el asistente (opcional), escribe tu `GEMINI_API_KEY` si quieres activar funciones de IA desde el primer día (no se guarda en Firestore; si la dejas vacía no se agrega una línea falsa).
4. Pulsa **`Copiar todo`** (o descarga el `.env`).
5. En Render ve a **Environment Variables** *(al crear el servicio puede aparecer dentro de **Advanced**; si el servicio ya existe, entra por el menú izquierdo **Environment**)*, pulsa **`Add from .env`**, pega todo de una sola vez y guarda.
   - Verifica que incluya **`VITE_COUNTRY_CODE=DO`** (o el código del país) y **`MASTER_HUB_TOKEN`**.
6. Pulsa **Create Web Service / Deploy Web Service** y espera a que aparezca **`Live`**.
7. **Muy importante al editar variables `VITE_*`:** cada vez que cambies `VITE_COUNTRY_CODE` o `VITE_FIREBASE_*` después del primer despliegue, pulsa arriba a la derecha **`Manual Deploy → Clear build cache & deploy`**. *(Sin limpiar la caché, Vite conserva los valores antiguos.)*

### Paso 4 — Activar acceso (Dominios autorizados + Panel Maestro)
1. Arriba a la izquierda en Render verás tu URL pública (ejemplo: `https://pati-plaza-rd.onrender.com`).
2. Copia **solo el dominio limpio** (sin `https://` y sin `/` final), por ejemplo **`pati-plaza-rd.onrender.com`**.
3. Ve a **Firebase Console** (del **nuevo** proyecto del país):
   - **Build / Compilación → Authentication → pestaña Settings / Configuración → Authorized domains / Dominios autorizados → Add domain / Agregar dominio**.
   - Pega `pati-plaza-rd.onrender.com` y pulsa **Add / Agregar**.
   - Si luego conectas un dominio propio (ej. `patird.com`), agrégalo también ahí.
   - *(El dominio de Cuba `plaza-pati.onrender.com` ya debe estar agregado en `woven-stacker-3cf5x`.)*
4. Pega la URL en el **Paso 4** del asistente y guarda el país en tu **Panel Maestro**.

---

## 3. Sincronizar el Panel Maestro (`MASTER_HUB_TOKEN`)

Para que el **Panel Maestro** en Cuba lea los totales consolidados del país nuevo (sin mezclar bases de datos):

1. Abre **Render → servicio de Cuba (`plaza-pati`) → menú izquierdo `Environment`** y busca la variable **`MASTER_HUB_TOKEN`** (si no existe, crea una nueva).
2. Copia exactamente ese mismo valor (o el generado por el asistente) y pégalo como **`MASTER_HUB_TOKEN`** en el servicio de Render del país nuevo (por ejemplo `pati-plaza-rd`).
3. Guarda cambios y pulsa **Actualizar Todo** en el **Panel Maestro**.

---

## 4. Verificación Rápida Antes de Abrir al Público

1. Abre `https://TU-SERVICIO.onrender.com/api/health` y confirma respuesta `200 OK`.
2. Abre `https://TU-SERVICIO.onrender.com` y confirma que abre directo con la **bandera, moneda local y prefijo telefónico del país** (ej. `DOP`, `+1 809/829/849`), sin textos ni métodos de pago de Cuba.
3. Inicia sesión con tu correo de propietario y entra a **Panel → Configuración**.
4. Verifica que el indicador de base de datos aparezca en **verde** (`Base de datos independiente de PaTí Cuba`).
5. Ajusta las tasas de cambio **USD** y **EUR** (verifica que se guardan correctamente), la **Cuenta USD del Administrador** y los **métodos de pago locales**.
6. Si operas con socio local, regístralo en **Panel → Accionistas** (solo lectura para el socio + sus redes sociales).
7. Crea 1 tienda y 1 pedido de prueba y confirma en **PaTí Cuba** que no apareció allí.

---

## 5. Solución Rápida de Problemas

| Qué viste | Qué hacer |
|---|---|
| Error `auth/unauthorized-domain` al entrar con Google | Repite el **Paso 4**: agrega el dominio limpio (sin `https://`) en Firebase → Authentication → Settings → **Authorized domains**. |
| La página del país nuevo abrió en **Cuba (`CUP`)** | En Render revisa **`VITE_COUNTRY_CODE`** (ej. `DO`) y ejecuta **Manual Deploy → Clear build cache & deploy**. |
| Error `permission-denied` o no guarda datos | En Firebase → Firestore Database → **Rules / Reglas**, borra todo, pega nuestras reglas y pulsa **Publish / Publicar**. |
| No encuentro `Add from .env` en Render | Al crear servicio abre **Advanced / Environment Variables**. Si ya existe, menú izquierdo **Environment → Add from .env**. |
| El Panel Maestro muestra advertencia o error `403/404` (`[PaTí Sync]`) | Asegúrate de que ambos servicios en Render (`plaza-pati` y el nuevo) tengan el **mismo `MASTER_HUB_TOKEN`** y que ambos estén actualizados desde la rama `main`. |
| Un cambio hecho aquí aún no aparece en Render | Sincroniza primero con **GitHub (`main`)** para que Render compile la última versión. |
| Las funciones de IA no responden | En Render → **Environment** agrega `GEMINI_API_KEY` (la misma de Cuba) y guarda. |

---

## 6. Cómo Cambiar de Repositorio en Render (Sin Perder la URL)

Si en algún momento necesitas apuntar tu servicio existente de Cuba (`plaza-pati.onrender.com`) a otro repositorio de GitHub:

1. Entra a **dashboard.render.com** y abre el servicio `plaza-pati`.
2. Ve a **Settings → Build & Deploy → Repository → Edit**.
3. Selecciona el nuevo repositorio y la rama `main`, y guarda cambios.
4. La dirección pública **`plaza-pati.onrender.com`** y sus variables de entorno se mantienen exactamente iguales.

---

## 7. Mantenimiento de Este Manual y la Documentación

Siempre que haya un cambio significativo en el proceso de despliegue, variables de entorno o Panel Maestro:

1. Actualiza la versión y resumen en `src/data/platformDocsMeta.ts`.
2. Edita `MANUAL_DESPLIEGUE_MULTI_PAIS_GITHUB_RENDER.md` (y, si aplica, `docs/guia-instalar-pais.md`, `MANUAL_DE_OPERACIONES.md` o `MANUAL_ADMINISTRACION_PLAZA.md`).
3. Ejecuta `npm run docs:build` para regenerar automáticamente todos los PDF y versiones HTML imprimibles.
