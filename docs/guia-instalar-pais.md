# Guía Paso a Paso: Instalar PaTí en República Dominicana (y cualquier otro país)

Esta guía está escrita tal como aparecen los botones reales en **Firebase** y **Render** (en **inglés / español**), para que puedas instalar **República Dominicana (`pati-plaza-rd`)** sin tocar código y **sin afectar PaTí Cuba**.

> **Importante:** Todos los países usan **el mismo repositorio de GitHub** (rama `main`). Lo único separado por país es su proyecto en Firebase y su servicio en Render.

---

## Etapa 1: Crear la base de datos nueva en Firebase (5 minutos)

1. Abre **https://console.firebase.google.com/**
2. Pulsa **Create a project / Crear un proyecto**.
   - Nombre recomendado: **`pati-plaza-rd`**
   - Si pregunta por **Google Analytics**, puedes **apagarlo** para ir más rápido.
   - Pulsa **Create project / Crear proyecto** y espera a que termine.
3. **Activar inicio de sesión con Google**
   - Menú izquierdo → **Build / Compilación** → **Authentication**.
   - Pulsa **Get started / Comenzar**.
   - Pestaña **Sign-in method / Método de inicio de sesión** → haz clic en **Google**.
   - Enciende **Enable / Habilitar**.
   - En **Project support email / Correo electrónico de asistencia**, selecciona tu correo Gmail (`jopocmg9399@gmail.com`).
   - Pulsa **Save / Guardar**.
4. **Crear la base de datos (Firestore)**
   - Menú izquierdo → **Build / Compilación** → **Firestore Database**.
   - Pulsa **Create database / Crear base de datos**.
   - Si pregunta la edición, elige **Standard edition**.
   - **NO cambies el nombre `(default)`** (es el correcto para un proyecto nuevo).
   - Ubicación recomendada: **`us-east1`** o **`nam5 (United States)`**.
   - Elige **Start in production mode / Comenzar en modo de producción** → **Create / Crear**.
5. **Pegar las reglas de seguridad**
   - Dentro de tu app actual de administración (**Panel Maestro → Nuevo País → Paso 2**), pulsa el botón **Copiar reglas**.
   - En Firebase → **Firestore Database** → pestaña superior **Rules / Reglas**.
   - **Selecciona todo y borra** el texto que viene de fábrica.
   - Pega nuestras reglas y pulsa **Publish / Publicar**.
6. **Sacar el recuadro `firebaseConfig` (para Render)**
   - Arriba a la izquierda, haz clic en el ícono de engranaje **⚙️** junto a **Project Overview / Descripción general**.
   - Pulsa **Project settings / Configuración del proyecto**.
   - Baja hasta **Your apps / Tus apps** y pulsa el ícono web **`</>`**.
   - Escribe el apodo **`pati-plaza-rd`**.
   - **NO marques** la casilla *"Also set up Firebase Hosting / También configurar Firebase Hosting"*.
   - Pulsa **Register app / Registrar app**.
   - Copia todo el bloque que empieza por `const firebaseConfig = { ... };`.
   - *(Si ya la creaste antes, lo encuentras en Project settings → Your apps → pati-plaza-rd → SDK setup and configuration → Config).*

---

## Etapa 2: Preparar tu bloque listo en PaTí

1. En **Panel Maestro → Nuevo País**:
   - Paso 1: elige **República Dominicana (`DO`)**.
   - Paso 2: pega el bloque `firebaseConfig` que copiaste.
   - Comprueba que aparezca el aviso verde con tu proyecto nuevo (y **no** el de Cuba).
   - Que la base diga **`(default)`** es completamente normal.

---

## Etapa 3: Crear el servicio en Render (3 minutos)

1. Abre **https://dashboard.render.com/web/new** (o en Render pulsa **New + → Web Service**).
2. Elige **el mismo repositorio de GitHub** que usa PaTí Cuba.
3. Llena estos campos exactamente así:
   - **Name (Nombre):** `pati-plaza-rd`
   - **Language / Runtime:** `Node`
   - **Branch (Rama):** `main`
   - **Region:** `Ohio (US East)` o `Oregon (US West)` (igual que Cuba)
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free` (para pruebas) o `Starter` (sin pausas)
4. **Pegar las variables (`.env`)**
   - En el **Paso 3** del asistente, si quieres funciones de IA ahora, puedes escribir tu `GEMINI_API_KEY` (opcional; la app enciende igual sin ella).
   - Pulsa **Copiar todo**.
   - En Render, baja hasta **Environment Variables** (a veces aparece al abrir **Advanced**), pulsa **Add from .env** y pega el bloque.
   - Verifica que incluya **`VITE_COUNTRY_CODE=DO`** (eso hace que la página abra directamente en **República Dominicana / DOP**, sin nada de Cuba).
   - Pulsa **Deploy Web Service / Create Web Service** y espera a que el registro termine con estado **Live**.
5. **Si cambiaste alguna variable `VITE_*` después de crear el servicio:**
   - Entra a tu servicio en Render → menú izquierdo **Environment** → edita o usa **Add from .env** → guarda.
   - Arriba a la derecha pulsa **Manual Deploy → Clear build cache & deploy**. *(Esto es obligatorio para que los cambios de `VITE_FIREBASE_*` y `VITE_COUNTRY_CODE` entren en la compilación).*

---

## Etapa 4: Autorizar el enlace en Firebase (¡Sin esto NO entra Google!)

Cuando Render termine, arriba a la izquierda verás tu nueva dirección web, por ejemplo:
`https://pati-plaza-rd.onrender.com`

1. Copia **solo el dominio limpio** (sin `https://` y sin barra final), por ejemplo:
   **`pati-plaza-rd.onrender.com`**
2. Ve a tu proyecto nuevo en Firebase (`pati-plaza-rd`):
   - **Build / Compilación** → **Authentication** → pestaña **Settings / Configuración**
   - Sección **Authorized domains / Dominios autorizados** → **Add domain / Agregar dominio**
   - Pega `pati-plaza-rd.onrender.com` y pulsa **Add / Agregar**.
3. *(Si omites este paso, al intentar iniciar sesión saldrá el error `auth/unauthorized-domain`.)*

---

## Comprobación final

1. Abre tu enlace `https://pati-plaza-rd.onrender.com`.
2. Debe aparecer directamente en **República Dominicana** (`RD$ / DOP`, prefijo `+1 809/829/849`), sin textos ni métodos de pago de Cuba.
3. Inicia sesión con tu cuenta de Google (`jopocmg9399@gmail.com`).
4. En el **Paso 4** del asistente de PaTí, pega la URL y pulsa **Guardar en Panel Maestro**.

---

## Solución rápida si algo no coincide

| Qué viste | Qué hacer |
| :--- | :--- |
| Error `auth/unauthorized-domain` al iniciar sesión | Repite la **Etapa 4** (agrega el dominio sin `https://` en Authorized domains). |
| La página abrió mostrando Cuba (`CUP`) | En Render revisa que exista **`VITE_COUNTRY_CODE=DO`** y pulsa **Manual Deploy → Clear build cache & deploy**. |
| Error `permission-denied` o no guarda datos | En Firebase revisa **Firestore Database → Rules / Reglas**: borra todo, pega nuestras reglas y pulsa **Publish / Publicar**. |
| No encuentro `Add from .env` en Render | Si estás creando el servicio, abre **Advanced / Environment Variables**. Si ya existe, menú izquierdo **Environment → Add from .env**. |
| Las funciones de IA no responden | En Render → **Environment** agrega tu variable `GEMINI_API_KEY` (la misma de Cuba) y guarda. |
