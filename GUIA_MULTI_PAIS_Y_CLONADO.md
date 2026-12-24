# Guía Multi-País y Clonado Seguro (Sin Afectar PaTí Cuba)

Esta aplicación ya quedó preparada con una arquitectura **multi-país** que mantiene **Cuba (`CU`) como valor por defecto estricto**. Tu app publicada de PaTí Cuba seguirá funcionando exactamente igual (`CUP`, `+53`, `Transfermóvil`, `EnZona`, `MLC`, 16 provincias y municipios de Cuba).

Cuando quieras lanzar una versión para otro país (por ejemplo **República Dominicana**, **Uruguay**, **México**, **Colombia**, **España**, **Panamá** o **Argentina**), sigue este orden exacto:

---

## Paso 1: Crear el clon independiente (Remix)

1. Usa **Remix** en AI Studio para duplicar el proyecto en una app completamente nueva.
2. **No hagas pruebas de otro país sobre la app original de Cuba.** Todo el trabajo de adaptación se hace únicamente en el clon.

---

## Paso 2: Separar la base de datos Firebase (OBLIGATORIO antes de crear tiendas reales)

Como el clon hereda `firebase-applet-config.json` con la conexión actual de PaTí Cuba:
- Proyecto original Cuba: `woven-stacker-3cf5x`
- Base de datos original Cuba: `ai-studio-patonline-5a9d96a3-e8da-44b7-b522-384c2bcd43e0`

**Qué debes hacer en el clon apenas lo abras:**
1. Configura o vincula un **proyecto y base de datos Firebase nuevos** exclusivos para el nuevo país (pídemelo en el chat del clon diciendo: *"Separa Firebase primero en esta copia"*).
2. Verifica en **Panel > Configuración > Configuración Multi-País y Clonado Seguro** que la tarjeta cambie de ámbar (**"Base original de PaTí Cuba detectada"**) a verde (**"Base de datos independiente de PaTí Cuba"**).
3. Despliega `firestore.rules` en el nuevo proyecto antes de compartir el enlace con comercios reales.

---

## Paso 3: Elegir el país y ajustar pagos locales desde el panel

En el clon, entra a **Panel > Configuración (Modo Plaza)**:
1. En **Configuración Multi-País y Clonado Seguro**, elige tu país en 1 clic:
   - **🇩🇴 República Dominicana (`DO`)**: moneda `DOP` (`RD$`), prefijo `+1`, provincias y municipios de RD, mapa centrado en RD, pagos **Transferencia Bancaria (Popular / BHD / Banreservas)**, **Tarjeta / Zelle**, **Efectivo (RD$)** — **sin Transfermóvil, sin EnZona, sin MLC**.
   - **🇺🇾 Uruguay (`UY`)**: moneda `UYU` (`$U`), prefijo `+598`, 19 departamentos y ciudades, mapa centrado en Uruguay, pagos **Transferencia (BROU / Itaú / Santander)**, **Mercado Pago / Prex**, **Efectivo ($U)** — **sin Transfermóvil, sin EnZona, sin MLC**.
   - También incluidos: México (`MX`), Colombia (`CO`), España (`ES`), Panamá (`PA`), Argentina (`AR`) y modo `Personalizado`.
2. Revisa que estén marcadas las casillas:
   - **Ocultar rieles exclusivos de Cuba** (elimina menciones a Transfermóvil y EnZona en Checkout, Carrito y mensajes de WhatsApp).
   - **Ocultar moneda MLC**.
3. Si tu país usa otros bancos o billeteras, abre **Métodos de Pago Locales Visibles en Checkout / WhatsApp** y edita los títulos, subtítulos e instrucciones.
4. Presiona **Guardar Cambios**.

---

## Paso 4: Actualizar marca, contactos, cobros SaaS y textos legales

En el mismo panel de **Configuración (Modo Plaza)** del clon:
1. **Marca Pública y Aviso Legal**: cambia el nombre de la plaza (ej. `PaTí RD` o `PaTí Uruguay`), el subtítulo y el texto legal con la jurisdicción local.
2. **Página Nosotros y Contactos Oficiales**: reemplaza el WhatsApp, teléfono, correo, Telegram y dirección de sede (para no redirigir clientes al `+53 5466-1605` de Cuba).
3. **Cuentas de Cobro SaaS / Planes**: actualiza los precios de planes en la moneda local y las cuentas bancarias del clon.
4. **Identidad Visual**: cambia logo, banner e íconos PWA (`index.html`, `manifest.json` y `metadata.json`) si el clon usará una marca diferente.

---

## Paso 5: Verificación rápida antes de lanzar

Revisa el checklist dentro del panel (**5 de 5 pasos listos**):
- [ ] Firebase separado de PaTí Cuba
- [ ] País y moneda definidos
- [ ] Rieles de Cuba (`Transfermóvil`, `EnZona`, `MLC`) desactivados si no es Cuba
- [ ] Nombre de marca y WhatsApp de soporte actualizados
- [ ] Textos legales y dirección adaptados al país
- [ ] Crear 1 tienda de prueba, 1 producto y enviar 1 pedido de prueba por WhatsApp para comprobar prefijo telefónico, moneda, mapa e instrucciones de pago.
