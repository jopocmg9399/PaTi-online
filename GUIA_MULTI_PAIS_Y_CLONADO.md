# Guía Rápida Multi-País (Modelo Unificado sin Clonar Repositorios)

**Última actualización:** 24 de diciembre de 2026  

> Este documento resume la arquitectura vigente y reemplaza el antiguo esquema de "un repositorio por país".  
> Para la guía completa paso a paso consulta el **Manual de Administración Global** (`MANUAL_ADMINISTRACION_PLAZA.md`) y el **Asistente Nuevo País** dentro de tu **Panel Maestro** (`/Dashboard/master`).

## Arquitectura Vigente (Más Eficiente y Económica)

**1 solo repositorio maestro en GitHub (`main`) → 1 servicio Web en Render por país → 1 proyecto Firebase independiente por país.**

1. **PaTí Cuba** conserva su URL fija (`plaza-pati.onrender.com`) y su base de datos original (`firebase-applet-config.json`).
2. **Cada país nuevo** (República Dominicana, Uruguay, etc.) se despliega creando un proyecto nuevo en Firebase y un servicio nuevo en Render apuntando a la **misma rama `main`**.
3. **La configuración de Firebase de cada país nuevo** se carga mediante variables de entorno en Render (`VITE_FIREBASE_*`), generadas en **1 solo bloque** desde el botón **`Asistente Nuevo País`** en el Panel Maestro.
4. **Una mejora en `main` actualiza automáticamente todos los países** sin mezclar datos, clientes ni monedas.
5. **No es necesario publicar clones adicionales en AI Studio**: mantén esta única app publicada en AI Studio para conservar tu segundo cupo gratuito.
