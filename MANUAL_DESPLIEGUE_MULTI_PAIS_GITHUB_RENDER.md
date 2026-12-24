# Manual Completo de Instalación y Despliegue Multi-País
## GitHub + Render + Firebase (PaTí Plaza Digital)

**Versión:** 1.1  
**Objetivo:** Guiar paso a paso, sin errores ni mezcla de datos, la creación, almacenamiento en **GitHub**, configuración de **Firebase** y despliegue en **Render** de una instancia independiente de **PaTí** para **cualquier país**, incluyendo **Accionistas**, **tasas USD/EUR**, **cuenta USD del administrador** y **moneda base dinámica**, manteniendo intacta la aplicación original de **PaTí Cuba**.

---

## Índice

1. [Regla de Oro de Seguridad (Evitar Mezclar Datos con Cuba)](#1-regla-de-oro-de-seguridad)
2. [Paso 0: Probar un País Antes de Clonar (Modo Simulación Local)](#2-paso-0-probar-un-país-antes-de-clonar)
3. [Tabla de Países y Perfiles Preconfigurados](#3-tabla-de-países-y-perfiles-preconfigurados)
4. [Paso 1: Crear el Clon Independiente (Remix en AI Studio)](#4-paso-1-crear-el-clon-independiente-remix)
5. [Paso 2: Crear y Separar Firebase (Base de Datos y Login)](#5-paso-2-crear-y-separar-firebase)
6. [Paso 3: Ajustar Marca, Logos, Bandera y Archivos Clave](#6-paso-3-ajustar-marca-logos-bandera-y-archivos-clave)
7. [Paso 4: Almacenamiento y Versionado en GitHub](#7-paso-4-almacenamiento-y-versionado-en-github)
8. [Paso 5: Despliegue en Render (Sin Fallos)](#8-paso-5-despliegue-en-render)
9. [Paso 6: Configuración Obligatoria Post-Despliegue](#9-paso-6-configuración-obligatoria-post-despliegue)
10. [Paso 7: Configuración Final Dentro del Panel PaTí](#10-paso-7-configuración-final-dentro-del-panel-patí)
11. [Paso 8: Pruebas de Aceptación Antes de Abrir al Público](#11-paso-8-pruebas-de-aceptación-antes-de-abrir-al-público)
12. [Solución de Problemas Frecuentes](#12-solución-de-problemas-frecuentes)
13. [Checklist Completo de Lanzamiento por País](#13-checklist-completo-de-lanzamiento-por-país)

---

## 1. Regla de Oro de Seguridad

Para que un país **nunca** afecte a otro, aplica siempre esta regla **1 a 1**:

> **1 País = 1 Clon (Remix) + 1 Proyecto/Base Firebase + 1 Repositorio GitHub + 1 Servicio Web en Render**

Ejemplo recomendado de nombres:

| País | Proyecto Firebase | Repositorio GitHub | Servicio Render |
|---|---|---|---|
| Cuba (Original — NO TOCAR) | `woven-stacker-3cf5x` | `pati-cuba` | `pati-plaza-cuba` |
| República Dominicana | `pati-rd-prod` *(nuevo)* | `pati-rd` | `pati-plaza-rd` |
| Uruguay | `pati-uy-prod` *(nuevo)* | `pati-uy` | `pati-plaza-uy` |
| México | `pati-mx-prod` *(nuevo)* | `pati-mx` | `pati-plaza-mx` |

**Datos de la app original de Cuba (NO sobrescribir ni reutilizar para otros países):**
- `projectId`: `woven-stacker-3cf5x`
- `firestoreDatabaseId`: `ai-studio-patonline-5a9d96a3-e8da-44b7-b522-384c2bcd43e0`

---

## 2. Paso 0: Probar un País Antes de Clonar

Antes de crear un clon, repositorio o servicio nuevo, puedes revisar cómo se verán los textos, moneda, bandera, regiones, mapa y métodos de pago **sin tocar la base de datos real de Cuba** usando el **Modo Prueba Local**.

Agrega `?previewCountry=CODIGO` al final de la dirección de la app:

- **República Dominicana:** `https://TU-URL/?previewCountry=DO`
- **Uruguay:** `https://TU-URL/?previewCountry=UY`
- **México:** `https://TU-URL/?previewCountry=MX`
- **Colombia:** `https://TU-URL/?previewCountry=CO`
- **España:** `https://TU-URL/?previewCountry=ES`
- **Panamá:** `https://TU-URL/?previewCountry=PA`
- **Argentina:** `https://TU-URL/?previewCountry=AR`
- **Personalizado:** `https://TU-URL/?previewCountry=CUSTOM`
- **Salir y volver a Cuba real:** `https://TU-URL/?previewCountry=off` (o pulsa **Salir** en la barra inferior)

Qué ocurre en este modo:
- Se guarda **únicamente** en tu navegador (`localStorage`, clave `pati_country_preview_override`).
- Aparece una barra inferior indicando **"Modo Prueba: [País] · Sin afectar Cuba"**.
- Nunca escribe en Firestore ni modifica las tiendas reales de Cuba.

---

## 3. Tabla de Países y Perfiles Preconfigurados

Todos estos perfiles ya vienen incluidos dentro del código (`src/config/countryProfiles.ts`):

| Código | País | Moneda Principal | Símbolo | Prefijo Tel. | Longitud Local | División Regional | Pagos Locales por Defecto |
|---|---|---|---|---|---|---|---|
| `CU` | Cuba *(default estricto)* | `CUP` | `$` | `+53` | 8 | Provincia / Municipio | Transfermóvil, EnZona, Zelle, Efectivo *(MLC visible)* |
| `DO` | República Dominicana | `DOP` | `RD$` | `+1` *(809/829/849)* | 10 | Provincia / Municipio / Sector | Popular, BHD, Banreservas, Tarjeta/Zelle, Efectivo |
| `UY` | Uruguay | `UYU` | `$U` | `+598` | 8 | Departamento / Ciudad / Barrio | BROU, Itaú, Santander, Mercado Pago / Prex, Efectivo |
| `MX` | México | `MXN` | `MX$` | `+52` | 10 | Estado / Municipio / Alcaldía | SPEI, Mercado Pago / CoDi, Efectivo |
| `CO` | Colombia | `COP` | `COL$` | `+57` | 10 | Departamento / Ciudad / Municipio | Nequi, Daviplata, Bancolombia, PSE/Wompi, Efectivo |
| `ES` | España | `EUR` | `€` | `+34` | 9 | Provincia / Ciudad / Distrito | Bizum, SEPA, Tarjeta, Efectivo |
| `PA` | Panamá | `USD` | `$` | `+507` | 8 | Provincia / Distrito / Corregimiento | Yappy, ACH, Tarjeta, Efectivo |
| `AR` | Argentina | `ARS` | `AR$` | `+54` | 10 | Provincia / Ciudad / Barrio | Alias/CBU, Mercado Pago, Efectivo |
| `CUSTOM` | Personalizado | `USD` *(editable)* | `$` | `+1` *(editable)* | 10 | Región / Estado / Ciudad | Transferencia, Pago Digital, Efectivo |

En todos los países distintos de `CU`:
- Los rieles exclusivos de Cuba (**Transfermóvil**, **EnZona**) se ocultan por defecto.
- La moneda **MLC** se oculta por defecto.

---

## 4. Paso 1: Crear el Clon Independiente (Remix)

1. Abre la app original de **PaTí online** en AI Studio.
2. Haz clic en **Remix** para duplicar el proyecto completo en una app nueva.
3. Cambia inmediatamente el nombre del proyecto clonado (ej. `PaTí RD`, `PaTí Uruguay`) para no confundirlo con Cuba.
4. **Detente aquí antes de crear tiendas o usuarios de prueba:** primero completa el **Paso 2 (Separar Firebase)**.

---

## 5. Paso 2: Crear y Separar Firebase

> **Obligatorio:** Al hacer Remix, el clon hereda `firebase-applet-config.json` apuntando a PaTí Cuba. Si guardas datos sin separarlo antes, alterarás la base real de Cuba.

### Opción A — Desde AI Studio (recomendada)
1. Dentro del **clon** (nunca en la app original de Cuba), solicita configurar un proyecto y base de datos **Firebase nuevos**.
2. Acepta la creación en la ventana que muestra AI Studio.
3. Esto actualizará automáticamente `firebase-applet-config.json` y preparará Firestore y Authentication.

### Opción B — Manual desde Firebase Console
1. Ve a **console.firebase.google.com** y crea un proyecto nuevo (ej. `pati-rd-prod`).
2. Activa **Firestore Database** (en modo producción, eligiendo una región cercana al país, ej. `us-east1` para el Caribe/RD o `southamerica-east1` para Uruguay/Argentina).
3. Activa **Authentication → Sign-in method → Google** y selecciona el correo de soporte del proyecto.
4. En **Configuración del proyecto → Tus apps → Web**, registra la app y copia los valores públicos al archivo `firebase-applet-config.json` del clon:

```json
{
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
}
```

> **Importante:** Si creas una base con ID personalizado en lugar de `(default)`, coloca ese ID exacto en `firestoreDatabaseId`. Si usas la base estándar de Firebase Console, escribe `"(default)"`.

### Desplegar reglas de seguridad (`firestore.rules`)
- Asegúrate de publicar el archivo `firestore.rules` en el **nuevo** proyecto de Firebase (desde Firebase Console → Firestore Database → Reglas, o vía CLI / despliegue automático de AI Studio).
- Si omites este paso, la app mostrará el error `Missing or insufficient permissions`.

### Verificación de separación
Entra al panel del clon en **Configuración → Configuración Multi-País y Clonado Seguro**:
- Si ves la tarjeta en **ámbar** (`Base original de PaTí Cuba detectada`): **NO guardes nada aún**; revisa `firebase-applet-config.json`.
- Si ves la tarjeta en **verde** (`Base de datos independiente de PaTí Cuba`): **listo para continuar**.

---

## 6. Paso 3: Ajustar Marca, Logos, Bandera y Archivos Clave

Revisa estos archivos **solo en el clon del nuevo país** antes de subir a GitHub:

1. **`render.yaml`**
   - Cambia `name: pati-plaza-cuba` por un nombre único para ese país (ej. `name: pati-plaza-rd`, `name: pati-plaza-uy`).
2. **`metadata.json`**
   - Actualiza `"name"` y `"description"` (ej. `PaTí RD` y descripción local).
3. **`index.html`**
   - Actualiza `<title>`, `<meta name="description">`, `og:title` y `og:description` con el nombre y país del clon.
4. **Logos oficiales ya integrados:**
   - **Logo de la plataforma** (desplazado hacia abajo, con espacio superior reservado para la bandera del país):
     `/assets/aistudio/1797951043091_6f677889.png`
   - **Logo del carrito de las tiendas** (centrado verticalmente, sin bandera):
     `/assets/aistudio/1797950412923_a3d9010f.jpg`
   - En el panel (**Configuración Multi-País**), puedes activar o desactivar **"Mostrar bandera sobre el logo"** (`showFlagOnLogo`) o cargar una URL de bandera personalizada (`flagUrl`).
   - Las banderas integradas (`CU`, `DO`, `UY`, `MX`, `CO`, `ES`, `PA`, `AR`, `CUSTOM`) son SVG en línea, por lo que se ven nítidas en cualquier navegador y sistema operativo (Windows, Linux, macOS, Android, iOS).

---

## 7. Paso 4: Almacenamiento y Versionado en GitHub

### Paso 4.1 — Crear el repositorio privado
1. Inicia sesión en **github.com**.
2. Crea un repositorio **Private** nuevo (ej. `pati-rd`).
3. **No** marques "Add README" ni ".gitignore" si vas a subir directamente desde AI Studio o Git.

### Paso 4.2 — Conectar y subir desde AI Studio
1. Abre el clon en AI Studio.
2. Usa el botón de **GitHub** (panel superior / acción de chat) para autorizar tu cuenta y vincular el repositorio nuevo (`pati-rd`).
3. Realiza el primer commit/push.

### Paso 4.3 — Qué archivos SÍ se suben y cuáles NO
Tu `.gitignore` ya está preparado para proteger secretos y evitar archivos basura:

| SÍ se sube a GitHub | NO se sube a GitHub (ignorado por `.gitignore`) |
|---|---|
| `src/`, `components/`, `lib/`, `public/` | `node_modules/` |
| `server.ts`, `serverDb.ts`, `serverAuth.ts`, `serverSeo.ts`, `serverAiCommerce.ts` | `dist/`, `build/` |
| `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts` | `.env`, `.env.local`, `.env.production.local` |
| `render.yaml`, `firestore.rules`, `firebase-blueprint.json` | `*.log`, `*.corrupted.bak` |
| `firebase-applet-config.json` *(config pública del cliente Firebase)* | Archivos del editor (`.vscode/`, `.idea/`, `.DS_Store`) |

> **Nunca subas** claves privadas (`GEMINI_API_KEY`, tokens de Twilio, cuentas de servicio JSON) al repositorio. Esas van **exclusivamente** en las variables de entorno de Render.

### Paso 4.4 — Cómo actualizar la app en el futuro
1. Haz los cambios y pruébalos en el clon de AI Studio.
2. Sincroniza (push) a la rama principal (`main`) de GitHub.
3. Render detectará el cambio y desplegará la nueva versión automáticamente.

---

## 8. Paso 5: Despliegue en Render

### Opción A — Usando Blueprint (`render.yaml`, recomendada)
1. Asegúrate de haber cambiado `name:` en `render.yaml` para este país (ej. `pati-plaza-rd`).
2. Entra a **dashboard.render.com**.
3. Haz clic en **New + → Blueprint**.
4. Conecta tu repositorio de GitHub (ej. `pati-rd`).
5. Render leerá `render.yaml` y configurará automáticamente:
   - **Runtime:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start` *(ejecuta `node dist/server.cjs`)*
   - **Health Check Path:** `/api/health`
   - **Variable automática:** `NODE_ENV=production`
6. Render te pedirá completar `GEMINI_API_KEY` antes de iniciar el despliegue.
7. Haz clic en **Apply** y espera a que el estado cambie a **Live**.

### Opción B — Creando un Web Service manual
Si prefieres crearlo sin Blueprint:
1. **New + → Web Service** → selecciona el repositorio de GitHub del país.
2. Configura exactamente:
   - **Runtime:** `Node`
   - **Branch:** `main`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Ve a **Environment** y carga las variables de la tabla siguiente.

### Tabla completa de Variables de Entorno en Render

| Variable | Obligatoria | Valor / Ejemplo | Para qué sirve |
|---|---|---|---|
| `NODE_ENV` | **Sí** | `production` | Activa el servidor compilado en modo producción |
| `GEMINI_API_KEY` | **Sí** *(si usas funciones de IA)* | Clave de Google AI Studio | Asistencia de IA en servidor (`/api/*`) |
| `PLATFORM_ADMIN_EMAILS` | Recomendada | `correo1@dominio.com,correo2@dominio.com` | Correos autorizados como super administradores de plataforma (separados por comas) |
| `TWILIO_ACCOUNT_SID` | Opcional | `AC...` | Envío automático de alertas SMS/WhatsApp |
| `TWILIO_AUTH_TOKEN` | Opcional | Token privado | Autenticación de Twilio |
| `TWILIO_FROM_NUMBER` | Opcional | `+1...` | Número remitente SMS en Twilio |
| `TWILIO_WHATSAPP_FROM` | Opcional | `whatsapp:+1...` | Número remitente WhatsApp en Twilio |

> **Puerto (`PORT`):** No necesitas crear `PORT` manualmente. Render asigna `process.env.PORT` y `server.ts` escucha en `0.0.0.0:${PORT}` de forma automática.

> **Notas sobre el plan gratuito (`free`) de Render:**
> - El servicio se duerme tras **15 minutos sin tráfico** y la primera visita tarda ~30–60 segundos en despertar. Para operación comercial continua, considera pasar al plan **Starter** (sin suspensión).
> - El disco local es **efímero**: los archivos guardados en carpetas locales como `uploads/` o `data/` se borran en cada redeploy o reinicio. Todos los registros comerciales (tiendas, productos, pedidos, reseñas, configuración) deben mantenerse en **Firestore**.

---

## 9. Paso 6: Configuración Obligatoria Post-Despliegue

### 9.1 — Verificar que el servidor esté sano
Abre en tu navegador:
```text
https://TU-SERVICIO.onrender.com/api/health
```
Debe responder correctamente en JSON (estado HTTP `200`).

### 9.2 — Autorizar el dominio en Firebase Authentication (OBLIGATORIO)
Sin este paso, el inicio de sesión con Google **no funcionará** en Render:
1. Ve a **Firebase Console** (del **nuevo** proyecto del país).
2. Entra a **Authentication → Settings → Authorized domains**.
3. Haz clic en **Add domain** y agrega:
   - El dominio que te dio Render (sin `https://`, ej. `pati-plaza-rd.onrender.com`).
   - Tu dominio personalizado cuando lo conectes (ej. `patird.com` y `www.patird.com`).

### 9.3 — Conectar dominio propio (opcional)
1. En Render → tu servicio → **Settings → Custom Domains → Add Custom Domain**.
2. Agrega el registro DNS (`CNAME` o `A`) que te muestre Render en tu proveedor de dominio (Cloudflare, Namecheap, GoDaddy, etc.).
3. Espera a que Render emita el certificado SSL (`HTTPS`) automáticamente.
4. No olvides agregar también ese dominio en **Firebase Authorized domains**.

---

## 10. Paso 7: Configuración Final Dentro del Panel PaTí

1. Abre tu app desplegada en Render e inicia sesión con tu correo de administrador.
2. Ve a **Panel → Configuración (Modo Plaza)**.
3. En **Configuración Multi-País y Clonado Seguro**:
   - Confirma que el indicador de Firebase esté en **verde** (`Base de datos independiente de PaTí Cuba`).
   - Selecciona el país correspondiente (ej. **República Dominicana (`DO`)**).
   - Verifica que estén activos:
     - **Ocultar rieles exclusivos de Cuba** *(oculta Transfermóvil y EnZona)*.
     - **Ocultar moneda MLC**.
   - Ajusta la vista de logos: **Mostrar bandera sobre el logo** (`showFlagOnLogo`) o pega una `flagUrl` personalizada si aplica.
   - Revisa y personaliza los **Métodos de Pago Locales** (títulos, subtítulos e instrucciones bancarias reales del país).
4. En **Marca Pública y Aviso Legal**:
   - Actualiza el nombre de la plaza (ej. `PaTí RD`), subtítulo y aviso legal local.
5. En **Página Nosotros y Contactos Oficiales**:
   - Cambia el WhatsApp, teléfono, correo, redes y dirección para no enviar clientes al contacto de Cuba (`+53 5466-1605`).
6. En **Planes y Cobros SaaS**:
   - Configura los precios en la moneda local (`DOP`, `UYU`, `MXN`, etc.) y las cuentas bancarias donde cobrarás las suscripciones de las tiendas.
7. En **Moneda Base y Tasas de Cambio (USD / EUR)**:
   - Revisa la moneda base detectada para el país (`CUP` en Cuba, `DOP` en RD, `UYU` en Uruguay, etc.).
   - Define el tipo de cambio de referencia **1 USD** y **1 EUR** respecto a la moneda base.
   - Todas las etiquetas visibles de la plataforma (precios, suscripciones, comisiones, cierres diarios, carrito, checkout y mensajes de WhatsApp) usarán automáticamente esta moneda base.
8. En **Cuenta USD Directa del Administrador (Ventas USD / Zelle)**:
   - Configura la cuenta donde las tiendas que venden en **USD** o **Zelle** pagan comisiones directamente al administrador (en Cuba se etiqueta por defecto como **«Tarjeta CLÁSICA (USD)»**).
   - Selecciona en qué países será visible esta cuenta; no se mostrará en países no autorizados.
9. En **Panel → Accionistas** *(si operas con socio local que aporta la cuenta bancaria)*:
   - Registra al accionista (nombre, correo de acceso Google, país, datos bancarios completos y moneda de la cuenta).
   - Define el porcentaje de reparto de ingresos (**suscripciones** y **comisiones**) y actívalo como cuenta recaudadora oficial.
   - Registra cada pago externo enviado al administrador (fecha, monto, moneda, método, referencia y enlace o archivo de documento de respaldo).
   - El accionista podrá entrar con su correo autorizado a su **portal de solo lectura** para ver estadísticas agregadas de la plataforma sin poder alterar configuraciones ni tiendas.
10. Pulsa **Guardar Cambios**.

---

## 11. Paso 8: Pruebas de Aceptación Antes de Abrir al Público

Haz estas 6 pruebas rápidas sobre la URL real de Render:

1. **Inicio de sesión con Google:** Entra y sal al menos una vez; no debe mostrar errores de dominio ni bloqueos.
2. **Logo y bandera:** Verifica que la cabecera muestre el logo de la plataforma con la bandera correcta del país, y que el carrito de tiendas muestre el logo centrado **sin** bandera.
3. **Ubicaciones y mapa:** Comprueba que los filtros de regiones/ciudades y el centro del mapa correspondan al país.
4. **Tienda y producto de prueba:** Crea 1 tienda de prueba y 1 producto con precio en la moneda local.
5. **Flujo de compra y WhatsApp:** Agrega al carrito, pasa por Checkout y verifica que el enlace de WhatsApp use el **prefijo telefónico local** (`+1`, `+598`, `+52`, etc.), la moneda correcta y **no** mencione Transfermóvil, EnZona ni MLC (si no es Cuba).
6. **Confirmación de aislamiento:** Abre la app original de **PaTí Cuba** y confirma que la tienda de prueba **no** apareció allá.

---

## 12. Solución de Problemas Frecuentes

| Síntoma / Error | Causa más común | Solución |
|---|---|---|
| `auth/unauthorized-domain` al entrar con Google | Falta agregar el dominio de Render en Firebase | En **Firebase Console → Authentication → Settings → Authorized domains**, añade `tu-servicio.onrender.com` (sin `https://`) |
| `Missing or insufficient permissions` en consola | No se desplegó `firestore.rules` en el nuevo proyecto | Publica el archivo `firestore.rules` en la pestaña **Reglas** de Firestore del nuevo proyecto |
| `INTERNAL ASSERTION FAILED: Pending promise was never set` | Doble clic o dos popups de Google simultáneos | Ya está corregido en `src/firebase.ts` con bloqueo único de popup; evita tocar el botón repetidamente mientras se abre la ventana |
| Sigue mostrando Cuba después de cambiar el país | Modo prueba previo o caché local en el navegador | Abre `/?previewCountry=off`, limpia el `localStorage` del sitio o prueba en ventana de incógnito |
| Funciones de IA devuelven error en Render | Falta `GEMINI_API_KEY` o está vacía | Agrégala en **Render → Environment** y ejecuta **Manual Deploy → Deploy latest commit** |
| El servicio falla en build en Render | Dependencias desactualizadas o error TypeScript | Revisa los **Logs** de Render y corre `npm run lint` + `npm run build` localmente / en AI Studio antes de hacer push |
| Archivos en `uploads/` desaparecen al reiniciar | Plan gratuito / disco efímero de Render | Guarda imágenes definitivas en almacenamiento persistente o URLs externas; nunca confíes en el disco local de Render para archivos permanentes |
| La primera carga tarda ~45 segundos | Suspensión por inactividad del plan `free` | Normal en Render Free; actualiza al plan **Starter** para disponibilidad 24/7 sin espera |
| Datos de prueba aparecen en PaTí Cuba | El clon aún usa `firebase-applet-config.json` de Cuba | Detente inmediatamente, verifica `projectId` y `firestoreDatabaseId`, reemplaza por el Firebase nuevo y elimina el registro de prueba en Cuba |

---

## 13. Checklist Completo de Lanzamiento por País

Marca cada paso al completarlo para **no olvidar nada**:

### Preparación y Aislamiento
- [ ] País probado previamente con `?previewCountry=CODIGO`.
- [ ] Clon independiente creado mediante **Remix** en AI Studio.
- [ ] Proyecto Firebase **nuevo** creado (no es `woven-stacker-3cf5x`).
- [ ] `firestoreDatabaseId` actualizado en `firebase-applet-config.json`.
- [ ] Firestore Database creado y `firestore.rules` desplegadas.
- [ ] Authentication con proveedor **Google** habilitado.
- [ ] Tarjeta en panel muestra **verde** (`Base de datos independiente de PaTí Cuba`).

### Archivos de Identidad y GitHub
- [ ] `render.yaml` actualizado con nombre único (`pati-plaza-<pais>`).
- [ ] `metadata.json` actualizado con nombre y descripción local.
- [ ] `index.html` actualizado (`<title>`, meta descripción y OpenGraph).
- [ ] Repositorio **privado** creado en GitHub (`pati-<pais>`).
- [ ] Código subido a GitHub sin archivos `.env` ni claves privadas.

### Render y Post-Despliegue
- [ ] Servicio creado en Render (Blueprint o Web Service manual).
- [ ] `NODE_ENV=production` y `GEMINI_API_KEY` configurados.
- [ ] `PLATFORM_ADMIN_EMAILS` configurado con los correos admin.
- [ ] Variables de Twilio cargadas *(solo si aplica SMS/WhatsApp automático)*.
- [ ] `/api/health` responde `200 OK`.
- [ ] Dominio `*.onrender.com` agregado a **Firebase Authorized domains**.
- [ ] Dominio propio conectado con HTTPS *(si aplica)* y también agregado a **Authorized domains**.

### Configuración Comercial y Pruebas
- [ ] País, moneda y prefijo telefónico guardados en el panel.
- [ ] Rieles de Cuba (`Transfermóvil`, `EnZona`, `MLC`) ocultos si no es Cuba.
- [ ] Métodos de pago locales y cuentas bancarias reales actualizados.
- [ ] Logo de plataforma con bandera y logo centrado de carrito verificados.
- [ ] Textos legales, marca pública, dirección y WhatsApp de soporte actualizados.
- [ ] Precios SaaS ajustados a la moneda local.
- [ ] Tasas de cambio **USD** y **EUR** configuradas respecto a la moneda base del país.
- [ ] Cuenta USD del administrador configurada *(si aplica)* y restringida a los países autorizados.
- [ ] Accionista local registrado *(si aplica)* con cuenta recaudadora, porcentajes de reparto y acceso de solo lectura verificado.
- [ ] 1 tienda, 1 producto y 1 pedido de prueba por WhatsApp completados.
- [ ] Confirmado que **PaTí Cuba** no fue afectado.
